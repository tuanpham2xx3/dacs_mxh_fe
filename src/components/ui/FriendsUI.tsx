import React, { useEffect, useState } from "react";
import { FaCheck, FaTimes, FaUserClock, FaUserFriends, FaUserPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  getFriendRequests,
  getSuggestedFriends,
  respondToFriendRequest,
  sendFriendRequest,
} from "../../services/userService";
import type { Friend, FriendRequest, User } from "../../types";
import { getStoredUser } from "../../utils/storage";

type FriendsUIProps = {
  user?: User | null;
};

const FriendsUI = ({ user: initialUser }: FriendsUIProps) => {
  const [activeTab, setActiveTab] = useState<"requests" | "suggestions">("requests");
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [suggestedFriends, setSuggestedFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(initialUser || null);

  const loadFriendsData = async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);
    try {
      const [requestsData, suggestionsData] = await Promise.all([
        getFriendRequests(),
        getSuggestedFriends(),
      ]);

      setFriendRequests(Array.isArray(requestsData) ? requestsData : []);
      setSuggestedFriends(Array.isArray(suggestionsData) ? suggestionsData : []);
    } catch (err) {
      setError("Không thể tải dữ liệu bạn bè. Vui lòng thử lại sau.");
      console.error("Error loading friends data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!initialUser) {
      setUser(getStoredUser());
    }
  }, [initialUser]);

  useEffect(() => {
    loadFriendsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleFriendRequest = async (requesterId: string | number, accept: boolean) => {
    try {
      setIsLoading(true);
      await respondToFriendRequest(requesterId, accept);
      toast.success(
        accept
          ? "Đã chấp nhận lời mời kết bạn"
          : "Đã từ chối lời mời kết bạn"
      );
      await loadFriendsData();
    } catch (error) {
      console.error("Lỗi khi xử lý lời mời kết bạn:", error);
      toast.error("Không thể xử lý lời mời kết bạn. Vui lòng thử lại sau.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddFriend = async (userId: string | number) => {
    try {
      if (!user) {
        setError("Vui lòng đăng nhập để thực hiện chức năng này.");
        return;
      }

      await sendFriendRequest(userId, user.idUser);
      toast.success("Đã gửi lời mời kết bạn");
      setSuggestedFriends((friends) =>
        friends.map((friend) =>
          friend.idUser === userId ? { ...friend, friendRequestSent: true } : friend
        )
      );
    } catch (error) {
      console.error("Error sending friend request:", error);
      setError("Có lỗi xảy ra khi gửi lời mời kết bạn. Vui lòng thử lại sau.");
    }
  };

  const renderFriendRequests = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-white">Lời mời kết bạn</h3>
      {isLoading ? (
        <p className="text-center text-zinc-500">Đang tải lời mời...</p>
      ) : friendRequests.length === 0 ? (
        <p className="text-center text-zinc-500">Không có lời mời kết bạn nào.</p>
      ) : (
        friendRequests.map((request) => (
          <div key={request.requester_id} className="app-card-soft flex items-start gap-3 p-4">
            <img
              src={request.avatar || "/default-avatar.png"}
              alt={request.fullName || "Người dùng"}
              className="h-12 w-12 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-white">{request.fullName}</h4>
              <p className="text-sm text-zinc-500">
                {request.mutualFriends || 0} bạn chung
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => handleFriendRequest(request.requester_id, true)}
                  disabled={isLoading}
                  className="app-primary-button inline-flex items-center gap-2 px-3 py-2 text-sm disabled:opacity-60"
                  type="button"
                >
                  <FaCheck />
                  Chấp nhận
                </button>
                <button
                  onClick={() => handleFriendRequest(request.requester_id, false)}
                  disabled={isLoading}
                  className="app-secondary-button inline-flex items-center gap-2 px-3 py-2 text-sm disabled:opacity-60"
                  type="button"
                >
                  <FaTimes />
                  Từ chối
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderSuggestedFriends = () => {
    if (isLoading) {
      return <div className="text-center text-zinc-500">Đang tải gợi ý kết bạn...</div>;
    }

    if (error) {
      return <div className="text-center text-rose-300">{error}</div>;
    }

    if (suggestedFriends.length === 0) {
      return <div className="text-center text-zinc-500">Không có gợi ý kết bạn nào.</div>;
    }

    return (
      <div className="space-y-3">
        {suggestedFriends.map((friend) => (
          <div key={friend.idUser} className="app-card-soft p-4">
            <div className="flex items-center gap-3">
              <img
                src={
                  friend.avatar ||
                  `https://api.dicebear.com/6.x/avataaars/svg?seed=${friend.idUser}`
                }
                alt={friend.fullName || "Người dùng"}
                className="h-12 w-12 rounded-full object-cover"
              />

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-white">
                  {friend.fullName || "Người dùng"}
                </h3>
                <p className="text-sm text-zinc-500">
                  {friend.mutual_friends_count || friend.mutualFriends || 0} bạn chung
                </p>
              </div>

              {friend.friendRequestSent ? (
                <button
                  disabled
                  className="app-secondary-button px-3 py-2 text-sm opacity-70"
                  type="button"
                >
                  Đã gửi
                </button>
              ) : (
                <button
                  onClick={() => friend.idUser && handleAddFriend(friend.idUser)}
                  className="app-primary-button inline-flex items-center gap-2 px-3 py-2 text-sm"
                  type="button"
                >
                  <FaUserPlus />
                  Kết bạn
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="app-card h-full">
      <div className="grid grid-cols-2 border-b border-white/10">
        <button
          className={`flex items-center justify-center gap-2 px-3 py-4 text-sm font-semibold ${
            activeTab === "requests" ? "app-tab-active" : "app-tab"
          }`}
          onClick={() => setActiveTab("requests")}
          type="button"
        >
          <FaUserClock />
          Lời mời
        </button>
        <button
          className={`flex items-center justify-center gap-2 px-3 py-4 text-sm font-semibold ${
            activeTab === "suggestions" ? "app-tab-active" : "app-tab"
          }`}
          onClick={() => setActiveTab("suggestions")}
          type="button"
        >
          <FaUserFriends />
          Gợi ý
        </button>
      </div>

      <div className="p-4">
        {activeTab === "requests" && renderFriendRequests()}
        {activeTab === "suggestions" && renderSuggestedFriends()}
      </div>
    </div>
  );
};

export default FriendsUI;
