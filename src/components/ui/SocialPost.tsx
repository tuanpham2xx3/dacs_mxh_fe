import React, { useEffect, useMemo, useState } from "react";
import { MessageCircle, Share2, ThumbsUp } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import socket from "../../services/socket";
import { useTheme } from "../../theme/ThemeProvider";
import { getStoredUser } from "../../utils/storage";
import EmojiPickerComponent from "./postComponents/EmojiPickerComponent";
import PostContent from "./postComponents/PostContent";
import SubPost from "./postComponents/SubPost";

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
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [shareText, setShareText] = useState("");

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
      if (String(idUserShare) !== currentUserId || sharedPostId !== postId) {
        return;
      }

      setShareCount(shareCount);

      if (success) {
        toast.success("Đã chia sẻ bài viết thành công");
        setShowConfirmDialog(false);
        setIsSharing(false);
      } else if (error) {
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

    if (!currentUserId) {
      toast.error("Vui lòng đăng nhập để chia sẻ bài viết");
      return;
    }

    setShowConfirmDialog(true);
  };

  const confirmShare = () => {
    if (isSharing) return;

    setIsSharing(true);
    socket.emit("sharePost", {
      postId,
      idUser: currentUserId,
      shareText,
    });

    setShareText("");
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

  return (
    <article className="app-card mb-4 overflow-visible p-0" id={String(postId)}>
      <PostContent post={post} user={user} />
      <div className="flex items-center justify-between px-4 pb-3 text-sm text-zinc-400">
        <div className="flex items-center gap-2">{renderEmoji()}</div>
        <div className="flex items-center gap-3">
          <span>{commentCount} bình luận</span>
          <span>{shareCount} lượt chia sẻ</span>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="relative">
            <button
              className="app-secondary-button flex w-full items-center justify-center gap-2 px-3 py-2"
              onClick={() => setShowReactionPicker(!showReactionPicker)}
              type="button"
            >
              {selectedEmoji ? (
                <span>{selectedEmoji}</span>
              ) : (
                <>
                  <ThumbsUp className="h-5 w-5" />
                  <span>Thích</span>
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
            className="app-secondary-button flex w-full items-center justify-center gap-2 px-3 py-2"
            onClick={() => setShowSubPost((prev) => !prev)}
            type="button"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Bình luận</span>
          </button>

          <button
            className="app-secondary-button flex w-full items-center justify-center gap-2 px-3 py-2 disabled:opacity-60"
            onClick={handleShare}
            disabled={isSharing}
            type="button"
          >
            <Share2 className={`h-5 w-5 ${isSharing ? "animate-pulse" : ""}`} />
            <span>Chia sẻ</span>
          </button>
        </div>
      </div>

      {showSubPost && (
        <SubPost
          postId={postId}
          post={post}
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
      <ToastContainer theme={theme} />
    </article>
  );
}

export default SocialPost;
