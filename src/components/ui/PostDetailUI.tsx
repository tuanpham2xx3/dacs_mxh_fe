import React, { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getPostDetail } from "../../services/postService";
import type { PostFeedItem } from "../../types";
import { getStoredUser } from "../../utils/storage";
import HeaderUI from "./HeaderUI";
import { PostSkeleton } from "./loading";
import SocialPost from "./SocialPost";

const PostDetailUI = () => {
  const navigate = useNavigate();
  const { postId } = useParams();
  const [postData, setPostData] = useState<PostFeedItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadPost = async () => {
      if (!postId) {
        setError("Không tìm thấy bài viết.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const result = await getPostDetail(postId);

        if (!isMounted) return;

        if (!result?.post) {
          setError("Không tìm thấy bài viết.");
          setPostData(null);
          return;
        }

        setPostData(result);
      } catch (loadError) {
        console.error("Post detail load error:", loadError);
        if (isMounted) {
          setError("Không thể tải bài viết.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadPost();

    return () => {
      isMounted = false;
    };
  }, [postId]);

  const author =
    postData?.post && postData.infoUserList[String(postData.post.idUser)]
      ? postData.infoUserList[String(postData.post.idUser)]
      : getStoredUser();

  return (
    <div className="app-page min-h-[100dvh]">
      <HeaderUI showShortcuts />
      <main className="mx-auto max-w-4xl px-4 pb-8 pt-20">
        <button
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
              return;
            }

            navigate("/homepage");
          }}
          type="button"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại
        </button>

        {isLoading ? (
          <PostSkeleton />
        ) : error ? (
          <div className="app-card p-6 text-rose-300">{error}</div>
        ) : postData?.post ? (
          <SocialPost
            postId={postData.post.postId || postId}
            groupedLikes={postData.groupedLikes}
            commentCountDefault={postData.commentCount}
            post={postData.post}
            user={author}
            currentUser={getStoredUser()}
          />
        ) : (
          <div className="app-card p-6 text-zinc-400">Không tìm thấy bài viết.</div>
        )}
      </main>
    </div>
  );
};

export default PostDetailUI;
