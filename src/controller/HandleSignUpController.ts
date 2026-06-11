import type { Dispatch, SetStateAction } from "react";
import type { NavigateFunction } from "react-router-dom";
import { requestActivationOTP, signUp } from "../services/loginService";
import type { SignUpFormData, SignUpPayload } from "../types";

export type SignUpFeedback = {
  type: "error" | "success";
  message: string;
};

type ApiLikeError = {
  message?: string;
  response?: { data?: { message?: string | string[] } };
};

const HandleSignUpController = async (
  formData: SignUpFormData,
  navigate: NavigateFunction,
  setLoading: Dispatch<SetStateAction<boolean>>,
  setFeedback: Dispatch<SetStateAction<SignUpFeedback | null>>
): Promise<void> => {
  const { email, day, month, year, gender, firstname, lastname, password } = formData;

  const fullName = `${firstname} ${lastname}`.trim();

  const showError = (message: string) => {
    setFeedback({ type: "error", message });
  };

  const goToActivation = () => {
    sessionStorage.setItem("pendingActivationEmail", email);
    navigate("/activate-account", {
      state: { email, justRegistered: true },
    });
  };

  const resolveErrorMessage = (error: unknown): string => {
    const apiError = error as ApiLikeError;
    const apiMessage = apiError.response?.data?.message || apiError.message;

    if (Array.isArray(apiMessage)) {
      return apiMessage.join(" ");
    }

    return apiMessage || "Không thể tạo tài khoản.";
  };

  if (!fullName) {
    showError("Vui lòng nhập họ tên.");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    showError("Vui lòng nhập email hợp lệ.");
    return;
  }

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  if (!password || !passwordRegex.test(password)) {
    showError(
      "Mật khẩu cần tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt."
    );
    return;
  }

  if (gender !== "Male" && gender !== "Female") {
    showError("Vui lòng chọn giới tính hợp lệ.");
    return;
  }

  if (!day || !month || !year) {
    showError("Vui lòng chọn ngày sinh.");
    return;
  }

  const data: SignUpPayload = {
    email,
    password,
    day,
    month,
    year,
    fullName,
    gender,
  };

  try {
    setLoading(true);
    setFeedback(null);

    const res = await signUp(data);

    if (res.success === true) {
      goToActivation();
    } else {
      console.error("Sign up failed:", res.status);
      showError("Không thể tạo tài khoản. Vui lòng thử lại.");
    }
  } catch (error) {
    console.error("Sign up error:", error);
    const errorMessage = resolveErrorMessage(error);

    if (/already exists/i.test(errorMessage)) {
      try {
        await requestActivationOTP(email);
        goToActivation();
        return;
      } catch (resendError) {
        showError(resolveErrorMessage(resendError));
        return;
      }
    }

    showError(errorMessage);
  } finally {
    setLoading(false);
  }
};

export default HandleSignUpController;
