import React, { useCallback, useEffect, useState } from "react";
import { FaEnvelope, FaPen } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { getPosts, getUserProfileStats } from "../../services/postService";
import socket from "../../services/socket";
import {
  getFriendCount,
  getFriendsList,
  getOnlineFriends,
  refreshStoredUser,
} from "../../services/userService";
import type { Friend, NotificationItem, PostFeedMap, User } from "../../types";
import { getImageSource } from "../../utils/media";
import { getProfileHandle } from "../../utils/profileHandle";
import { getStoredUser } from "../../utils/storage";
import ChatUI from "./ChatUI";
import FormCreatePost from "./FormCreatePostUI";
import FriendsUI from "./FriendsUI";
import HeaderUI from "./HeaderUI";
import { PostSkeleton } from "./loading";
import MessagesUI from "./MessagesUI";
import NotificationsUI from "./NotificationsUI";
import SocialPost from "./SocialPost";
import UserSearchUI from "./UserSearchUI";

type ActiveTab = "home" | "notifications" | "messages" | "friends";

type HomePageUIProps = {
  initialTab?: ActiveTab;
};

const HomePageUI = ({ initialTab = "home" }: HomePageUIProps) => {
  const navigate = useNavigate();
  const [formCreatePostVisible, setFormCreatePostVisible] = useState(false);
  const [listPosts, setListPosts] = useState<PostFeedMap>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [onlineFriends, setOnlineFriends] = useState<Friend[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [friendCount, setFriendCount] = useState(0);
  const [profileStats, setProfileStats] = useState({
    photoCount: 0,
    likeCount: 0,
  });
  const [idUser] = useState(getStoredUser()?.idUser || "");
  const [listNotification, setListNotification] = useState<NotificationItem[]>([]);

  const normalizeNotification = (notification: any): NotificationItem => {
    if (notification && typeof notification === "object" && "recipientId" in notification) {
      return notification as NotificationItem;
    }

    if (notification?.data && typeof notification.data === "object") {
      if ("recipientId" in notification.data) {
        return notification.data as NotificationItem;
      }
    }

    return notification as NotificationItem;
  };

  const getNotificationRecipientId = (notification: NotificationItem) => {
    const data = notification.data as { recipientId?: unknown } | undefined;

    return notification.recipientId || notification.originPostIdUser || data?.recipientId;
  };

  useEffect(() => {
    const handleNewNotification = (notification: NotificationItem) => {
      const normalized = normalizeNotification(notification);
      const recipientId = getNotificationRecipientId(normalized);

      if (!recipientId || String(recipientId) === String(idUser)) {
        setListNotification((prevNotifications) => [normalized, ...prevNotifications]);
      }
    };

    const handleExistingNotifications = ({
      notifications,
    }: {
      notifications: NotificationItem[];
    }) => {
      setListNotification(
        Array.isArray(notifications)
          ? notifications.map((item) => normalizeNotification(item))
          : []
      );
    };

    socket.on("notification", handleNewNotification);
    socket.on("notifications", handleExistingNotifications);

    return () => {
      socket.off("notification", handleNewNotification);
      socket.off("notifications", handleExistingNotifications);
    };
  }, [idUser]);

  useEffect(() => {
    let isMounted = true;

    setUser(getStoredUser());
    refreshStoredUser().then((freshUser) => {
      if (isMounted && freshUser) {
        setUser(freshUser);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (activeTab === "notifications") {
      socket.emit("getNotifications", { idUser });
    }
  }, [activeTab, idUser]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadPosts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getPosts();
      setListPosts(response?.data || {});
    } catch (error) {
      console.error("Lỗi khi tải bài viết:", error);
      setError("Không thể tải bài viết. Vui lòng thử lại sau.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadUserData = useCallback(async () => {
    if (!user?.idUser) return;

    try {
      const [
        onlineFriendsData,
        friendCountData,
        friendsData,
        profileStatsData,
      ] = await Promise.all([
        getOnlineFriends(),
        getFriendCount(),
        getFriendsList(user.idUser),
        getUserProfileStats(user.idUser),
      ]);

      setOnlineFriends(onlineFriendsData);
      setFriends(friendsData);
      setFriendCount(friendCountData.count || 0);
      setProfileStats(profileStatsData);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu người dùng:", error);
    }
  }, [user?.idUser]);

  useEffect(() => {
    if (!user) return undefined;

    loadPosts();
    loadUserData();

    const handleReceiveNewPost = ({ post }: any) => {
      if (!post) return;

      setListPosts((prevPosts) => {
        const postId = String(post.postId || Date.now());

        return {
          [postId]: {
            post: {
              ...post,
              toggle: false,
              text: post.text || "",
              textColor: post.textColor || "#ffffff",
              backgroundColor: post.backgroundColor || "#18181b",
              listFileUrl: post.listFileUrl || [],
              comments: post.comments || [],
              createdAt: post.createdAt || Date.now(),
            },
            groupedLikes: post.groupedLikes || {},
            commentCount: post.commentCount || 0,
            infoUserList: {
              [post.idUser]: user,
            },
          },
          ...prevPosts,
        };
      });
    };

    socket.on("receiveNewPost", handleReceiveNewPost);

    return () => {
      socket.off("receiveNewPost", handleReceiveNewPost);
    };
  }, [loadPosts, loadUserData, user]);

  const renderLeftPanel = () => {
    if (!user) {
      return <p className="text-zinc-400">Không tìm thấy dữ liệu người dùng.</p>;
    }

    return (
      <div className="space-y-4">
        <section className="app-card p-4">
          <button
            className="mb-4 flex w-full items-center gap-4 text-left"
            onClick={() => user.idUser && navigate(`/profile/${user.idUser}`)}
            type="button"
          >
            <img
              src={getImageSource(
                user.avatar,
                `https://api.dicebear.com/6.x/avataaars/svg?seed=${user.username || user.idUser}`
              )}
              alt={user.fullName || "Người dùng"}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-violet-400/40"
            />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-white">
                {user.fullName || "Đang tải..."}
              </h2>
              <p className="text-sm text-zinc-500">@{getProfileHandle(user)}</p>
            </div>
          </button>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="app-card-soft bg-transparent p-3 shadow-none">
              <div className="font-bold text-white">{friendCount || 0}</div>
              <div className="text-xs text-zinc-500">Bạn bè</div>
            </div>
            <div className="app-card-soft bg-transparent p-3 shadow-none">
              <div className="font-bold text-white">
                {profileStats.photoCount || user.photoCount || user.photos || 0}
              </div>
              <div className="text-xs text-zinc-500">Ảnh</div>
            </div>
            <div className="app-card-soft bg-transparent p-3 shadow-none">
              <div className="font-bold text-white">
                {profileStats.likeCount || user.likeCount || user.likes || 0}
              </div>
              <div className="text-xs text-zinc-500">Thích</div>
            </div>
          </div>
        </section>

        {activeTab === "home" && (
          <section className="app-card p-4">
            <button
              onClick={() => setFormCreatePostVisible(true)}
              className="app-primary-button flex w-full items-center justify-center gap-3 px-4 py-3"
              type="button"
            >
              <FaPen className="text-lg" />
              <span>Tạo bài viết mới</span>
            </button>
          </section>
        )}

      </div>
    );
  };

  const buildFriendChat = (friend: Friend) => {
    const friendId = friend.idUser || friend.id;

    return {
      id: friendId,
      user: friend.fullName || friend.name || "Người dùng",
      avatar: getImageSource(
        friend.avatar,
        `https://api.dicebear.com/6.x/avataaars/svg?seed=${friendId || "friend"}`
      ),
      lastMessage: "Nhấn để bắt đầu trò chuyện",
      time: "",
      unread: 0,
      online: onlineFriends.some(
        (onlineFriend) => String(onlineFriend.idUser || onlineFriend.id) === String(friendId)
      ),
    };
  };

  const renderMessageFriendRow = () => {
    if (friends.length === 0) {
      return (
        <section className="app-card p-4 text-sm text-zinc-500">
          Chưa có bạn bè để nhắn tin.
        </section>
      );
    }

    return (
      <section className="app-card p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white">Bạn bè</h2>
          <span className="text-xs text-zinc-500">{friends.length} người</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {friends.map((friend) => {
            const chat = buildFriendChat(friend);
            const isSelected = String(selectedChat?.id || "") === String(chat.id || "");

            return (
              <button
                key={chat.id}
                className={`w-24 shrink-0 rounded-xl border p-3 text-center transition ${
                  isSelected
                    ? "border-violet-400 bg-violet-500/15"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                }`}
                onClick={() => setSelectedChat(chat)}
                type="button"
              >
                <div className="relative mx-auto h-12 w-12">
                  <img
                    src={chat.avatar}
                    alt={chat.user}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  <span
                    className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-zinc-950 ${
                      chat.online ? "bg-green-500" : "bg-zinc-500"
                    }`}
                  />
                </div>
                <div className="mt-2 truncate text-xs font-semibold text-white">
                  {chat.user}
                </div>
                <div className={`mt-1 text-[11px] ${chat.online ? "text-green-400" : "text-zinc-500"}`}>
                  {chat.online ? "Online" : "Offline"}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  const renderMainContent = () => {
    if (!user) {
      return <p className="text-zinc-400">Vui lòng đăng nhập để xem nội dung.</p>;
    }

    switch (activeTab) {
      case "home":
        return (
          <div>
            {formCreatePostVisible && (
              <FormCreatePost
                setFormCreatePostVisible={setFormCreatePostVisible}
                user={user}
              />
            )}
            {isLoading ? (
              <PostSkeleton count={3} />
            ) : error ? (
              <div className="app-card p-6 text-center text-rose-300">{error}</div>
            ) : Object.keys(listPosts).length === 0 ? (
              <div className="app-card p-6 text-center text-zinc-400">
                Chưa có bài viết nào.
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(listPosts).map(([postId, postData]) => {
                  if (!postData?.post) return null;
                  return (
                    <SocialPost
                      key={postId}
                      postId={postData.post.postId || postId}
                      groupedLikes={postData.groupedLikes}
                      commentCountDefault={postData.commentCount}
                      post={postData.post}
                      user={postData.infoUserList[postData.post.idUser]}
                      currentUser={user}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      case "notifications":
        return <NotificationsUI user={user} data={listNotification} />;
      case "messages":
        return (
          <div className="space-y-4">
            {renderMessageFriendRow()}
            {selectedChat ? (
          <div className="h-[calc(100dvh-14rem)] min-h-[440px] max-h-[calc(100dvh-14rem)]">
            <ChatUI chat={selectedChat} onBack={() => setSelectedChat(null)} user={user} />
          </div>
        ) : (
          <div className="app-card flex h-[calc(100dvh-14rem)] min-h-[420px] items-center justify-center p-6 text-zinc-400">
            <div className="text-center">
              <FaEnvelope className="mx-auto mb-3 text-4xl text-violet-300" />
              <p>Chọn một cuộc trò chuyện để bắt đầu.</p>
            </div>
          </div>
            )}
          </div>
        );
      case "friends":
        return <FriendsUI user={user} />;
      default:
        return null;
    }
  };

  if (!user) {
    return (
      <div className="app-page flex min-h-[100dvh] items-center justify-center">
        <p className="text-xl text-zinc-400">Vui lòng đăng nhập để truy cập ứng dụng.</p>
      </div>
    );
  }

  const hideMobileLeftPanel = activeTab === "messages" || activeTab === "friends";

  return (
    <div className="app-page min-h-[100dvh]">
      <HeaderUI
        showShortcuts
        activeShortcut={activeTab === "home" ? null : activeTab}
      />
      <main className="mx-auto grid max-w-7xl grid-cols-12 items-start gap-4 px-4 pb-8 pt-20">
        <aside
          className={`home-sidebar col-span-12 lg:sticky lg:top-20 lg:col-span-3 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1 ${
            hideMobileLeftPanel ? "hidden lg:block" : ""
          }`}
        >
          {renderLeftPanel()}
        </aside>

        <section className="col-span-12 min-h-[calc(100dvh-6rem)] min-w-0 lg:col-span-6">
          {renderMainContent()}
        </section>

        <aside className="hidden lg:sticky lg:top-20 lg:col-span-3 lg:block lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pr-1">
          {activeTab === "messages" ? (
            <MessagesUI
              showInRightPanel
              onChatSelect={setSelectedChat}
              selectedChatId={selectedChat?.id}
              user={user}
            />
          ) : activeTab === "friends" ? (
            <UserSearchUI user={user} />
          ) : (
            <section className="app-card p-4">
              <h3 className="mb-4 text-lg font-bold text-white">Bạn bè đang online</h3>
              <div className="space-y-3">
                {onlineFriends.length === 0 ? (
                  <div className="text-center text-sm text-zinc-500">
                    Chưa có bạn bè nào đang online.
                  </div>
                ) : (
                  onlineFriends.map((friend) => (
                    <button
                      key={friend.id || friend.idUser}
                      className="flex w-full items-center gap-3 text-left"
                      onClick={() => friend.idUser && navigate(`/profile/${friend.idUser}`)}
                      type="button"
                    >
                      <div className="relative">
                        <img
                          src={getImageSource(
                            friend.avatar,
                            `https://api.dicebear.com/6.x/avataaars/svg?seed=${friend.username || friend.idUser}`
                          )}
                          alt={friend.name || friend.fullName || "Bạn bè"}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-zinc-950 bg-green-500" />
                      </div>
                      <div className="font-medium text-zinc-200">
                        {friend.name || friend.fullName}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </section>
          )}
        </aside>
      </main>
    </div>
  );
};

export default HomePageUI;
