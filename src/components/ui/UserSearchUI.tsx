import React, { useCallback, useEffect, useState } from "react";
import { FaSearch, FaUserPlus } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import {
  getSuggestedFriends,
  searchUsersByName,
  sendFriendRequest,
} from "../../services/userService";
import type { Friend, User } from "../../types";
import { getImageSource } from "../../utils/media";
import { getStoredUser } from "../../utils/storage";
import { UserListSkeleton } from "./loading";

type UserSearchUIProps = {
  user?: User | null;
};

const UserSearchUI = ({ user: initialUser }: UserSearchUIProps) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<Friend[]>([]);
  const [suggestedFriends, setSuggestedFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [user, setUser] = useState<User | null>(initialUser || null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialUser) {
      setUser(getStoredUser());
    }
  }, [initialUser]);

  useEffect(() => {
    const loadSuggestedFriends = async () => {
      setIsLoadingSuggestions(true);
      try {
        const suggestions = await getSuggestedFriends();
        setSuggestedFriends(Array.isArray(suggestions) ? suggestions : []);
      } catch (error) {
        console.error("Error loading suggested friends:", error);
        setError("Không thể tải gợi ý kết bạn. Vui lòng thử lại sau.");
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    if (user) {
      loadSuggestedFriends();
    } else {
      setIsLoadingSuggestions(false);
    }
  }, [user]);

  const handleSearch = useCallback(async () => {
    const keyword = searchTerm.trim();

    if (keyword.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchUsersByName(keyword);
      setSearchResults(results);
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Không thể tìm kiếm người dùng");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [handleSearch, searchTerm]);

  const markFriendRequestSent = (userId: string | number) => {
    setSearchResults((prevResults) =>
      prevResults.map((userResult) =>
        userResult.idUser === userId
          ? { ...userResult, friendRequestSent: true }
          : userResult
      )
    );

    setSuggestedFriends((prevSuggestions) =>
      prevSuggestions.map((friend) =>
        friend.idUser === userId ? { ...friend, friendRequestSent: true } : friend
      )
    );
  };

  const handleAddFriend = async (userId: string | number) => {
    try {
      if (!user) {
        setError("Vui lòng đăng nhập để thực hiện chức năng này.");
        return;
      }

      setIsLoading(true);
      await sendFriendRequest(userId, user.idUser);
      toast.success("Đã gửi lời mời kết bạn");
      markFriendRequestSent(userId);
    } catch (error: any) {
      console.error("Error sending friend request:", error?.response?.data || error?.message || error);

      if (error?.response?.data?.message === "Friend request already exists") {
        toast.info("Lời mời kết bạn đã được gửi trước đó");
        markFriendRequestSent(userId);
      } else {
        toast.error("Có lỗi xảy ra khi gửi lời mời kết bạn. Vui lòng thử lại sau.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderUserCard = (profile: Friend, isSuggestion = false) => (
    <div
      key={profile.idUser}
      className="app-card-soft flex items-center justify-between gap-3 p-4"
    >
      <button
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
        onClick={() => profile.idUser && navigate(`/profile/${profile.idUser}`)}
        type="button"
      >
        <img
          src={getImageSource(
            profile.avatar,
            `https://api.dicebear.com/6.x/avataaars/svg?seed=${profile.idUser || defaultAvatar}`
          )}
          alt={profile.fullName || "Người dùng"}
          className="h-12 w-12 rounded-full object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-white">{profile.fullName}</h3>
          {isSuggestion && (profile.mutual_friends_count || 0) > 0 && (
            <p className="text-sm text-zinc-500">
              {profile.mutual_friends_count} bạn chung
            </p>
          )}
        </div>
      </button>

      {!profile.friendRequestSent ? (
        <button
          onClick={() => profile.idUser && handleAddFriend(profile.idUser)}
          disabled={isLoading}
          className="app-primary-button inline-flex shrink-0 items-center gap-2 px-3 py-2 text-sm disabled:opacity-60"
          type="button"
        >
          <FaUserPlus />
          {isLoading ? "Đang xử lý..." : "Kết bạn"}
        </button>
      ) : (
        <button
          disabled
          className="app-secondary-button inline-flex shrink-0 items-center gap-2 px-3 py-2 text-sm opacity-70"
          type="button"
        >
          <FaUserPlus />
          Đã gửi
        </button>
      )}
    </div>
  );

  return (
    <div className="app-card p-4">
      <div className="relative mb-5">
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Tìm kiếm người dùng..."
          className="app-input p-3 pl-11"
        />
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
      </div>

      <div className="space-y-4">
        {isSearching ? (
          <UserListSkeleton count={3} />
        ) : searchResults.length > 0 ? (
          <div>
            <h2 className="mb-4 text-lg font-bold text-white">Kết quả tìm kiếm</h2>
            <div className="space-y-3">
              {searchResults.map((searchResult) => renderUserCard(searchResult))}
            </div>
          </div>
        ) : searchTerm.trim() ? (
          <div className="py-4 text-center text-zinc-500">
            Không tìm thấy người dùng nào.
          </div>
        ) : isLoadingSuggestions ? (
          <UserListSkeleton count={4} />
        ) : suggestedFriends.length > 0 ? (
          <div>
            <h2 className="mb-4 text-lg font-bold text-white">Gợi ý kết bạn</h2>
            <div className="space-y-3">
              {suggestedFriends.map((friend) => renderUserCard(friend, true))}
            </div>
          </div>
        ) : (
          <div className="py-4 text-center text-zinc-500">
            Chưa có gợi ý kết bạn.
          </div>
        )}
      </div>

      {error && <div className="mt-4 text-center text-sm text-rose-300">{error}</div>}
    </div>
  );
};

export default UserSearchUI;
