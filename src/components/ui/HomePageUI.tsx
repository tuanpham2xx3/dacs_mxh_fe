import React, { useEffect, useState } from "react";
import { FaBell, FaEnvelope, FaHome, FaPen, FaUserFriends } from "react-icons/fa";
import { getPosts } from "../../services/postService";
import socket from "../../services/socket";
import { getFriendCount, getOnlineFriends } from "../../services/userService";
import type { Friend, NotificationItem, PostFeedMap, User } from "../../types";
import { getStoredUser } from "../../utils/storage";
import ChatUI from "./ChatUI";
import FormCreatePost from "./FormCreatePostUI";
import FriendsUI from "./FriendsUI";
import HeaderUI from "./HeaderUI";
import MessagesUI from "./MessagesUI";
import NotificationsUI from "./NotificationsUI";
import SocialPost from "./SocialPost";
import UserSearchUI from "./UserSearchUI";

type ActiveTab = "home" | "notifications" | "messages" | "friends";

const HomePageUI = () => {
  const [formCreatePostVisible, setFormCreatePostVisible] = useState(false);
  const [listPosts, setListPosts] = useState<PostFeedMap>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [onlineFriends, setOnlineFriends] = useState<Friend[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [friendCount, setFriendCount] = useState(0);
  const [idUser] = useState(getStoredUser()?.idUser || "");
  const [listNotification, setListNotification] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const handleNewNotification = (notification: NotificationItem) => {
      if (notification.originPostIdUser === idUser) {
        setListNotification((prevNotifications) => [notification, ...prevNotifications]);
      }
    };

    const handleExistingNotifications = ({
      notifications,
    }: {
      notifications: NotificationItem[];
    }) => {
      setListNotification(Array.isArray(notifications) ? notifications : []);
    };

    socket.on("notification", handleNewNotification);
    socket.on("notifications", handleExistingNotifications);

    return () => {
      socket.off("notification", handleNewNotification);
      socket.off("notifications", handleExistingNotifications);
    };
  }, [idUser]);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  useEffect(() => {
    if (activeTab === "notifications") {
      socket.emit("getNotifications", { idUser });
    }
  }, [activeTab, idUser]);

  const loadPosts = async () => {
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
  };

  const loadUserData = async () => {
    try {
      const [onlineFriendsData, friendCountData] = await Promise.all([
        getOnlineFriends(),
        getFriendCount(),
      ]);

      setOnlineFriends(onlineFriendsData);
      setFriendCount(friendCountData.count || 0);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu người dùng:", error);
    }
  };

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
  }, [user]);

  const navItems = [
    { id: "home" as const, label: "Trang chủ", icon: FaHome },
    { id: "notifications" as const, label: "Thông báo", icon: FaBell },
    { id: "messages" as const, label: "Tin nhắn", icon: FaEnvelope },
    { id: "friends" as const, label: "Kết bạn", icon: FaUserFriends },
  ];

  const renderLeftPanel = () => {
    if (!user) {
      return <p className="text-zinc-400">Không tìm thấy dữ liệu người dùng.</p>;
    }

    return (
      <div className="space-y-4">
        <section className="app-card p-4">
          <div className="mb-4 flex items-center gap-4">
            <img
              src={user.avatar || `https://api.dicebear.com/6.x/avataaars/svg?seed=${user.username}`}
              alt={user.fullName || "Người dùng"}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-violet-400/40"
            />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-white">
                {user.fullName || "Đang tải..."}
              </h2>
              <p className="text-sm text-zinc-500">@{user.username || "profile"}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="app-card-soft p-3">
              <div className="font-bold text-white">{friendCount || 0}</div>
              <div className="text-xs text-zinc-500">Bạn bè</div>
            </div>
            <div className="app-card-soft p-3">
              <div className="font-bold text-white">{user.photos || 0}</div>
              <div className="text-xs text-zinc-500">Ảnh</div>
            </div>
            <div className="app-card-soft p-3">
              <div className="font-bold text-white">{user.likes || 0}</div>
              <div className="text-xs text-zinc-500">Thích</div>
            </div>
          </div>
        </section>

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

        <section className="app-card p-3">
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl p-3 transition-colors ${
                    activeTab === item.id ? "app-tab-active" : "app-tab"
                  }`}
                  type="button"
                >
                  <Icon className="text-lg text-violet-300" />
                  <span className="font-semibold">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </section>
      </div>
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
              <div className="app-card p-6 text-center text-zinc-400">
                Đang tải bài viết...
              </div>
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
        return selectedChat ? (
          <ChatUI chat={selectedChat} onBack={() => setSelectedChat(null)} user={user} />
        ) : (
          <div className="app-card flex min-h-[320px] items-center justify-center p-6 text-zinc-400">
            <div className="text-center">
              <FaEnvelope className="mx-auto mb-3 text-4xl text-violet-300" />
              <p>Chọn một cuộc trò chuyện để bắt đầu.</p>
            </div>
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

  return (
    <div className="app-page min-h-[100dvh]">
      <HeaderUI />
      <main className="mx-auto grid max-w-7xl grid-cols-12 gap-4 px-4 pb-8 pt-20">
        <aside className="col-span-12 lg:col-span-3">{renderLeftPanel()}</aside>

        <section className="col-span-12 lg:col-span-6">{renderMainContent()}</section>

        <aside className="hidden lg:col-span-3 lg:block">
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
                    <div key={friend.id || friend.idUser} className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={
                            friend.avatar ||
                            `https://api.dicebear.com/6.x/avataaars/svg?seed=${friend.username}`
                          }
                          alt={friend.name || friend.fullName || "Bạn bè"}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                        <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-zinc-950 bg-green-500" />
                      </div>
                      <div className="font-medium text-zinc-200">
                        {friend.name || friend.fullName}
                      </div>
                    </div>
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
