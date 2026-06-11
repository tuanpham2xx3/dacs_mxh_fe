import React from "react";
import { FaArrowLeft, FaComment, FaShare, FaThumbsUp, FaUserPlus } from "react-icons/fa";
import type { NotificationItem } from "../../types";

type NotificationDetailUIProps = {
  notification: NotificationItem;
  onBack: () => void;
};

const getNotificationIcon = (type?: string) => {
  switch (type) {
    case "postLiked":
    case "POST_LIKE":
      return <FaThumbsUp className="text-yellow-300" />;
    case "postComment":
    case "POST_COMMENT":
      return <FaComment className="text-green-300" />;
    case "postShared":
    case "POST_SHARE":
      return <FaShare className="text-violet-300" />;
    case "friendRequest":
    case "friendAccept":
    case "FRIEND_REQUEST":
    case "FRIEND_ACCEPT":
      return <FaUserPlus className="text-violet-300" />;
    default:
      return <FaThumbsUp className="text-zinc-400" />;
  }
};

const getTitle = (notification: NotificationItem): string => {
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
      return "Chi tiết thông báo";
  }
};

const NotificationDetailUI = ({ notification, onBack }: NotificationDetailUIProps) => {
  return (
    <div className="app-card overflow-hidden">
      <div className="border-b border-white/10 p-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white"
          type="button"
        >
          <FaArrowLeft />
          Quay lại
        </button>
      </div>

      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10">
            {getNotificationIcon(notification.type)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{getTitle(notification)}</h2>
            <p className="mt-3 text-zinc-300">
              {notification.message || "Bạn có một thông báo mới."}
            </p>
            <p className="mt-3 text-sm text-zinc-500">
              {notification.createdAt
                ? new Date(notification.createdAt).toLocaleString("vi-VN")
                : "Chưa có thời gian"}
            </p>
            {notification.postId && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 text-sm text-zinc-400">
                Mã bài viết liên quan:{" "}
                <span className="font-semibold text-zinc-200">{String(notification.postId)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDetailUI;
