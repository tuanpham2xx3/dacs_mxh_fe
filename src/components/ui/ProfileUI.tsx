import { useEffect, useState } from "react";
import {
  Calendar,
  Camera,
  Edit3,
  Image as ImageIcon,
  Link as LinkIcon,
  Users,
  Video,
} from "lucide-react";
import coverImage from "../../assets/imgs/bg.jpg";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import type { User } from "../../types";
import { getStoredUser } from "../../utils/storage";
import ThemeToggle from "./ThemeToggle";

const tabs = ["Bài viết", "Giới thiệu", "Bạn bè", "Ảnh", "Video", "Reels"];

const profileDetails = [
  "YTB: ANH PHI",
  "Website tham khảo: https://datasieure.click",
  "Làm việc trong lĩnh vực phát triển nội dung số",
  "Làm việc tự do",
  "1.831 người theo dõi",
];

const ProfileUI = () => {
  const [postContent, setPostContent] = useState("");
  const [tabValue, setTabValue] = useState(0);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  const avatarSrc = user?.avatar || defaultAvatar;

  return (
    <main className="app-page min-h-[100dvh] px-4 py-6">
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-6xl">
        <section className="app-card mb-6 overflow-hidden">
          <div className="relative h-72">
            <img
              src={coverImage}
              alt="Ảnh bìa hồ sơ"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <button className="app-secondary-button absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 text-sm">
              <Camera className="h-4 w-4" />
              Chỉnh sửa ảnh bìa
            </button>
          </div>

          <div className="flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end">
            <div className="relative -mt-16 h-40 w-40 shrink-0">
              <img
                src={avatarSrc}
                alt={user?.fullName || "Ảnh đại diện"}
                className="h-40 w-40 rounded-3xl border-4 border-zinc-950 object-cover shadow"
              />
              <button className="app-icon-button absolute bottom-3 right-3 h-10 w-10">
                <Camera className="h-5 w-5" />
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-3xl font-bold text-white">
                {user?.fullName || "Người dùng"}
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                @{user?.username || "profile"}
              </p>
            </div>

            <button className="app-primary-button inline-flex items-center justify-center gap-2 px-5 py-3 text-sm">
              <Edit3 className="h-4 w-4" />
              Chỉnh sửa trang cá nhân
            </button>
          </div>
        </section>

        <div className="mb-6 border-b border-white/10">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab, index) => (
              <button
                key={tab}
                onClick={() => setTabValue(index)}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${
                  tabValue === index
                    ? "border-violet-400 text-white"
                    : "border-transparent text-zinc-500 hover:text-white"
                }`}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {tabValue === 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <aside className="md:col-span-5 lg:col-span-4">
              <section className="app-card p-5">
                <h2 className="text-lg font-bold text-white">Giới thiệu</h2>
                <div className="mt-4 space-y-3 text-sm text-zinc-300">
                  {profileDetails.map((detail) => (
                    <p key={detail}>{detail}</p>
                  ))}
                </div>
                <button className="app-secondary-button mt-5 w-full px-4 py-2 text-sm">
                  Chỉnh sửa chi tiết
                </button>
              </section>

              <section className="app-card mt-6 p-5">
                <h2 className="text-lg font-bold text-white">Thông tin nhanh</h2>
                <dl className="mt-4 space-y-3 text-sm text-zinc-300">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-violet-300" />
                    <span>1.831 người theo dõi</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-violet-300" />
                    <span>Đang cập nhật ngày sinh</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <LinkIcon className="h-5 w-5 text-violet-300" />
                    <span>datasieure.click</span>
                  </div>
                </dl>
              </section>
            </aside>

            <section className="md:col-span-7 lg:col-span-8">
              <div className="app-card p-5">
                <div className="flex gap-3">
                  <img
                    src={avatarSrc}
                    alt={user?.fullName || "Ảnh đại diện"}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <textarea
                    rows={3}
                    placeholder="Bạn đang nghĩ gì?"
                    value={postContent}
                    onChange={(event) => setPostContent(event.target.value)}
                    className="app-input min-h-[88px] flex-1 resize-none px-4 py-3 text-sm"
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-3">
                  <button className="app-secondary-button inline-flex items-center justify-center gap-2 px-4 py-2 text-sm">
                    <Video className="h-5 w-5 text-rose-300" />
                    Video trực tiếp
                  </button>
                  <button className="app-secondary-button inline-flex items-center justify-center gap-2 px-4 py-2 text-sm">
                    <ImageIcon className="h-5 w-5 text-green-300" />
                    Ảnh/Video
                  </button>
                  <button className="app-secondary-button inline-flex items-center justify-center gap-2 px-4 py-2 text-sm">
                    <Calendar className="h-5 w-5 text-violet-300" />
                    Sự kiện
                  </button>
                </div>
              </div>

              <div className="app-card mt-6 p-8 text-center text-zinc-500">
                Chưa có bài viết nào trên trang cá nhân.
              </div>
            </section>
          </div>
        )}

        {tabValue === 1 && (
          <section className="app-card p-6">
            <h2 className="text-lg font-bold text-white">Giới thiệu</h2>
            <div className="mt-4 space-y-3 text-sm text-zinc-300">
              {profileDetails.map((detail) => (
                <p key={detail}>{detail}</p>
              ))}
              <p>datasieure.click</p>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button className="app-secondary-button flex-1 px-4 py-2 text-sm">
                Chỉnh sửa tiểu sử
              </button>
              <button className="app-secondary-button flex-1 px-4 py-2 text-sm">
                Chỉnh sửa chi tiết
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default ProfileUI;
