import React from "react";
import { MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import defaultAvatar from "../../../assets/imgs/avatardf.png";
import { useTheme } from "../../../theme/ThemeProvider";
import type { MediaInput } from "../../../utils/media";
import { getImageSource } from "../../../utils/media";
import { getThemedPostStyle } from "../../../utils/themeColors";
import { VisibilityIconOnly } from "../VisibilitySelect";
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

function PostContent({
  post,
  user,
  isComment = false,
  onClose,
  canManage = false,
  showActions = false,
  onEdit,
  onDelete,
  onToggleActions,
}: any) {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const profileUserId = user?.id || user?.idUser;

  if (!post) return null;

  const mediaUrls = (post.mediaUrls || post.listFileUrl || []) as MediaInput[];
  const originalPostId = post.sharedPostContent?.originalPostId;

  const renderSharedContent = () => {
    if (!post.sharedPostContent) return null;

    const sharedMedia = (post.sharedPostContent.mediaUrls ||
      post.sharedPostContent.listFileUrl ||
      []) as MediaInput[];

    return (
      <div
        className={`mt-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 ${
          originalPostId ? "cursor-pointer" : ""
        }`}
        onClick={() => originalPostId && navigate(`/posts/${originalPostId}`)}
        role={originalPostId ? "link" : undefined}
        tabIndex={originalPostId ? 0 : undefined}
        onKeyDown={(event) => {
          if (originalPostId && (event.key === "Enter" || event.key === " ")) {
            navigate(`/posts/${originalPostId}`);
          }
        }}
      >
        <div className="mb-3 flex items-center">
          <img
            src={getImageSource(post.sharedPostContent.originalUser?.avatar, defaultAvatar)}
            alt={post.sharedPostContent.originalUser?.fullName || "Người dùng"}
            className="mr-3 h-9 w-9 rounded-full object-cover"
          />
          <div>
            <span className="font-semibold text-white">
              {post.sharedPostContent.originalUser?.fullName || "Người dùng"}
            </span>
            {!isComment && (
              <p className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span>
                  Đã đăng lúc {formatDate(post.sharedPostContent.createdAt || post.createdAt)}
                </span>
                <VisibilityIconOnly
                  value={post.sharedPostContent.visibility}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-zinc-500 hover:text-zinc-300"
                />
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
        <div
          className="flex cursor-pointer items-center"
          onClick={() => profileUserId && navigate(`/profile/${profileUserId}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if ((event.key === "Enter" || event.key === " ") && profileUserId) {
              navigate(`/profile/${profileUserId}`);
            }
          }}
        >
          <img
            src={getImageSource(user?.avatar, defaultAvatar)}
            alt={user?.fullName || "Người dùng"}
            className="mr-3 h-11 w-11 rounded-full object-cover ring-2 ring-white/10"
          />
          <div>
            <h3 className="font-semibold text-white">{user?.fullName || "Người dùng"}</h3>
            {!isComment && post.isShared && (
              <p className="flex items-center gap-1.5 text-sm text-zinc-500">
                <span>Đã chia sẻ lúc {formatDate(post.sharedAt || post.createdAt)}</span>
                <VisibilityIconOnly value={post.visibility} />
              </p>
            )}
            {!isComment && !post.isShared && (
              <p className="flex items-center gap-1.5 text-sm text-zinc-500">
                <span>Đã đăng lúc {formatDate(post.createdAt || post.sharedAt)}</span>
                <VisibilityIconOnly value={post.visibility} />
              </p>
            )}
          </div>
        </div>
        <div className="relative flex items-center gap-2">
          {canManage && !isComment && (
            <button
              onClick={onToggleActions}
              className="app-icon-button h-9 w-9"
              type="button"
              aria-label="Tùy chọn bài viết"
            >
              <MoreHorizontal className="h-5 w-5" />
            </button>
          )}
          {showActions && canManage && !isComment && (
            <div className="absolute right-0 top-11 z-20 w-44 rounded-xl border border-white/10 bg-zinc-950/95 p-2 shadow-2xl backdrop-blur">
              <button
                onClick={onEdit}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/10"
                type="button"
              >
                <Pencil className="h-4 w-4" />
                Chỉnh sửa
              </button>
              <button
                onClick={onDelete}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10"
                type="button"
              >
                <Trash2 className="h-4 w-4" />
                Xóa
              </button>
            </div>
          )}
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
