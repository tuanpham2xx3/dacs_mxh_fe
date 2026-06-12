import FingerprintJS from "@fingerprintjs/fingerprintjs";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import type { NavigateFunction } from "react-router-dom";
import { isMockMode } from "../mocks/config";
import { mockUser } from "../mocks/data";
import { login, verifyOTP } from "../services/loginService";
import type { LoginFormData, LoginResponseData } from "../types";
import { showAppAlert } from "../utils/appDialog";
import { setStoredToken, setStoredUser } from "../utils/storage";

type ApiLikeError = {
  message?: string | string[];
  response?: {
    data?: {
      message?: string | string[];
    };
  };
};

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPassword = (password: string): boolean => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  return passwordRegex.test(password);
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  const apiError = error as ApiLikeError;
  const message = apiError.response?.data?.message || apiError.message;

  if (Array.isArray(message)) {
    return message.join(" ");
  }

  return message || fallback;
};

const getVisitorId = async (): Promise<string> => {
  const fp = await FingerprintJS.load();
  const result = await fp.get();
  return result.visitorId;
};

const storeAuthenticatedSession = (data: LoginResponseData): boolean => {
  if (!data.user || !data.accessToken) {
    return false;
  }

  setStoredUser(data.user);
  setStoredToken(data.accessToken);
  return true;
};

const goToActivation = (email: string, navigate: NavigateFunction) => {
  sessionStorage.setItem("pendingActivationEmail", email);
  navigate("/activate-account", {
    state: { email, fromLogin: true },
  });
};

const HandleLoginController = async (
  formData: LoginFormData,
  navigate: NavigateFunction,
  setStep: Dispatch<SetStateAction<number>>,
  setLoading: Dispatch<SetStateAction<boolean>>
): Promise<void> => {
  const { email, password } = formData;

  if (isMockMode) {
    setLoading(true);
    setStoredUser({
      ...mockUser,
      email: email || mockUser.email,
    });
    setStoredToken("mock-access-token");
    navigate("/homepage");
    setLoading(false);
    return;
  }

  if (!isValidEmail(email)) {
    await showAppAlert({
      message: "Vui lòng nhập email hợp lệ.",
      variant: "warning",
    });
    return;
  }

  if (!isValidPassword(password)) {
    await showAppAlert({
      message:
        "Mật khẩu cần tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.",
      variant: "warning",
    });
    return;
  }

  try {
    setLoading(true);

    const visitorId = await getVisitorId();
    const response = await login(email, password, visitorId);
    const data = response.data;

    if (data.requires2FA) {
      setStep(2);
      return;
    }

    if (data.active) {
      goToActivation(email, navigate);
      return;
    }

    if (!storeAuthenticatedSession(data)) {
      await showAppAlert({
        message: "Phản hồi đăng nhập thiếu thông tin phiên. Vui lòng thử lại.",
        variant: "danger",
      });
      return;
    }

    navigate("/homepage");
  } catch (error) {
    console.error("Login failed:", error);
    await showAppAlert({
      message: getErrorMessage(
        error,
        "Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu."
      ),
      variant: "danger",
    });
  } finally {
    setLoading(false);
  }
};

export const HandleLoginOtpController = async (
  e: FormEvent,
  formData: LoginFormData,
  navigate: NavigateFunction,
  setStep: Dispatch<SetStateAction<number>>,
  setLoading: Dispatch<SetStateAction<boolean>>
): Promise<void> => {
  e.preventDefault();

  const { email, password, otp = "" } = formData;

  if (!/^\d{6}$/.test(otp)) {
    await showAppAlert({
      message: "Mã OTP phải gồm 6 chữ số.",
      variant: "warning",
    });
    return;
  }

  try {
    setLoading(true);

    const visitorId = await getVisitorId();
    await verifyOTP(email, otp, visitorId);
    const response = await login(email, password, visitorId);
    const data = response.data;

    if (data.active) {
      goToActivation(email, navigate);
      return;
    }

    if (data.requires2FA || !storeAuthenticatedSession(data)) {
      await showAppAlert({
        message: "Không thể hoàn tất đăng nhập sau xác minh OTP. Vui lòng thử lại.",
        variant: "danger",
      });
      return;
    }

    setStep(3);
  } catch (error) {
    console.error("Login OTP verification failed:", error);
    await showAppAlert({
      message: getErrorMessage(error, "Xác minh OTP thất bại."),
      variant: "danger",
    });
  } finally {
    setLoading(false);
  }
};

export default HandleLoginController;
