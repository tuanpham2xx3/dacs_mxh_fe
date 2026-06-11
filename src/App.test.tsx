import { render, screen } from "@testing-library/react";
import App from "./App";
import { ThemeProvider } from "./theme/ThemeProvider";

jest.mock("./controller/HandleLoginController", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("./controller/HandleSignUpController", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("./controller/VerifyOTPController", () => ({
  HandleVerifyOtp: jest.fn(),
}));

jest.mock("./components/ui/ForgottenUI", () => () => <div>Forgotten</div>);
jest.mock("./components/ui/ActivateAccountUI", () => () => <div>Activate account</div>);
jest.mock("./components/ui/HomePageUI", () => () => <div>Home</div>);
jest.mock("./components/ui/ProfileUI", () => () => <div>Profile</div>);
jest.mock("./components/ui/SignUp", () => () => <div>Sign up</div>);

test("renders the login screen", () => {
  render(
    <ThemeProvider>
      <App />
    </ThemeProvider>
  );
  expect(screen.getByPlaceholderText(/địa chỉ email/i)).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/mật khẩu/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /đăng nhập/i })).toBeInTheDocument();
});
