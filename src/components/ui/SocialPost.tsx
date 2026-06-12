import React, { useEffect, useMemo, useState } from "react";
import { Copy, MessageCircle, Share2, ThumbsUp } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  deletePost,
  revokeShare,
  updatePost,
  updateShare,
} from "../../services/postService";
import socket from "../../services/socket";
import { useTheme } from "../../theme/ThemeProvider";
import { showAppConfirm } from "../../utils/appDialog";
import { getStoredUser } from "../../utils/storage";
import EmojiPickerComponent from "./postComponents/EmojiPickerComponent";
import PostContent from "./postComponents/PostContent";
import SubPost from "./postComponents/SubPost";
import VisibilitySelect, { type VisibilityValue } from "./VisibilitySelect";

function SocialPost({
  postId,
  post,
  user,
  groupedLikes,
  commentCountDefault,
}: any) {
  const { theme } = useTheme();
  const currentUserId = String(getStoredUser()?.idUser || "");
  const [shareCount, setShareCount] = useState(post?.shares || 0);
  const [commentCount, setCommentCount] = useState(commentCountDefault || 0);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [emojiChoose, setEmojiChoose] = useState<string | null>(null);
  const [emojiCounts, setEmojiCounts] = useState<Record<string, any[]>>(groupedLikes || {});
  const [showSubPost, setShowSubPost] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editablePost, setEditablePost] = useState(post);
  const [editText, setEditText] = useState(post?.text || "");
  const [editVisibility, setEditVisibility] = useState<VisibilityValue>(
    post?.visibility || "public"
  );
  const [shareText, setShareText] = useState("");
  const [shareVisibility, setShareVisibility] = useState<VisibilityValue>("public");
  const isOwner = Boolean(
    currentUserId && String(post?.idUser) === String(currentUserId)
  );
  const canManage = isOwner && !isDeleted;
  const canShareInternally = !editablePost?.isShared;

  const selectedEmoji = useMemo(() => {
    if (emojiChoose) return emojiChoose;

    const matchedEntry = Object.entries(emojiCounts).find(([, users]) =>
      Array.isArray(users) &&
      users.some((reactionUserId) => String(reactionUserId) === currentUserId)
    );

    return matchedEntry?.[0] || null;
  }, [currentUserId, emojiChoose, emojiCounts]);

  useEffect(() => {
    const handlePostShared = ({
      postId: sharedPostId,
      shareCount,
      success,
      error,
      idUserShare,
    }: any) => {
      if (String(sharedPostId) !== String(postId)) {
        return;
      }

      setShareCount(shareCount);

      if (success && String(idUserShare) === String(currentUserId)) {
        toast.success("Đã chia sẻ bài viết thành công");
        setShowConfirmDialog(false);
        setIsSharing(false);
      } else if (error && String(idUserShare) === String(currentUserId)) {
        toast.error(`Không thể chia sẻ bài viết: ${error}`);
        setIsSharing(false);
      }
    };

    socket.off("postShared", handlePostShared);
    socket.on("postShared", handlePostShared);

    return () => {
      socket.off("postShared", handlePostShared);
    };
  }, [currentUserId, postId]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (
        target &&
        !target.closest(".reaction-picker") &&
        !target.closest(".emoji-picker-react") &&
        !target.closest("button")
      ) {
        setShowReactionPicker(false);
      }
    };

    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  useEffect(() => {
    const handleReceiveReaction = (data: any) => {
      if (data.postId === postId) {
        setEmojiCounts(data.groupedLikes || {});
        setEmojiChoose(null);
      }
    };

    socket.off("receiveReaction", handleReceiveReaction);
    socket.on("receiveReaction", handleReceiveReaction);

    return () => {
      socket.off("receiveReaction", handleReceiveReaction);
    };
  }, [postId]);

  const handleShare = () => {
    if (isSharing) return;

    if (editablePost?.isShared) {
      return;
    }

    if (!currentUserId) {
      toast.error("Vui lòng đăng nhập để chia sẻ bài viết");
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleCopyLink = async () => {
    const shareUrl = new URL(`/posts/${postId}`, window.location.origin).toString();

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Đã sao chép liên kết");
    } catch (error) {
      console.error("Copy link error:", error);
      window.prompt("Sao chép liên kết này:", shareUrl);
    }
  };

  const confirmShare = () => {
    if (isSharing) return;

    setIsSharing(true);
    socket.emit("sharePost", {
      postId,
      idUser: currentUserId,
      shareText,
      visibility: shareVisibility,
    });

    setShareText("");
  };

  const openEditDialog = () => {
    setEditText(editablePost?.text || "");
    setEditVisibility(editablePost?.visibility || "public");
    setShowActions(false);
    setShowEditDialog(true);
  };

  const handleSaveEdit = async () => {
    if (!currentUserId) {
      toast.error("Vui lòng đăng nhập để chỉnh sửa");
      return;
    }

    try {
      setIsSavingEdit(true);

      if (editablePost?.isShared) {
        await updateShare(postId, {
          idUser: currentUserId,
          shareText: editText,
          visibility: editVisibility,
        });
      } else {
        await updatePost(postId, {
          idUser: currentUserId,
          text: editText,
          visibility: editVisibility,
        });
      }

      setEditablePost((prev: any) => ({
        ...prev,
        text: editText,
        visibility: editVisibility,
      }));
      setShowEditDialog(false);
      toast.success("Đã cập nhật bài viết");
    } catch (error) {
      console.error("Error updating post/share:", error);
      toast.error("Không thể cập nhật. Vui lòng thử lại.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!currentUserId) {
      toast.error("Vui lòng đăng nhập để xóa");
      return;
    }

    const confirmed = await showAppConfirm({
      title: "Xóa bài viết",
      message: editablePost?.isShared
        ? "Bạn muốn xóa bài chia sẻ này?"
        : "Bạn muốn xóa bài viết này?",
      confirmText: "Xóa",
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!confirmed) return;

    try {
      setShowActions(false);

      if (editablePost?.isShared) {
        await revokeShare(postId, currentUserId);
      } else {
        await deletePost(postId, currentUserId);
      }

      setIsDeleted(true);
      toast.success(editablePost?.isShared ? "Đã xóa bài chia sẻ" : "Đã xóa bài viết");
    } catch (error) {
      console.error("Error deleting post/share:", error);
      toast.error("Không thể xóa. Vui lòng thử lại.");
    }
  };

  const handleLike = (emoji: string) => {
    if (!currentUserId) {
      toast.error("Vui lòng đăng nhập để thả cảm xúc");
      return;
    }

    socket.emit("newReaction", { postId, emoji, idUser: currentUserId });
    setEmojiChoose(emoji);
    setShowReactionPicker(false);
  };

  const renderEmoji = () => {
    return Object.entries(emojiCounts)
      .filter(([, users]) => Array.isArray(users) && users.length > 0)
      .map(([emoji, users]) => (
        <div key={emoji} className="flex items-center gap-1 text-sm text-zinc-400">
          <span>{emoji}</span>
          <span>{users.length}</span>
        </div>
      ));
  };

  if (isDeleted) {
    return null;
  }

  return (
    <article className="app-card mb-4 overflow-visible p-0" id={String(postId)}>
      <PostContent
        post={editablePost}
        user={user}
        canManage={canManage}
        showActions={showActions}
        onToggleActions={() => setShowActions((value) => !value)}
        onEdit={openEditDialog}
        onDelete={handleDelete}
      />
      <div className="flex items-center justify-between px-4 pb-3 text-sm text-zinc-400">
        <div className="flex items-center gap-2">{renderEmoji()}</div>
        <div className="flex items-center gap-3">
          <span>{commentCount} bình luận</span>
          <span>{shareCount} lượt chia sẻ</span>
        </div>
      </div>

      <div className="border-t border-white/10 px-3 py-3 sm:px-4">
        <div
          className="grid gap-2 sm:gap-3"
          style={{
            gridTemplateColumns: canShareInternally
              ? "repeat(4, minmax(0, 1fr))"
              : "repeat(3, minmax(0, 1fr))",
          }}
        >
          <div className="relative">
            <button
              className="app-secondary-button flex h-11 w-full items-center justify-center gap-2 px-2 py-2 text-sm sm:px-3"
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              type="button"
              aria-label="Thích"
              title="Thích"
            >
              {selectedEmoji ? (
                <span>{selectedEmoji}</span>
              ) : (
                <>
                  <ThumbsUp className="h-5 w-5 shrink-0" />
                  <span className="hidden whitespace-nowrap sm:inline">Thích</span>
                </>
              )}
            </button>

            {showReactionPicker && (
              <EmojiPickerComponent
                setShowReactionPicker={setShowReactionPicker}
                handleLike={handleLike}
              />
            )}
          </div>

          <button
            className="app-secondary-button flex h-11 w-full items-center justify-center gap-2 px-2 py-2 text-sm sm:px-3"
            onClick={() => setShowSubPost((prev) => !prev)}
            type="button"
            aria-label="Bình luận"
            title="Bình luận"
          >
            <MessageCircle className="h-5 w-5 shrink-0" />
            <span className="hidden whitespace-nowrap sm:inline">Bình luận</span>
          </button>

          <button
            className={`app-secondary-button flex h-11 w-full items-center justify-center gap-2 px-2 py-2 text-sm disabled:opacity-60 sm:px-3 ${
              canShareInternally ? "" : "hidden"
            }`}
            onClick={handleShare}
            disabled={isSharing}
            type="button"
            aria-label="Chia sẻ"
            title="Chia sẻ"
          >
            <Share2 className={`h-5 w-5 shrink-0 ${isSharing ? "animate-pulse" : ""}`} />
            <span className="hidden whitespace-nowrap sm:inline">Chia sẻ</span>
          </button>

          <button
            className="app-secondary-button flex h-11 w-full items-center justify-center gap-2 px-2 py-2 text-sm sm:px-3"
            onClick={handleCopyLink}
            type="button"
            aria-label="Sao chép liên kết"
            title="Sao chép liên kết"
          >
            <Copy className="h-5 w-5 shrink-0" />
            <span className="hidden whitespace-nowrap sm:inline">Sao chép</span>
          </button>
        </div>
      </div>

      {showSubPost && (
        <SubPost
          postId={postId}
          post={editablePost}
          user={user}
          setShowSubPost={setShowSubPost}
          setCommentCount={setCommentCount}
        />
      )}

      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="app-card w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold text-white">Chia sẻ bài viết</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Thêm cảm nghĩ của bạn trước khi chia sẻ.
            </p>

            <textarea
              className="app-input mt-4 min-h-[120px] resize-none p-3"
              placeholder="Bạn nghĩ gì về bài viết này?"
              value={shareText}
              onChange={(event) => setShareText(event.target.value)}
            />

            <VisibilitySelect
              value={shareVisibility}
              onChange={setShareVisibility}
              className="mt-3"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowConfirmDialog(false);
                  setShareText("");
                }}
                className="app-secondary-button px-4 py-2"
                type="button"
              >
                Hủy
              </button>
              <button
                onClick={confirmShare}
                className="app-primary-button px-4 py-2"
                type="button"
              >
                Chia sẻ
              </button>
            </div>
          </div>
        </div>
      )}
      {showEditDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="app-card w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold text-white">
              {editablePost?.isShared ? "Chỉnh sửa bài chia sẻ" : "Chỉnh sửa bài viết"}
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              Cập nhật nội dung và quyền riêng tư của bài.
            </p>

            <textarea
              className="app-input mt-4 min-h-[120px] resize-none p-3"
              placeholder="Nội dung bài viết"
              value={editText}
              onChange={(event) => setEditText(event.target.value)}
            />

            <VisibilitySelect
              value={editVisibility}
              onChange={setEditVisibility}
              className="mt-3"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowEditDialog(false)}
                className="app-secondary-button px-4 py-2"
                type="button"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isSavingEdit}
                className="app-primary-button px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
                type="button"
              >
                {isSavingEdit ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer theme={theme} />
    </article>
  );
}

export default SocialPost;
