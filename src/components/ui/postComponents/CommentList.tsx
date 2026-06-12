import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Flag, MessageCircle, ThumbsUp } from "lucide-react";
import socket from "../../../services/socket";
import defaultAvatar from "../../../assets/imgs/avatardf.png";
import { formatTimestamp } from "../../../utils/timeFormat";
import type { MediaInput } from "../../../utils/media";
import { getImageSource, getMediaSource, isVideoMedia } from "../../../utils/media";
import CommentInput from "./CommentInput";
import Replies from "./Replies";

const getCommentUser = (user: any) => (Array.isArray(user) ? user[0] : user);

const renderCommentMedia = (mediaList: MediaInput[] = []) =>
  mediaList.map((media, index) => {
    const src = getMediaSource(media);
    if (!src) return null;

    return isVideoMedia(media) ? (
      <video
        key={`${src}-${index}`}
        controls
        className="mt-2 w-full rounded-xl border border-white/10"
        src={src}
      />
    ) : (
      <img
        key={`${src}-${index}`}
        className="mt-2 w-full rounded-xl border border-white/10"
        src={src}
        alt="Tệp đính kèm bình luận"
      />
    );
  });

function CommentList({
  commentsList,
  emojiChoose,
  postId,
  setCommentsList,
  setCommentCount,
}: any) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});

  const handleToggleCommentInput = (id: string) => {
    setActiveId((current) => (current === id ? null : id));
  };

  const toggleReplies = (replyId: string) => {
    setOpenReplies((prev) => ({
      ...prev,
      [replyId]: !prev[replyId],
    }));
  };

  const updateNestedReplies = useCallback((comments: any[], replyId: string | number, newReply: any) => {
    return comments.map((comment) => {
      if (comment.replyId === replyId) {
        return {
          ...comment,
          replies: [...(comment.replies || []), newReply],
        };
      }

      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: updateNestedReplies(comment.replies, replyId, newReply),
        };
      }

      return comment;
    });
  }, []);

  useEffect(() => {
    socket.on("receiveComment", ({ newComment }) => {
      if (newComment && newComment.postId === postId) {
        setCommentsList((prevComments) => [
          ...prevComments,
          { ...newComment, replies: [] },
        ]);
        setCommentCount((prev) => prev + 1);
      }
    });

    socket.on("receiveReplyToComment", ({ commentId, newReply }) => {
      if (newReply) {
        setCommentsList((prevComments) => {
          return prevComments.map((comment) => {
            if (comment.commentId === commentId) {
              return {
                ...comment,
                replies: [...(comment.replies || []), newReply],
              };
            }
            return comment;
          });
        });
        setOpenReplies((prev) => ({ ...prev, [commentId]: true }));
      }
    });

    socket.on("receiveReplyToReply", ({ replyId, newReply }) => {
      if (newReply) {
        setCommentsList((prevComments) => {
          return prevComments.map((comment) => {
            if (comment.replies && comment.replies.length > 0) {
              return {
                ...comment,
                replies: updateNestedReplies(comment.replies, replyId, newReply),
              };
            }
            return comment;
          });
        });
        setOpenReplies((prev) => ({ ...prev, [replyId]: true }));
      }
    });

    return () => {
      socket.off("receiveComment");
      socket.off("receiveReplyToComment");
      socket.off("receiveReplyToReply");
    };
  }, [postId, setCommentsList, setCommentCount, updateNestedReplies]);

  const sortedComments = useMemo(() => {
    return [...commentsList].sort((a, b) => {
      const timestampA = new Date(a.timestamp || 0).getTime();
      const timestampB = new Date(b.timestamp || 0).getTime();
      return timestampB - timestampA;
    });
  }, [commentsList]);

  if (sortedComments.length === 0) {
    return <p className="text-sm text-zinc-500">Chưa có bình luận nào.</p>;
  }

  return (
    <div className="space-y-4">
      {sortedComments.map((comment) => {
        const { replyId, commentId, text, replies, timestamp } = comment;
        const commentUser = getCommentUser(comment.user);
        const mediaList = (comment.fileUrls || comment.listFileUrl || []) as MediaInput[];
        const itemId = String(replyId || commentId);

        return (
          <div key={itemId} className="comment-thread" id={String(commentId)}>
            <div className="mb-2 flex items-start gap-3">
              <div className="h-9 w-9 overflow-hidden rounded-full bg-zinc-800">
                <img
                  src={getImageSource(commentUser?.avatar, defaultAvatar)}
                  alt={commentUser?.fullName || "Người dùng"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-3">
                  <p className="text-sm font-semibold text-white">
                    {commentUser?.fullName || "Người dùng"}
                  </p>
                  <p className="text-sm text-zinc-200">{text || "Không có nội dung."}</p>
                  {renderCommentMedia(mediaList)}
                </div>
                <div className="mt-1 text-xs text-zinc-500">{formatTimestamp(timestamp)}</div>
              </div>
            </div>

            <div className="ml-12 flex flex-wrap gap-4 text-sm">
              <button className="flex items-center gap-1 text-zinc-400 hover:text-white" type="button">
                {emojiChoose || (
                  <>
                    <ThumbsUp className="h-4 w-4" />
                    <span>Thích</span>
                  </>
                )}
              </button>
              <button
                className="flex items-center gap-1 text-zinc-400 hover:text-white"
                onClick={() => handleToggleCommentInput(String(commentId))}
                type="button"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Trả lời</span>
              </button>
              <button className="flex items-center gap-1 text-zinc-400 hover:text-white" type="button">
                <Flag className="h-4 w-4" />
                <span>Báo cáo</span>
              </button>
              {replies?.length > 0 && (
                <button
                  className="flex items-center gap-1 text-zinc-400 hover:text-white"
                  onClick={() => toggleReplies(String(commentId))}
                  type="button"
                >
                  {openReplies[commentId] ? (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      <span>Ẩn {replies.length} phản hồi</span>
                    </>
                  ) : (
                    <>
                      <ChevronRight className="h-4 w-4" />
                      <span>Xem thêm {replies.length} phản hồi</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {activeId === String(commentId) && (
              <div className="ml-12 mt-3">
                <CommentInput
                  postId={postId}
                  replyTo={commentId}
                  setCommentsList={setCommentsList}
                  setCommentCount={setCommentCount}
                  commentId={commentId}
                  isReply
                  replyName={commentUser?.fullName}
                  commentInputId={`comment-input-${commentId}`}
                />
              </div>
            )}

            {openReplies[commentId] && replies?.length > 0 && (
              <div className="ml-10">
                <Replies
                  commentsList={replies}
                  emojiChoose={emojiChoose}
                  postId={postId}
                  setCommentsList={setCommentsList}
                  setCommentCount={setCommentCount}
                  handleToggleCommentInput={handleToggleCommentInput}
                  activeId={activeId}
                  depth={0}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default CommentList;
