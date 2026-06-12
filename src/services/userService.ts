import { isMockMode } from "../mocks/config";
import {
  mockFriendCount,
  mockFriendRequests,
  mockFriends,
  mockUser,
} from "../mocks/data";
import axiosAPI from "./configAxios";
import type { Friend, FriendCount, FriendRequest, Id, User } from "../types";
import { clearAuthStorage, getStoredUser, setStoredUser } from "../utils/storage";

export type UpdateProfilePayload = Partial<
  Pick<
    User,
    | "fullName"
    | "nickname"
    | "birthday"
    | "avatar"
    | "background"
    | "residence"
    | "education"
    | "workplace"
    | "website"
    | "bio"
    | "gender"
    | "introVisibility"
    | "friendsVisibility"
    | "photosVisibility"
  >
>;

const getResponseData = <T>(response: unknown, fallback: T): T => {
  if (response && typeof response === "object" && "data" in response) {
    return ((response as { data?: T }).data ?? fallback) as T;
  }

  return (response ?? fallback) as T;
};

export const getUserProfile = async (userId?: Id): Promise<User | null> => {
  if (isMockMode) {
    return mockUser;
  }

  try {
    const currentUser = getStoredUser();
    const profileUserId = userId || currentUser?.idUser;

    if (!profileUserId) return null;

    const response = await axiosAPI.get(`/api/users/${profileUserId}/profile`, {
      params: currentUser?.idUser ? { viewerId: currentUser.idUser } : undefined,
    });
    return getResponseData<User | null>(response, null);
  } catch (error) {
    console.error("Lỗi khi lấy thông tin người dùng:", error);
    return null;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  if (isMockMode) {
    return mockUser;
  }

  try {
    const response = await axiosAPI.get("/v1/auth/me");
    return getResponseData<User | null>(response, null);
  } catch (error) {
    console.error("Lỗi khi lấy phiên người dùng hiện tại:", error);
    return null;
  }
};

export const refreshStoredUser = async (): Promise<User | null> => {
  const currentUser = await getCurrentUser();

  if (!currentUser?.idUser) {
    clearAuthStorage();
    return null;
  }

  setStoredUser({
    ...getStoredUser(),
    ...currentUser,
  });

  return currentUser;
};

export const updateMyProfile = async (
  payload: UpdateProfilePayload
): Promise<User | null> => {
  const cleanedPayload = Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined && value !== null)
  ) as UpdateProfilePayload;

  if (isMockMode) {
    return {
      ...mockUser,
      ...cleanedPayload,
    };
  }

  const response = await axiosAPI.patch("/api/users/me/profile", cleanedPayload);
  return getResponseData<User | null>(response, null);
};

export const uploadProfileMedia = async (file: File): Promise<string | null> => {
  if (isMockMode) {
    return URL.createObjectURL(file);
  }

  const formData = new FormData();
  formData.append("media", file);

  const response = await axiosAPI.post("/api/uploads", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  const data = getResponseData<{ urls?: string[] }>(response, {});
  return data.urls?.[0] || null;
};

export const getOnlineFriends = async (userId?: Id): Promise<Friend[]> => {
  if (isMockMode) {
    return mockFriends;
  }

  try {
    const currentUser = getStoredUser();
    const resolvedUserId = userId || currentUser?.idUser;
    const response = await axiosAPI.get(
      resolvedUserId
        ? `/api/users/${resolvedUserId}/online-friends`
        : "/api/users/online-friends"
    );
    return getResponseData<Friend[]>(response, []);
  } catch (error) {
    console.error("Lỗi khi lấy danh sách bạn bè online:", error);
    return [];
  }
};

export const getFriendRequests = async (): Promise<FriendRequest[]> => {
  if (isMockMode) {
    return mockFriendRequests;
  }

  try {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser) return [];

    const response = await axiosAPI.get(`/api/users/${currentUser.idUser}/friend-requests`);
    const requests = getResponseData<FriendRequest[]>(response, []);

    console.log("=== Danh sách lời mời kết bạn ===");
    requests.forEach((request, index) => {
      console.log(`${index + 1}. Người gửi:`, {
        ID: request.requester_id,
        fullName: request.fullName,
        dateOfBirth: request.dateOfBirth,
        mutualFriends: request.mutualFriends || 0,
        avatar: request.avatar,
      });
    });
    console.log("Tổng số lời mời:", requests.length);
    console.log("================================");

    return requests;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách lời mời kết bạn:", error);
    return [];
  }
};

