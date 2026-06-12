import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../assets/imgs/pqt.svg";
import HandleLoginController, {
  HandleLoginOtpController,
} from "../../controller/HandleLoginController";
import useFormData from "../../hooks/useFormData";
import SuccessMessage from "./SuccessMessage";
import ThemeToggle from "./ThemeToggle";
import VerifyOTP from "./VerifyOTP";

const LoginUI = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const navigate = useNavigate();
  const { formData, handleChange } = useFormData({
    email: "",
    password: "",
    otp: "",
  });

  const togglePasswordVisibility = () => {
    setPasswordVisible((current) => !current);
  };

  return (
    <div className="app-page flex min-h-[100dvh] flex-col items-center justify-center p-4 sm:p-8">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <div className="mx-auto w-full max-w-7xl">
        {step === 1 && (
          <div className="grid w-full items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <img src={Logo} alt="PQT" className="h-28 w-28 object-contain sm:h-40 sm:w-40" />
              <div className="mt-6 max-w-xl">
                <p className="app-premium-text text-2xl font-bold leading-tight sm:text-4xl">
                  Kết nối bạn bè, chia sẻ khoảnh khắc và trò chuyện mỗi ngày.
                </p>
                <p className="mt-4 text-base text-zinc-400 sm:text-lg">
                  Kết nối bạn bè, chia sẻ khoảnh khắc và trò chuyện mỗi ngày.
                </p>
              </div>
            </div>

            <div className="app-card w-full max-w-md space-y-5 p-6 sm:p-8">
              <div>
                <h1 className="text-2xl font-bold text-white">Đăng nhập</h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Vào tài khoản để tiếp tục sử dụng mạng xã hội.
                </p>
              </div>

              <input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                className="app-input p-3"
                placeholder="Địa chỉ email"
              />

              <div className="relative">
                <input
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  type={passwordVisible ? "text" : "password"}
                  className="app-input p-3 pr-11"
                  placeholder="Mật khẩu"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  onClick={togglePasswordVisibility}
                  aria-label={passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {passwordVisible ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>

              <button
                onClick={() =>
                  HandleLoginController(formData, navigate, setStep, setLoading)
                }
                disabled={loading}
                className="app-primary-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Đang đăng nhập..." : "Đăng nhập"}
              </button>

              <div className="text-center">
                <Link
                  to="/forgotten"
                  className="text-sm font-medium text-violet-300 hover:text-violet-200"
                >
                  Quên mật khẩu?
                </Link>
              </div>

              <div className="border-t border-white/10 pt-5">
                <Link to="/signup">
                  <button className="app-secondary-button w-full px-4 py-3" type="button">
                    Tạo tài khoản mới
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="app-card mx-auto mt-8 w-full max-w-md p-6 sm:p-8">
            <VerifyOTP
              otp={formData.otp}
              handleInputChange={handleChange}
              handleVerifyOtp={(e) =>
                HandleLoginOtpController(e, formData, navigate, setStep, setLoading)
              }
              loading={loading}
            />
          </div>
        )}

        {step === 3 && (
          <SuccessMessage
            title="Xác thực hai lớp thành công"
            desc="Danh tính của bạn đã được xác minh. Bạn có thể truy cập tài khoản ngay bây giờ."
            textNav="Vào trang chủ"
            nextPage="/homepage"
            navigate={navigate}
          />
        )}
      </div>
    </div>
  );
};

export default LoginUI;
