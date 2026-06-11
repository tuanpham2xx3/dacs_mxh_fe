import FingerprintJS from "@fingerprintjs/fingerprintjs";
import React, { FormEvent, useState } from "react";
import { ArrowLeft, MailCheck, RefreshCw, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { requestActivationOTP, verifyOTP } from "../../services/loginService";
import ThemeToggle from "./ThemeToggle";

type ActivateAccountState = {
  email?: string;
  justRegistered?: boolean;
  fromLogin?: boolean;
};

type ApiError = {
  message?: string;
  response?: {
    data?: {
      message?: string | string[];
    };
  };
};

const getApiErrorMessage = (error: unknown, fallback: string): string => {
  const apiError = error as ApiError;
  const message = apiError.response?.data?.message || apiError.message;

  if (Array.isArray(message)) {
    return message.join(" ");
  }

  return message || fallback;
};

const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const ActivateAccountUI = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = (location.state || {}) as ActivateAccountState;

  const [email, setEmail] = useState(() => {
    return routeState.email || sessionStorage.getItem("pendingActivationEmail") || "";
  });
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [notice, setNotice] = useState(() => {
    if (routeState.justRegistered) {
      return "Tài khoản đã được tạo. Mã OTP kích hoạt đã được gửi đến email của bạn.";
    }

    if (routeState.fromLogin) {
      return "Tài khoản chưa được kích hoạt. Nhập mã OTP đã nhận hoặc gửi lại mã mới.";
    }

    return "Nhập email và mã OTP để kích hoạt tài khoản.";
  });
  const [error, setError] = useState("");

  const handleOtpChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim();

    if (!isValidEmail(normalizedEmail)) {
      setError("Vui lòng nhập email hợp lệ.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Mã OTP phải gồm 6 chữ số.");
      return;
    }

    try {
      setLoading(true);
      const fp = await FingerprintJS.load();
      const result = await fp.get();
      const response = await verifyOTP(normalizedEmail, otp, result.visitorId);

      sessionStorage.removeItem("pendingActivationEmail");
      setVerified(true);
      setNotice(response.data.message || "Kích hoạt tài khoản thành công.");
    } catch (verifyError) {
      setError(getApiErrorMessage(verifyError, "Không thể xác minh OTP."));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");

    const normalizedEmail = email.trim();

    if (!isValidEmail(normalizedEmail)) {
      setError("Vui lòng nhập email hợp lệ trước khi gửi lại mã.");
      return;
    }

    try {
      setResending(true);
      const response = await requestActivationOTP(normalizedEmail);

      sessionStorage.setItem("pendingActivationEmail", normalizedEmail);
      setNotice(response.message || "Mã OTP mới đã được gửi đến email của bạn.");
    } catch (resendError) {
      setError(getApiErrorMessage(resendError, "Không thể gửi lại mã OTP."));
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="app-page flex min-h-[100dvh] items-center px-4 py-8">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>

      <div className="mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="max-w-xl">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-violet-300 hover:text-violet-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại đăng nhập
          </Link>

          <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/30 bg-violet-500/10 text-violet-200">
            <MailCheck className="h-7 w-7" />
          </div>

          <h1 className="mt-6 text-3xl font-bold leading-tight text-white sm:text-4xl">
            Kích hoạt tài khoản bằng OTP
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-400">
            BE gửi mã qua Resend template đăng ký. Sau khi xác minh thành công, tài khoản sẽ được mở để đăng nhập.
          </p>
        </section>

        <section className="app-card w-full p-6 sm:p-8">
          {verified ? (
            <div className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/10 text-emerald-200">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-white">Xác minh thành công</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{notice}</p>
              <button
                type="button"
                className="app-primary-button mt-6 w-full px-4 py-3"
                onClick={() => navigate("/login")}
              >
                Đăng nhập
              </button>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-white">Nhập mã kích hoạt</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{notice}</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-zinc-200" htmlFor="activationEmail">
                  Email nhận mã
                </label>
                <input
                  id="activationEmail"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="app-input p-3"
                  placeholder="name@example.com"
                  disabled={loading || resending}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-zinc-200" htmlFor="activationOtp">
                  Mã OTP
                </label>
                <input
                  id="activationOtp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={handleOtpChange}
                  className="app-input p-3 text-center text-xl font-semibold tracking-[0.35em]"
                  placeholder="000000"
                  disabled={loading || resending}
                />
              </div>

              {error && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {error}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <button
                  type="submit"
                  className="app-primary-button px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading || resending}
                >
                  {loading ? "Đang xác minh..." : "Xác minh OTP"}
                </button>

                <button
                  type="button"
                  className="app-secondary-button inline-flex items-center justify-center gap-2 px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading || resending}
                  onClick={handleResend}
                >
                  <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
                  {resending ? "Đang gửi..." : "Gửi lại mã"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};

export default ActivateAccountUI;
