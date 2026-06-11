import React, { useEffect, useMemo, useState } from "react";
import { FaComment, FaShare, FaThumbsUp, FaUserPlus } from "react-icons/fa";
import socket from "../../services/socket";
import type { NotificationItem, User } from "../../types";
import { getStoredUser } from "../../utils/storage";
import NotificationDetailUI from "./NotificationDetailUI";

type NotificationsUIProps = {
  user?: User | null;
  data?: NotificationItem[] | { notifications?: NotificationItem[] };
};

const getNotificationIcon = (type?: string) => {
  switch (type) {
    case "postShared":
    case "POST_SHARE":
      return <FaShare className="text-violet-300" />;
    case "postLiked":
    case "POST_LIKE":
      return <FaThumbsUp className="text-yellow-300" />;
    case "postComment":
    case "POST_COMMENT":
      return <FaComment className="text-green-300" />;
    case "friendRequest":
    case "friendAccept":
    case "FRIEND_REQUEST":
    case "FRIEND_ACCEPT":
      return <FaUserPlus className="text-violet-300" />;
    default:
      return <FaBellFallback />;
  }
};

const FaBellFallback = () => <FaThumbsUp className="text-zinc-400" />;

const normalizeNotifications = (
  data?: NotificationItem[] | { notifications?: NotificationItem[] }
): NotificationItem[] => {
  if (Array.isArray(data)) return data;
  if (data?.notifications && Array.isArray(data.notifications)) return data.notifications;
  return [];
};

const getNotificationTitle = (notification: NotificationItem): string => {
  switch (notification.type) {
    case "postLiked":
    case "POST_LIKE":
      return "Bài viết có lượt thích mới";
    case "postComment":
    case "POST_COMMENT":
      return "Bài viết có bình luận mới";
    case "postShared":
    case "POST_SHARE":
      return "Bài viết được chia sẻ";
    case "friendRequest":
    case "FRIEND_REQUEST":
      return "Lời mời kết bạn mới";
    default:
      return "Thông báo mới";
  }
};

const NotificationsUI = ({ data }: NotificationsUIProps) => {
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationItem | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    normalizeNotifications(data)
  );
  const [idUser] = useState(getStoredUser()?.idUser || "");

  useEffect(() => {
    setNotifications(normalizeNotifications(data));
  }, [data]);

  useEffect(() => {
    socket.emit("getNotifications", { idUser });

    socket.on("notifications", ({ notifications: serverNotifications }) => {
      setNotifications(Array.isArray(serverNotifications) ? serverNotifications : []);
    });

    socket.on("notification", (notification: NotificationItem) => {
      setNotifications((prevNotifications) => [notification, ...prevNotifications]);
    });

    return () => {
      socket.off("notifications");
      socket.off("notification");
    };
  }, [idUser]);

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }, [notifications]);

  if (selectedNotification) {
    return (
      <NotificationDetailUI
        notification={selectedNotification}
        onBack={() => setSelectedNotification(null)}
      />
    );
  }

  return (
    <div className="app-card p-4">
      <h2 className="mb-5 text-2xl font-bold text-white">Thông báo</h2>
      <div className="space-y-3">
        {sortedNotifications.length === 0 ? (
          <p className="text-zinc-500">Không có thông báo nào.</p>
        ) : (
          sortedNotifications.map((notification, index) => (
            <button
              key={notification.id || index}
              className={`app-card-soft w-full p-4 text-left transition hover:border-violet-400/40 ${
                !notification.read ? "border-l-4 border-l-violet-400" : ""
              }`}
              onClick={() => setSelectedNotification(notification)}
              type="button"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-white">
                    {getNotificationTitle(notification)}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    {notification.message || "Bạn có một thông báo mới."}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {notification.createdAt
                      ? new Date(notification.createdAt).toLocaleString("vi-VN")
                      : "Chưa có thời gian"}
                  </p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsUI;
