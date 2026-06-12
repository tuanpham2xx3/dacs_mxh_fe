import type { Dispatch, FormEvent, SetStateAction } from "react";
import { changePassword } from "../services/loginService";
import { showAppAlert } from "../utils/appDialog";

type AxiosLikeError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export const HandleChangePassword = async (
  e: FormEvent,
  email: string,
  otp: string,
  newPassword: string,
  confirmPassword: string,
  setLoading: Dispatch<SetStateAction<boolean>>,
  setStep: Dispatch<SetStateAction<number>>
): Promise<void> => {
  e.preventDefault();
  setLoading(true);

  if (newPassword !== confirmPassword) {
    await showAppAlert({
      message: "Passwords do not match.",
      variant: "warning",
    });
    setLoading(false);
    return;
  }

  try {
    const response = await changePassword(email, otp, newPassword);
    await showAppAlert({
      message: response.data.message,
      variant: "success",
    });
    setStep(4);
  } catch (error) {
    const apiError = error as AxiosLikeError;
    await showAppAlert({
      message: apiError.response?.data?.message || "Failed to change password",
      variant: "danger",
    });
  } finally {
    setLoading(false);
  }
};
