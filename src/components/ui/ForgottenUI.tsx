import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HandleChangePassword } from "../../controller/ChangePasswordController";
import { HandleRequestOtp } from "../../controller/RequestOTPController";
import { HandleVerifyOtp } from "../../controller/VerifyOTPController";
import ChangePassword from "./ChangePassword";
import RequestOtp from "./RequestOTP";
import SuccessMessage from "./SuccessMessage";
import ThemeToggle from "./ThemeToggle";
import VerifyOtp from "./VerifyOTP";

const Forgotten = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (name === "email") setEmail(value);
    else if (name === "otp") setOtp(value);
    else if (name === "newPassword") setNewPassword(value);
    else if (name === "confirmPassword") setConfirmPassword(value);
  };

  return (
    <div className="app-page flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <div className="app-card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Khôi phục mật khẩu</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Nhập email, xác minh OTP và đặt lại mật khẩu mới.
          </p>
        </div>

        {step === 1 && (
          <RequestOtp
            email={email}
            handleInputChange={handleInputChange}
            handleRequestOtp={(e) => HandleRequestOtp(e, email, setLoading, setStep)}
            loading={loading}
          />
        )}
        {step === 2 && (
          <VerifyOtp
            otp={otp}
            handleInputChange={handleInputChange}
            handleVerifyOtp={(e) => HandleVerifyOtp(e, email, otp, setLoading, setStep)}
            loading={loading}
          />
        )}
        {step === 3 && (
          <ChangePassword
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            handleInputChange={handleInputChange}
            handleChangePassword={(e) =>
              HandleChangePassword(
                e,
                email,
                otp,
                newPassword,
                confirmPassword,
                setLoading,
                setStep
              )
            }
            loading={loading}
          />
        )}
        {step === 4 && (
          <SuccessMessage
            title="Đổi mật khẩu thành công"
            desc="Bạn có thể đăng nhập lại bằng mật khẩu mới."
            textNav="Quay lại đăng nhập"
            nextPage="/login"
            navigate={navigate}
          />
        )}
      </div>
    </div>
  );
};

export default Forgotten;
