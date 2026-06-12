import { isMockMode } from "../mocks/config";
import { mockPosts } from "../mocks/data";
import type {
  Id,
  PostFeedItem,
  PostFeedMap,
  ProfileMediaItem,
  ProfileStats,
} from "../types";
import { getStoredUser } from "../utils/storage";
import axiosAPI from "./configAxios";

const getResponseData = <T>(response: unknown, fallback: T): T => {
  if (response && typeof response === "object" && "data" in response) {
    return ((response as { data?: T }).data ?? fallback) as T;
  }

  return (response ?? fallback) as T;
};

export const createPost = async (postData: FormData): Promise<any> => {
  if (isMockMode) {
    return {
      success: true,
      data: postData,
    };
  }

  try {
    const response = await axiosAPI.post("/api/posts", postData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response;
  } catch (error) {
    console.error("Lỗi khi tạo bài viết:", error);
    throw error;
  }
};

export const getPosts = async (viewerId?: Id): Promise<any> => {
  if (isMockMode) {
    return {
      data: mockPosts,
    };
  }

  try {
    const currentUser = getStoredUser();
    return await axiosAPI.get("/api/posts", {
      params: {
        viewerId: viewerId || currentUser?.idUser,
      },
    });
  } catch (error) {
    console.error("get posts error", error);
    return undefined;
  }
};

export const getUserPosts = async (userId: Id): Promise<PostFeedMap> => {
  if (isMockMode) {
    return mockPosts;
  }

  const currentUser = getStoredUser();
  const response = await axiosAPI.get(`/api/users/${userId}/posts`, {
    params: currentUser?.idUser ? { viewerId: currentUser.idUser } : undefined,
  });
  return getResponseData<PostFeedMap>(response, {});
};

export const getUserSharedPosts = async (userId: Id): Promise<PostFeedMap> => {
  if (isMockMode) {
    return {};
  }

  const currentUser = getStoredUser();
  const response = await axiosAPI.get(`/api/users/${userId}/shared-posts`, {
    params: currentUser?.idUser ? { viewerId: currentUser.idUser } : undefined,
  });
  return getResponseData<PostFeedMap>(response, {});
};

export const getUserPhotos = async (
  userId: Id
): Promise<ProfileMediaItem[]> => {
  if (isMockMode) {
    return [];
  }

  const currentUser = getStoredUser();
  const response = await axiosAPI.get(`/api/users/${userId}/photos`, {
    params: currentUser?.idUser ? { viewerId: currentUser.idUser } : undefined,
  });
  return getResponseData<ProfileMediaItem[]>(response, []);
};

export const getPostDetail = async (postId: Id): Promise<PostFeedItem | null> => {
  if (isMockMode) {
    const post = mockPosts[String(postId)];
    return post
      ? {
          ...post,
          post: {
            ...post.post,
            postId,
          },
        }
      : null;
  }

  const currentUser = getStoredUser();
  const response = await axiosAPI.get(`/api/posts/${postId}`, {
    params: currentUser?.idUser ? { viewerId: currentUser.idUser } : undefined,
  });

  const data = getResponseData<PostFeedItem | null>(response, null);
  return data;
};

export const getUserProfileStats = async (
  userId: Id
): Promise<ProfileStats> => {
  if (isMockMode) {
    return {
      photoCount: 0,
      likeCount: 0,
    };
  }

  const currentUser = getStoredUser();
  const response = await axiosAPI.get(`/api/users/${userId}/profile-stats`, {
    params: currentUser?.idUser ? { viewerId: currentUser.idUser } : undefined,
  });

  return getResponseData<ProfileStats>(response, {
    photoCount: 0,
    likeCount: 0,
  });
};

export const updatePost = async (
  postId: Id,
  payload: {
    idUser: Id;
    text?: string;
    visibility?: "public" | "friends" | "private";
  }
): Promise<void> => {
  if (isMockMode) return;

  await axiosAPI.patch(`/api/posts/${postId}`, payload);
};

export const deletePost = async (postId: Id, idUser: Id): Promise<void> => {
  if (isMockMode) return;

  await axiosAPI.delete(`/api/posts/${postId}`, {
    params: { idUser },
  });
};

export const updateShare = async (
  shareId: Id,
  payload: {
    idUser: Id;
    shareText?: string;
    visibility?: "public" | "friends" | "private";
  }
): Promise<void> => {
  if (isMockMode) return;

  await axiosAPI.patch(`/api/shares/${shareId}`, payload);
};

export const revokeShare = async (shareId: Id, idUser: Id): Promise<void> => {
  if (isMockMode) return;

  await axiosAPI.delete(`/api/shares/${shareId}`, {
    params: { idUser },
  });
};
