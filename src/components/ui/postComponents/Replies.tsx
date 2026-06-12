import React, { useState } from "react";
import { ChevronDown, ChevronRight, Flag, MessageCircle, ThumbsUp } from "lucide-react";
import defaultAvatar from "../../../assets/imgs/avatardf.png";
import type { MediaInput } from "../../../utils/media";
import { getImageSource, getMediaSource, isVideoMedia } from "../../../utils/media";
import CommentInput from "./CommentInput";

const getReplyUser = (user: any) => (Array.isArray(user) ? user[0] : user);

const renderReplyMedia = (mediaList: MediaInput[] = []) =>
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
        alt="Tệp đính kèm phản hồi"
      />
    );
  });

const Replies = ({
  commentsList,
  emojiChoose,
  postId,
  setCommentsList,
  setCommentCount,
  handleToggleCommentInput,
  activeId,
  depth = 0,
}: any) => {
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});

  const toggleReplies = (replyId: string) => {
    setOpenReplies((prev) => ({
      ...prev,
      [replyId]: !prev[replyId],
    }));
  };

  return (
    <div className={`${depth < 5 ? "ml-4" : "-ml-3"} mt-3 space-y-3`}>
      {commentsList.map((reply) => {
        const replyUser = getReplyUser(reply.user);
        const mediaList = (reply.fileUrls || reply.listFileUrl || []) as MediaInput[];

        return (
          <div key={reply.replyId} className="reply-thread border-l border-white/10 pl-3">
            <div className="mb-2 flex items-start gap-3">
              <div className="h-8 w-8 overflow-hidden rounded-full bg-zinc-800">
                <img
                  src={getImageSource(replyUser?.avatar, defaultAvatar)}
                  alt={replyUser?.fullName || "Người dùng"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1 rounded-2xl border border-white/10 bg-zinc-900/80 p-3">
                <p className="text-sm font-semibold text-white">
                  {replyUser?.fullName || "Người dùng"}
                </p>
                <p className="text-sm text-zinc-200">{reply.text}</p>
                {renderReplyMedia(mediaList)}
              </div>
            </div>

            <div className="ml-11 flex flex-wrap gap-4 text-sm">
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
                onClick={() => handleToggleCommentInput(reply.replyId)}
                type="button"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Trả lời</span>
              </button>
              <button className="flex items-center gap-1 text-zinc-400 hover:text-white" type="button">
                <Flag className="h-4 w-4" />
                <span>Báo cáo</span>
              </button>

              {reply.replies?.length > 0 && (
                <button
                  className="flex items-center gap-1 text-zinc-400 hover:text-white"
                  onClick={() => toggleReplies(reply.replyId)}
                  type="button"
                >
                  {openReplies[reply.replyId] ? (
                    <>
                      <ChevronDown className="h-4 w-4" />
                      <span>Ẩn bớt</span>
                    </>
                  ) : (
                    <>
                      <ChevronRight className="h-4 w-4" />
                      <span>Xem thêm {reply.replies.length} phản hồi</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {activeId === reply.replyId && (
              <div className="ml-11 mt-3">
                <CommentInput
                  postId={postId}
                  setCommentsList={setCommentsList}
                  setCommentCount={setCommentCount}
                  commentId={reply.replyId}
                  replyId={reply.replyId}
                  replyName={replyUser?.fullName}
                  commentInputId={`comment-input-reply-${reply.replyId}`}
                />
              </div>
            )}

            {openReplies[reply.replyId] && reply.replies?.length > 0 && (
              <Replies
                commentsList={reply.replies}
                emojiChoose={emojiChoose}
                postId={postId}
                setCommentsList={setCommentsList}
                setCommentCount={setCommentCount}
                handleToggleCommentInput={handleToggleCommentInput}
                activeId={activeId}
                depth={depth + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Replies;
