import type { Dispatch, FormEvent, SetStateAction } from "react";
import { requestOTP } from "../services/loginService";
import { showAppAlert } from "../utils/appDialog";

type AxiosLikeError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export const HandleRequestOtp = async (
  e: FormEvent,
  email: string,
  setLoading: Dispatch<SetStateAction<boolean>>,
  setStep: Dispatch<SetStateAction<number>>
): Promise<void> => {
  e.preventDefault();
  setLoading(true);

  try {
    const response = await requestOTP(email);
    await showAppAlert({
      message: response.data.message,
      variant: "success",
    });
    setStep(2);
  } catch (error) {
    const apiError = error as AxiosLikeError;
    await showAppAlert({
      message: apiError.response?.data?.message || "Request failed.",
      variant: "danger",
    });
  } finally {
    setLoading(false);
  }
};
