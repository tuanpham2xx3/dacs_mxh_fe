import React from "react";

type RequestOTPProps = {
  email: string;
  handleInputChange: React.ChangeEventHandler<HTMLInputElement>;
  handleRequestOtp: React.FormEventHandler<HTMLFormElement>;
  loading: boolean;
};

const RequestOTP = ({
  email,
  handleInputChange,
  handleRequestOtp,
  loading,
}: RequestOTPProps) => (
  <form onSubmit={handleRequestOtp} className="space-y-4">
    <div>
      <label className="mb-2 block text-sm font-semibold text-zinc-200" htmlFor="emailField">
        Email nhận mã OTP
      </label>
      <input
        type="email"
        name="email"
        id="emailField"
        value={email}
        onChange={handleInputChange}
        placeholder="Nhập địa chỉ email"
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
      {loading ? "Đang gửi OTP..." : "Gửi mã OTP"}
    </button>
  </form>
);

export default RequestOTP;
