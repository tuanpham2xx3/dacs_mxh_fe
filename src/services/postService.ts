import { isMockMode } from "../mocks/config";
import { mockPosts } from "../mocks/data";
import axiosAPI from "./configAxios";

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

export const getPosts = async (): Promise<any> => {
  if (isMockMode) {
    return {
      data: mockPosts,
    };
  }

  try {
    return await axiosAPI.get("/api/posts");
  } catch (error) {
    console.error("get posts error", error);
    return undefined;
  }
};
