import React, { useEffect, useState } from "react";
import socket from "../../../services/socket";
import type { Comment } from "../../../types";
import CommentInput from "./CommentInput";
import CommentList from "./CommentList";
import PostContent from "./PostContent";

const SubPost = ({ postId, user, post, setShowSubPost, setCommentCount }: any) => {
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);

  useEffect(() => {
    let timeoutId: number | undefined;

    const handleReceiveCommentsList = (data: any) => {
      const incomingPostId = data?.postId;

      if (incomingPostId && String(incomingPostId) !== String(postId)) {
        return;
      }

      const comments = Array.isArray(data) ? data : data?.comments;
      setCommentsList(Array.isArray(comments) ? comments : []);
      setLoading(false);
      setLoadingError(null);

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };

    const handleCommentsError = (data: any) => {
      const incomingPostId = data?.postId;

      if (incomingPostId && String(incomingPostId) !== String(postId)) {
        return;
      }

      setLoading(false);
      setLoadingError(data?.message || "Không thể tải bình luận.");

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };

    socket.on("receiveCommentsList", handleReceiveCommentsList);
    socket.on("commentsError", handleCommentsError);
    socket.emit("getCommentsAll", { postId });

    timeoutId = window.setTimeout(() => {
      setLoading(false);
      setLoadingError("Không thể tải bình luận.");
    }, 12000);

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }

      socket.off("receiveCommentsList", handleReceiveCommentsList);
      socket.off("commentsError", handleCommentsError);
    };
  }, [postId]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div className="app-card max-h-[86vh] w-full max-w-3xl overflow-auto">
        <PostContent
          post={post}
          user={user}
          isComment
          onClose={() => setShowSubPost(false)}
        />

        <div className="border-t border-white/10 p-4">
          <p className="pb-3 text-lg font-bold text-white">Bình luận</p>

          {loadingError ? (
            <p className="text-sm text-rose-300">{loadingError}</p>
          ) : !loading ? (
            <div className="space-y-4">
              <CommentList
                commentsList={commentsList}
                postId={postId}
                setCommentsList={setCommentsList}
                setCommentCount={setCommentCount}
              />
              <CommentInput
                postId={postId}
                setCommentsList={setCommentsList}
                setCommentCount={setCommentCount}
              />
            </div>
          ) : (
            <p className="text-zinc-400">Đang tải bình luận...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubPost;
