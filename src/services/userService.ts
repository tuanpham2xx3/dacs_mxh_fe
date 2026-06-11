import { isMockMode } from "../mocks/config";
import {
  mockFriendCount,
  mockFriendRequests,
  mockFriends,
  mockUser,
} from "../mocks/data";
import axiosAPI from "./configAxios";
import type { Friend, FriendCount, FriendRequest, Id, User } from "../types";
import { getStoredUser } from "../utils/storage";

const getResponseData = <T>(response: unknown, fallback: T): T => {
  if (response && typeof response === "object" && "data" in response) {
    return ((response as { data?: T }).data ?? fallback) as T;
  }

  return (response ?? fallback) as T;
};

export const getUserProfile = async (): Promise<User | null> => {
  if (isMockMode) {
    return mockUser;
  }

  try {
    const response = await axiosAPI.get("/api/users/profile");
    return getResponseData<User | null>(response, null);
  } catch (error) {
    console.error("Lỗi khi lấy thông tin người dùng:", error);
    return null;
  }
};

export const getOnlineFriends = async (): Promise<Friend[]> => {
  if (isMockMode) {
    return mockFriends;
  }

  try {
    const response = await axiosAPI.get("/api/users/online-friends");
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
