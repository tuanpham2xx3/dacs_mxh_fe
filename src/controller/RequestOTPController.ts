import type { Dispatch, FormEvent, SetStateAction } from "react";
import { requestOTP } from "../services/loginService";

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
    alert(response.data.message);
    setStep(2);
  } catch (error) {
    const apiError = error as AxiosLikeError;
    alert(apiError.response?.data?.message || "Request failed.");
  } finally {
    setLoading(false);
  }
};