export const respondToFriendRequest = async (
  requester_id: Id,
  accept: boolean
): Promise<unknown> => {
  if (isMockMode) {
    return {
      success: true,
      requester_id,
      accept,
    };
  }

  try {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser) {
      throw new Error("User is not logged in");
    }

    console.log("Sending response with data:", {
      requester_id,
      accept,
    });

    const response = await axiosAPI.post(
      `/api/users/${currentUser.idUser}/respond-friend-request`,
      {
        requester_id,
        accept,
      }
    );
    return getResponseData<unknown>(response, response);
  } catch (error) {
    console.error("Lỗi khi phản hồi lời mời kết bạn:", error);
    throw error;
  }
};

export const getSuggestedFriends = async (limit = 10): Promise<Friend[]> => {
  if (isMockMode) {
    return mockFriends.slice(0, limit);
  }

  try {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser) {
      throw new Error("User is not logged in");
    }

    const response = await axiosAPI.get(
      `/api/users/${currentUser.idUser}/suggested-friends?limit=${limit}`
    );

    return getResponseData<Friend[]>(response, []);
  } catch (error) {
    console.error("Lỗi khi lấy gợi ý kết bạn:", error);
    return [];
  }
};

export const sendFriendRequest = async (
  userId: Id,
  requesterId: Id
): Promise<unknown> => {
  if (isMockMode) {
    return {
      success: true,
      userId,
      requesterId,
    };
  }

  try {
    const response = await axiosAPI.post(`/api/users/${userId}/send-friend-request`, {
      requesterId,
    });
    return getResponseData<unknown>(response, response);
  } catch (error) {
    console.error("Lỗi khi gửi lời mời kết bạn:", error);
    throw error;
  }
};

export const getFriendCount = async (): Promise<any> => {
  if (isMockMode) {
    return mockFriendCount;
  }

  try {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser) return 0;

    const response = await axiosAPI.get(`/api/users/${currentUser.idUser}/friends/count`);
    return getResponseData<FriendCount>(response, { count: 0 });
  } catch (error) {
    console.error("Lỗi khi lấy số lượng bạn bè:", error);
    return 0;
  }
};

export const searchUsersByName = async (fullName: string): Promise<Friend[]> => {
  if (isMockMode) {
    const keyword = fullName.trim().toLowerCase();
    if (!keyword) return mockFriends;

    return mockFriends.filter((friend) =>
      (friend.fullName || friend.name || "").toLowerCase().includes(keyword)
    );
  }

  try {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser) return [];

    const response = await axiosAPI.get("/api/users/search-by-name", {
      params: {
        fullName,
        currentUserId: currentUser.idUser,
      },
    });

    const results = getResponseData<Friend[]>(response, []);
    console.log("Kết quả tìm kiếm theo tên:", results);
    return results;
  } catch (error) {
    console.error("Lỗi khi tìm kiếm người dùng:", error);
    throw error;
  }
};

export const getFriendsList = async (idUser: Id): Promise<Friend[]> => {
  if (isMockMode) {
    return mockFriends.filter((friend) => friend.idUser !== idUser);
  }

  try {
    const response = await axiosAPI.get(`/api/users/${idUser}/friends`);
    return getResponseData<Friend[]>(response, []);
  } catch (error) {
    console.error("Lỗi khi lấy danh sách bạn bè:", error);
    return [];
  }
};
