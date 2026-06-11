import axios from "axios";
import type { AxiosResponse } from "axios";
import { isMockMode } from "../mocks/config";
import { mockFriends, mockUser } from "../mocks/data";
import type {
  ApiResponse,
  ConversationPartner,
  DeviceInfo,
  Id,
  LoginResponseData,
  SignUpPayload,
} from "../types";
import { API_BASE_URL } from "./apiConfig";
import axiosAPI from "./configAxios";

const mockAxiosResponse = <T>(data: T, status = 200): AxiosResponse<T> =>
  ({
    data,
    status,
    statusText: "OK",
    headers: {},
    config: {},
  } as AxiosResponse<T>);

export const requestOTP = async (
  email: string
): Promise<AxiosResponse<{ message?: string }>> => {
  if (isMockMode) {
    return mockAxiosResponse({ message: `Mock OTP sent to ${email}` });
  }

  return axios.post(`${API_BASE_URL}/forgotten`, { email });
};

export const requestActivationOTP = async (
  email: string
): Promise<ApiResponse<unknown>> => {
  if (isMockMode) {
    return {
      success: true,
      message: `Mock activation OTP sent to ${email}`,
      data: null,
    };
  }

  const response = await axiosAPI.post("/v1/auth/resend-activation-otp", { email });
  return response as ApiResponse<unknown>;
};

export const getInfoUser = async (idUser: Id): Promise<AxiosResponse<unknown>> => {
  if (isMockMode) {
    return mockAxiosResponse({
      ...mockUser,
      idUser,
    });
  }

  return axios.post(`${API_BASE_URL}/api/info-user`, { idUser });
};

export const verifyOTP = async (
  email: string,
  otp: string,
  infoDevice: string | DeviceInfo
): Promise<AxiosResponse<{ message?: string }>> => {
  if (isMockMode) {
    return mockAxiosResponse({
      message: "Mock OTP verified",
    });
  }

  try {
    console.log("Sending verify OTP request with:", { email, otp, infoDevice });
    const response = await axios.post(`${API_BASE_URL}/verify-otp`, {
      email,
      otp,
      infoDevice:
        typeof infoDevice === "string" ? infoDevice : JSON.stringify(infoDevice),
    });
    console.log("Verify OTP response:", response);
    return response;
  } catch (error) {
    console.log("Verify OTP error:", error);
    if (axios.isAxiosError(error) && error.response) {
      console.log("Error response:", error.response.data);
      console.log("Error status:", error.response.status);
    }
    throw error;
  }
};

export const changePassword = async (
  email: string,
  otp: string,
  newPassword: string
): Promise<AxiosResponse<{ message?: string }>> => {
  if (isMockMode) {
    return mockAxiosResponse({
      message: "Mock password changed",
    });
  }

  return axios.post(`${API_BASE_URL}/change-password`, {
    email,
    newPassword,
  });
};

export const signUp = async (
  formData: SignUpPayload
): Promise<ApiResponse<unknown>> => {
  if (isMockMode) {
    return {
      success: true,
      message: "Mock sign up successful",
      data: formData,
    };
  }

  try {
    const response = await axiosAPI.post("/v1/auth/register", formData);
    return response as ApiResponse<unknown>;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw new Error("Sign up failed.");
  }
};

export const checkMail = async (formData: unknown): Promise<unknown> => {
  if (isMockMode) {
    return {
      success: true,
      data: formData,
    };
  }

  try {
    return axiosAPI.post("/v1/auth/register", formData);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw new Error("Sign up failed.");
  }
};

export const login = async (
  email: string,
  password: string,
  visitorId: string
): Promise<ApiResponse<LoginResponseData>> => {
  if (isMockMode) {
    return {
      success: true,
      data: {
        accessToken: "mock-access-token",
        user: {
          ...mockUser,
          email,
        },
        requires2FA: false,
        active: false,
      },
    };
  }

  try {
    const response = await axiosAPI.post("/v1/auth/login", {
      email,
      password,
      ip: visitorId,
    });
    return response as ApiResponse<LoginResponseData>;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw new Error("Login failed.");
  }
};

export const getConversationPartner = async (
  currentUserId: Id
): Promise<AxiosResponse<ConversationPartner[]>> => {
  if (isMockMode) {
    return mockAxiosResponse(
      mockFriends
        .filter((friend) => friend.idUser !== currentUserId)
        .map((friend) => ({
          id: friend.id || friend.idUser || "",
          user: friend.fullName || friend.name,
          name: friend.fullName || friend.name,
          avatar: friend.avatar,
          lastMessage: "Mock conversation",
          time: "now",
          unread: 0,
        }))
    );
  }

  console.log("currentUserId:", currentUserId);
  try {
    return axios.get(`${API_BASE_URL}/api/conversations/partner/${currentUserId}`);
  } catch (error) {
    console.error("Error fetching conversation partner:", error);
    throw error;
  }
};
