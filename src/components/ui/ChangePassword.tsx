import React from "react";

type ChangePasswordProps = {
  newPassword: string;
  confirmPassword: string;
  handleInputChange: React.ChangeEventHandler<HTMLInputElement>;
  handleChangePassword: React.FormEventHandler<HTMLFormElement>;
  loading: boolean;
};

const ChangePassword = ({
  newPassword,
  confirmPassword,
  handleInputChange,
  handleChangePassword,
  loading,
}: ChangePasswordProps) => (
  <form onSubmit={handleChangePassword} className="space-y-4">
    <div>
      <label className="mb-2 block text-sm font-semibold text-zinc-200" htmlFor="newPassword">
        Mật khẩu mới
      </label>
      <input
        type="password"
        name="newPassword"
        id="newPassword"
        value={newPassword}
        onChange={handleInputChange}
        placeholder="Nhập mật khẩu mới"
        required
        className="app-input p-3"
        disabled={loading}
      />
    </div>

    <div>
      <label className="mb-2 block text-sm font-semibold text-zinc-200" htmlFor="confirmPassword">
        Xác nhận mật khẩu
      </label>
      <input
        type="password"
        name="confirmPassword"
        id="confirmPassword"
        value={confirmPassword}
        onChange={handleInputChange}
        placeholder="Nhập lại mật khẩu mới"
        required
        className="app-input p-3"
        disabled={loading}
      />
    </div>

    <button
      type="submit"
      disabled={loading}
      className="app-primary-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Đang đổi mật khẩu..." : "Đổi mật khẩu"}
    </button>
  </form>
);

export default ChangePassword;
