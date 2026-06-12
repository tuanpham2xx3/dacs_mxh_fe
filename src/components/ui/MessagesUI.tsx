import React, { useEffect, useState } from "react";
import { FaCircle, FaSearch, FaTimes } from "react-icons/fa";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import socket from "../../services/socket";
import { getFriendsList } from "../../services/userService";
import type { Friend, Id } from "../../types";
import { getImageSource } from "../../utils/media";
import { getStoredUser } from "../../utils/storage";
import { MessageListSkeleton } from "./loading";

type MessagesUIProps = {
  onClose?: () => void;
  showInRightPanel?: boolean;
  onChatSelect?: (chat: any) => void;
  selectedChatId?: Id;
  user?: unknown;
};

const normalizeId = (id: Id | null | undefined) => String(id ?? "");

const MessagesUI = ({
  onClose,
  showInRightPanel = false,
  onChatSelect,
  selectedChatId,
}: MessagesUIProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [friends, setFriends] = useState<any[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isLoadingFriends, setIsLoadingFriends] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadFriends = async () => {
      const currentUser = getStoredUser();
      if (!currentUser?.idUser) {
        setIsLoadingFriends(false);
        return;
      }

      if (friends.length === 0) {
        setIsLoadingFriends(true);
      }

      try {
        const friendsList = await getFriendsList(currentUser.idUser);
        setFriends(
          friendsList.map((friend: Friend) => ({
            id: friend.idUser,
            user: friend.fullName || "Người dùng",
            avatar: getImageSource(
              friend.avatar,
              `https://api.dicebear.com/6.x/avataaars/svg?seed=${friend.idUser}`
            ),
            lastMessage: "Nhấn để bắt đầu trò chuyện",
            time: "",
            unread: 0,
            online: friend.idUser
              ? onlineUsers.has(normalizeId(friend.idUser))
              : false,
          }))
        );
        setLoadError(null);
      } catch (error) {
        console.error("Error loading message friends:", error);
        setLoadError("Không thể tải danh sách tin nhắn.");
      } finally {
        setIsLoadingFriends(false);
      }
    };

    loadFriends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlineUsers]);

  useEffect(() => {
    const currentUser = getStoredUser();

    if (currentUser?.idUser) {
      socket.emit("userConnected", currentUser.idUser);
    }

    socket.on("getOnlineUsers", (users) => {
      setOnlineUsers(new Set((users || []).map((userId) => normalizeId(userId))));
    });

    socket.on("userConnected", (userId) => {
      setOnlineUsers((prev) => new Set([...prev, normalizeId(userId)]));
    });

    socket.on("userDisconnected", (userId) => {
      setOnlineUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(normalizeId(userId));
        return newSet;
      });
    });

    return () => {
      if (currentUser?.idUser) {
        socket.emit("userDisconnected", currentUser.idUser);
      }
      socket.off("getOnlineUsers");
      socket.off("userConnected");
      socket.off("userDisconnected");
    };
  }, []);

  const filteredFriends = friends.filter(
    (chat) =>
      (chat.user?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (chat.lastMessage?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (!selectedChatId) return;

    const selectedFriend = friends.find(
      (friend) => normalizeId(friend.id) === normalizeId(selectedChatId)
    );

    if (selectedFriend) {
      onChatSelect?.(selectedFriend);
    }
  }, [friends, onChatSelect, selectedChatId]);

  return (
    <div className="app-card flex h-[calc(100dvh-6rem)] min-h-[420px] max-h-[calc(100dvh-6rem)] flex-col overflow-hidden">
      <div className="shrink-0 border-b border-white/10 bg-zinc-950/80 p-4 backdrop-blur">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Tin nhắn</h2>
          {!showInRightPanel && onClose && (
            <button
              onClick={onClose}
              className="app-icon-button h-9 w-9"
              type="button"
              aria-label="Đóng tin nhắn"
            >
              <FaTimes />
            </button>
          )}
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Tìm kiếm tin nhắn..."
            className="app-input py-2 pl-10 pr-4"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoadingFriends ? (
          <MessageListSkeleton />
        ) : loadError ? (
          <div className="p-4 text-center text-sm text-rose-300">{loadError}</div>
        ) : filteredFriends.length === 0 ? (
          <div className="p-4 text-center text-sm text-zinc-500">
            Không tìm thấy cuộc trò chuyện nào.
          </div>
        ) : (
          filteredFriends.map((chat) => (
            <button
              key={chat.id}
              className={`w-full p-4 text-left transition hover:bg-white/5 ${
                normalizeId(selectedChatId) === normalizeId(chat.id) ? "bg-violet-500/15" : ""
              }`}
              onClick={() => onChatSelect?.(chat)}
              type="button"
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <img
                    src={getImageSource(chat.avatar, defaultAvatar)}
                    alt={chat.user}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                  {chat.online && (
                    <div className="absolute bottom-0 right-0">
                      <FaCircle className="text-xs text-green-500" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <span className="truncate font-semibold text-white">{chat.user}</span>
                    <span className="shrink-0 text-sm text-zinc-500">{chat.time}</span>
                  </div>
                  <p className="truncate text-sm text-zinc-500">{chat.lastMessage}</p>
                </div>
                {chat.unread > 0 && (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-500 text-xs text-white">
                    {chat.unread}
                  </div>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default MessagesUI;
