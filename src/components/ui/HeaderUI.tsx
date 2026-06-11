import React from "react";
import { LogOut, Search, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/imgs/Logo.png";
import { clearAuthStorage } from "../../utils/storage";
import ThemeToggle from "./ThemeToggle";

const HeaderUI = () => {
  const navigate = useNavigate();

  return (
    <header className="app-header fixed left-0 top-0 z-40 w-full backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <button
          type="button"
          onClick={() => navigate("/homepage")}
          className="flex items-center gap-3"
          aria-label="Về trang chủ"
        >
          <img src={Logo} alt="ITN" className="h-10 w-10 rounded-xl object-cover" />
          <span className="hidden text-lg font-bold text-white sm:block">ITN Social</span>
        </button>

        <div className="hidden max-w-2xl flex-1 md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Tìm kiếm bạn bè, bài viết, cuộc trò chuyện"
              className="app-input py-2 pl-10 pr-4"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            className="app-icon-button h-10 w-10"
            title="Hồ sơ"
            type="button"
            onClick={() => navigate("/profile")}
          >
            <User className="h-5 w-5" />
          </button>
          <button
            className="app-icon-button h-10 w-10"
            title="Đăng xuất"
            type="button"
            onClick={() => {
              clearAuthStorage();
              navigate("/login");
            }}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default HeaderUI;
