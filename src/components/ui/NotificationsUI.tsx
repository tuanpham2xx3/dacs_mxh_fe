import React, { useEffect, useMemo, useState } from "react";
import { FaComment, FaShare, FaThumbsUp, FaUserPlus } from "react-icons/fa";
import socket from "../../services/socket";
import type { NotificationItem, User } from "../../types";
import { getStoredUser } from "../../utils/storage";
import { NotificationListSkeleton } from "./loading";
import NotificationDetailUI from "./NotificationDetailUI";

type NotificationsUIProps = {
  user?: User | null;
  data?: NotificationItem[] | { notifications?: NotificationItem[] };
};

const normalizeNotificationPayload = (notification: any): NotificationItem => {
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

const normalizeNotifications = (
  data?: NotificationItem[] | { notifications?: NotificationItem[] }
): NotificationItem[] => {
  if (Array.isArray(data)) return data.map(normalizeNotificationPayload);
  if (data?.notifications && Array.isArray(data.notifications)) {
    return data.notifications.map(normalizeNotificationPayload);
  }
  return [];
};

const getNotificationIcon = (type?: string) => {
  switch (type) {
    case "postShared":
    case "POST_SHARE":
    case "share":
      return <FaShare className="text-violet-300" />;
    case "postLiked":
    case "POST_LIKE":
    case "like":
      return <FaThumbsUp className="text-yellow-300" />;
    case "postComment":
    case "POST_COMMENT":
    case "comment":
      return <FaComment className="text-green-300" />;
    case "friendRequest":
    case "friendAccept":
    case "FRIEND_REQUEST":
    case "FRIEND_ACCEPT":
    case "friend_request":
    case "friend_accept":
      return <FaUserPlus className="text-violet-300" />;
    default:
      return <FaThumbsUp className="text-zinc-400" />;
  }
};

const getNotificationTitle = (notification: NotificationItem): string => {
  switch (notification.type) {
    case "postLiked":
    case "POST_LIKE":
    case "like":
      return "Bài viết có lượt thích mới";
    case "postComment":
    case "POST_COMMENT":
    case "comment":
      return "Bài viết có bình luận mới";
    case "postShared":
    case "POST_SHARE":
    case "share":
      return "Bài viết được chia sẻ";
    case "friendRequest":
    case "FRIEND_REQUEST":
    case "friend_request":
      return "Lời mời kết bạn mới";
    default:
      return "Thông báo mới";
  }
};

const getNotificationTime = (notification: NotificationItem) =>
  notification.timestamp || notification.createdAt;

const getNotificationMessage = (notification: NotificationItem): string => {
  if (notification.message) return notification.message;

  const data = (notification.data || {}) as Record<string, any>;
  const senderName = typeof data.senderName === "string" ? data.senderName : "Ai đó";
  const targetLabel = data.targetType === "share" ? "bài chia sẻ" : "bài viết";

  switch (notification.type) {
    case "postLiked":
    case "POST_LIKE":
    case "like":
      return `${senderName} đã bày tỏ cảm xúc với ${targetLabel} của bạn.`;
    case "postComment":
    case "POST_COMMENT":
    case "comment":
      return `${senderName} đã bình luận về ${targetLabel} của bạn.`;
    case "postShared":
    case "POST_SHARE":
    case "share":
      return `${senderName} đã chia sẻ bài viết của bạn.`;
    default:
      return "Bạn có một thông báo mới.";
  }
};

const NotificationsUI = ({ data }: NotificationsUIProps) => {
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationItem | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    normalizeNotifications(data)
  );
  const [idUser] = useState(getStoredUser()?.idUser || "");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setNotifications(normalizeNotifications(data));
    if (data !== undefined) {
      setIsLoading(false);
    }
  }, [data]);

  useEffect(() => {
    setIsLoading(true);
    socket.emit("getNotifications", { idUser });

    socket.on("notifications", ({ notifications: serverNotifications }) => {
      setNotifications(
        Array.isArray(serverNotifications)
          ? serverNotifications.map(normalizeNotificationPayload)
          : []
      );
      setIsLoading(false);
    });

    socket.on("notification", (notification: NotificationItem) => {
      setNotifications((prevNotifications) => [
        normalizeNotificationPayload(notification),
        ...prevNotifications,
      ]);
      setIsLoading(false);
    });

    const fallbackTimer = window.setTimeout(() => {
      setIsLoading(false);
    }, 1200);

    return () => {
      window.clearTimeout(fallbackTimer);
      socket.off("notifications");
      socket.off("notification");
    };
  }, [idUser]);

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => {
      const timeA = new Date(getNotificationTime(a) || 0).getTime();
      const timeB = new Date(getNotificationTime(b) || 0).getTime();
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
        {isLoading ? (
          <NotificationListSkeleton />
        ) : sortedNotifications.length === 0 ? (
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
                    {getNotificationMessage(notification)}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {getNotificationTime(notification)
                      ? new Date(
                          getNotificationTime(notification) as string | number
                        ).toLocaleString("vi-VN")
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
