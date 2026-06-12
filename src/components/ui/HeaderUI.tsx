import React from "react";
import { Bell, LogOut, Mail, Search, User, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Logo from "../../assets/imgs/pqt.svg";
import { showAppConfirm } from "../../utils/appDialog";
import { clearAuthStorage } from "../../utils/storage";
import ThemeToggle from "./ThemeToggle";

export type HeaderShortcut = "notifications" | "messages" | "friends";

type HeaderUIProps = {
  showShortcuts?: boolean;
  activeShortcut?: HeaderShortcut | null;
};

const headerShortcuts: Array<{
  id: HeaderShortcut;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "notifications", label: "Thông báo", icon: Bell },
  { id: "messages", label: "Tin nhắn", icon: Mail },
  { id: "friends", label: "Kết bạn", icon: UserPlus },
];

const HeaderUI = ({ showShortcuts = false, activeShortcut = null }: HeaderUIProps) => {
  const navigate = useNavigate();

  const goToShortcut = (shortcut: HeaderShortcut) => {
    const paths: Record<HeaderShortcut, string> = {
      notifications: "/notifications",
      messages: "/messages",
      friends: "/friends",
    };

    navigate(paths[shortcut]);
  };

  const handleLogout = async () => {
    const confirmed = await showAppConfirm({
      title: "Đăng xuất",
      message: "Bạn có chắc muốn đăng xuất khỏi tài khoản hiện tại?",
      confirmText: "Đăng xuất",
      cancelText: "Ở lại",
      variant: "danger",
    });

    if (!confirmed) return;

    clearAuthStorage();
    navigate("/login");
  };

  return (
    <header className="app-header fixed left-0 top-0 z-40 w-full backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <button
          type="button"
          onClick={() => navigate("/homepage")}
          className="flex items-center gap-3"
          aria-label="Về trang chủ"
        >
          <img src={Logo} alt="PQT" className="h-10 w-10 rounded-xl object-contain" />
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

        {showShortcuts && (
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Phím tắt">
            {headerShortcuts.map((shortcut) => {
              const Icon = shortcut.icon;

              return (
                <button
                  key={shortcut.id}
                  className={`app-secondary-button inline-flex h-10 items-center gap-2 px-3 text-sm ${
                    activeShortcut === shortcut.id ? "bg-violet-500/20 text-white" : ""
                  }`}
                  onClick={() => goToShortcut(shortcut.id)}
                  type="button"
                  title={shortcut.label}
                >
                  <Icon className="h-4 w-4 text-violet-300" />
                  <span>{shortcut.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {showShortcuts && (
            <div className="flex items-center gap-2 lg:hidden">
              {headerShortcuts.map((shortcut) => {
                const Icon = shortcut.icon;

                return (
                  <button
                    key={shortcut.id}
                    className={`app-icon-button h-10 w-10 ${
                      activeShortcut === shortcut.id ? "bg-violet-500/20 text-white" : ""
                    }`}
                    onClick={() => goToShortcut(shortcut.id)}
                    type="button"
                    title={shortcut.label}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })}
            </div>
          )}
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
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default HeaderUI;
