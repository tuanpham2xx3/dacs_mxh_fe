import React, { useEffect, useState } from "react";
import socket from "../../../services/socket";
import type { Comment } from "../../../types";
import CommentInput from "./CommentInput";
import CommentList from "./CommentList";
import PostContent from "./PostContent";

const SubPost = ({ postId, user, post, setShowSubPost, setCommentCount }: any) => {
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    socket.emit("getCommentsAll", { postId });

    socket.on("receiveCommentsList", (data) => {
      if (data) {
        setCommentsList(Array.isArray(data) ? data : data.comments);
        setLoading(false);
      }
    });

    return () => {
      socket.off("receiveCommentsList");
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

          {!loading ? (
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
