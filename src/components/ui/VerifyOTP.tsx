import React from "react";

type VerifyOTPProps = {
  otp: string;
  handleInputChange: React.ChangeEventHandler<HTMLInputElement>;
  handleVerifyOtp: React.FormEventHandler<HTMLFormElement>;
  loading: boolean;
};

const VerifyOTP = ({
  otp,
  handleInputChange,
  handleVerifyOtp,
  loading,
}: VerifyOTPProps) => (
  <form onSubmit={handleVerifyOtp} className="space-y-4">
    <div>
      <label className="mb-2 block text-sm font-semibold text-zinc-200" htmlFor="otpField">
        Mã OTP
      </label>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        name="otp"
        id="otpField"
        value={otp}
        onChange={handleInputChange}
        placeholder="Nhập mã OTP"
        required
        className="app-input p-3"
        disabled={loading}
      />
    </div>

    <button
      className="app-primary-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
      type="submit"
      disabled={loading}
    >
      {loading ? "Đang xác minh..." : "Xác minh OTP"}
    </button>
  </form>
);

export default VerifyOTP;
