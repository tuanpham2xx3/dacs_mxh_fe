import FingerprintJS from "@fingerprintjs/fingerprintjs";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import { verifyOTP } from "../services/loginService";
import { showAppAlert } from "../utils/appDialog";

type AxiosLikeError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export const HandleVerifyOtp = async (
  e: FormEvent,
  email: string,
  otp: string,
  setLoading: Dispatch<SetStateAction<boolean>>,
  setStep: Dispatch<SetStateAction<number>>
): Promise<void> => {
  e.preventDefault();
  setLoading(true);
  console.log("Starting OTP verification with:", { email, otp });

  try {
    const fp = await FingerprintJS.load();
    const result = await fp.get();
    const visitorId = result.visitorId;
    console.log("Generated visitorId:", visitorId);

    console.log("Calling verifyOTP with:", { email, otp, visitorId });
    const response = await verifyOTP(email, otp, visitorId);
    console.log("Server response:", response);

    await showAppAlert({
      message: response.data.message,
      variant: "success",
    });
    if (response.status === 200) {
      setStep(3);
    }
  } catch (error) {
    const apiError = error as AxiosLikeError;

    console.log("Error details:", error);
    console.log("Response data:", apiError.response?.data);
    console.log("Full error object:", JSON.stringify(error, null, 2));
    await showAppAlert({
      message: apiError.response?.data?.message || "Verification failed.",
      variant: "danger",
    });
  } finally {
    setLoading(false);
  }
};
