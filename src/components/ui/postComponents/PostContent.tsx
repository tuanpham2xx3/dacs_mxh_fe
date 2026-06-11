import React from "react";
import { X } from "lucide-react";
import { useTheme } from "../../../theme/ThemeProvider";
import type { MediaInput } from "../../../utils/media";
import { getThemedPostStyle } from "../../../utils/themeColors";
import MediaPreview from "./MediaPreview";

const formatDate = (timestamp?: string | number): string => {
  if (!timestamp) return "Chưa có thời gian";

  try {
    return new Date(timestamp).toLocaleString("vi-VN");
  } catch (error) {
    console.error("Error formatting date:", error);
    return "Chưa có thời gian";
  }
};

function PostContent({ post, user, isComment = false, onClose }: any) {
  const { theme } = useTheme();

  if (!post) return null;

  const mediaUrls = (post.mediaUrls || post.listFileUrl || []) as MediaInput[];

  const renderSharedContent = () => {
    if (!post.sharedPostContent) return null;

    const sharedMedia = (post.sharedPostContent.mediaUrls ||
      post.sharedPostContent.listFileUrl ||
      []) as MediaInput[];

    return (
      <div className="mt-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-4">
        <div className="mb-3 flex items-center">
          <img
            src={post.sharedPostContent.originalUser?.avatar || "/default-avatar.png"}
            alt={post.sharedPostContent.originalUser?.fullName || "Người dùng"}
            className="mr-3 h-9 w-9 rounded-full object-cover"
          />
          <div>
            <span className="font-semibold text-white">
              {post.sharedPostContent.originalUser?.fullName || "Người dùng"}
            </span>
            {!isComment && (
              <p className="text-xs text-zinc-500">
                Đã đăng lúc {formatDate(post.createdAt)}
              </p>
            )}
          </div>
        </div>
        <div
          className="rounded-xl border p-4"
          style={getThemedPostStyle({
            backgroundColor: post.sharedPostContent.backgroundColor,
            textColor: post.sharedPostContent.textColor,
            theme,
          })}
        >
          <p className="mb-4 whitespace-pre-wrap">{post.sharedPostContent.text}</p>
          <MediaPreview mediaUrls={sharedMedia} />
        </div>
      </div>
    );
  };

  return (
    <div className="p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center">
          <img
            src={user?.avatar || "/default-avatar.png"}
            alt={user?.fullName || "Người dùng"}
            className="mr-3 h-11 w-11 rounded-full object-cover ring-2 ring-white/10"
          />
          <div>
            <h3 className="font-semibold text-white">{user?.fullName || "Người dùng"}</h3>
            {!isComment && post.isShared && (
              <p className="text-sm text-zinc-500">
                Đã chia sẻ lúc {formatDate(post.sharedAt || post.createdAt)}
              </p>
            )}
            {!isComment && !post.isShared && (
              <p className="text-sm text-zinc-500">
                Đã đăng lúc {formatDate(post.createdAt || post.sharedAt)}
              </p>
            )}
          </div>
        </div>
        {isComment && onClose && (
          <button
            onClick={onClose}
            className="app-icon-button h-9 w-9"
            type="button"
            aria-label="Đóng bình luận"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div
        className="rounded-2xl border p-4"
        style={getThemedPostStyle({
          backgroundColor: post.backgroundColor,
          textColor: post.textColor,
          theme,
          forceThemeSurface: Boolean(post.isShared),
        })}
      >
        {post.text && <p className="mb-4 whitespace-pre-wrap">{post.text}</p>}
        {!post.isShared && <MediaPreview mediaUrls={mediaUrls} />}
        {post.isShared && renderSharedContent()}
      </div>
    </div>
  );
}

export default PostContent;
