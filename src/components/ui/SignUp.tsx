import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import type { SignUpFeedback } from "../../controller/HandleSignUpController";
import useFormData from "../../hooks/useFormData";
import handleDataDate from "../../utils/loadDateSignUp";
import checkValidData from "../../utils/validDataForm";
import ThemeToggle from "./ThemeToggle";

type FieldProps = {
  type: string;
  name: string;
  placeholder: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
};

type SelectFieldProps = {
  name: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  options: React.ReactNode;
};

const InputField = ({
  type,
  name,
  placeholder,
  value,
  onChange,
  onBlur,
}: FieldProps) => (
  <input
    className="app-input mb-4 p-3"
    type={type}
    name={name}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    onBlur={onBlur}
  />
);

const SelectField = ({ name, value, onChange, options }: SelectFieldProps) => (
  <select
    name={name}
    value={value}
    onChange={onChange}
    className="app-input mb-4 p-3"
  >
    {options}
  </select>
);

const SignUp = () => {
  const { formData, handleChange, handleSubmitSignUp } = useFormData({
    lastname: "",
    firstname: "",
    email: "",
    password: "",
    day: "1",
    month: "1",
    year: "1980",
    gender: "Male",
    otp: "",
  });

  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<SignUpFeedback | null>(null);
  const navigate = useNavigate();

  const { loadDateOfBirth, loadMonth, loadyear } = handleDataDate();

  return (
    <div className="app-page flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>

      <div className="app-card w-full max-w-lg p-6 sm:p-8">
        <h1 className="text-center text-2xl font-bold text-white">Tạo tài khoản</h1>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Hoàn tất thông tin cơ bản. Sau bước này bạn sẽ nhập mã OTP được gửi qua email.
        </p>

        <div className="mt-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              type="text"
              name="lastname"
              placeholder="Họ"
              value={formData.lastname}
              onChange={handleChange}
              onBlur={(event) => checkValidData(event)}
            />
            <InputField
              type="text"
              name="firstname"
              placeholder="Tên"
              value={formData.firstname}
              onChange={handleChange}
              onBlur={(event) => checkValidData(event)}
            />
          </div>

          <InputField
            type="email"
            name="email"
            placeholder="Địa chỉ email"
            value={formData.email}
            onChange={handleChange}
            onBlur={(event) => checkValidData(event)}
          />

          <div className="relative">
            <InputField
              type={passwordVisible ? "text" : "password"}
              name="password"
              placeholder="Mật khẩu"
              value={formData.password}
              onChange={handleChange}
              onBlur={(event) => checkValidData(event)}
            />
            <button
              type="button"
              className="absolute right-3 top-3 text-zinc-400 hover:text-white"
              onClick={() => setPasswordVisible((current) => !current)}
              aria-label={passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {passwordVisible ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          <label className="mb-2 block text-sm font-semibold text-zinc-200">
            Ngày sinh
          </label>
          <div className="grid grid-cols-3 gap-3">
            <SelectField
              name="day"
              value={formData.day}
              onChange={handleChange}
              options={loadDateOfBirth()}
            />
            <SelectField
              name="month"
              value={formData.month}
              onChange={handleChange}
              options={loadMonth()}
            />
            <SelectField
              name="year"
              value={formData.year}
              onChange={handleChange}
              options={loadyear()}
            />
          </div>

          <label className="mb-2 block text-sm font-semibold text-zinc-200">
            Giới tính
          </label>
          <SelectField
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            options={[
              <option key="male" value="Male">
                Nam
              </option>,
              <option key="female" value="Female">
                Nữ
              </option>,
            ]}
          />

          {feedback && (
            <div
              className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                feedback.type === "error"
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            onClick={() =>
              handleSubmitSignUp(formData, navigate, setLoading, setFeedback)
            }
            className="app-primary-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
            type="button"
          >
            {loading ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
          </button>
        </div>

        <div className="mt-5 text-center">
          <Link to="/login" className="text-sm font-medium text-violet-300 hover:text-violet-200">
            Đã có tài khoản? Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
