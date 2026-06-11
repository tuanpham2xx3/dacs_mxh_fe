import type { Dispatch, FormEvent, SetStateAction } from "react";
import { changePassword } from "../services/loginService";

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
    alert("Passwords do not match.");
    setLoading(false);
    return;
  }

  try {
    const response = await changePassword(email, otp, newPassword);
    alert(response.data.message);
    setStep(4);
  } catch (error) {
    const apiError = error as AxiosLikeError;
    alert(apiError.response?.data?.message || "Failed to change password");
  } finally {
    setLoading(false);
  }
};
