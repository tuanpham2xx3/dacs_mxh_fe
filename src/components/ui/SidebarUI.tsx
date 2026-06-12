import React, { useEffect, useState } from "react";
import {
  FaBookmark,
  FaClock,
  FaNewspaper,
  FaStore,
  FaUserFriends,
  FaUsers,
  FaVideo,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import type { User } from "../../types";
import { getImageSource } from "../../utils/media";
import { getStoredUser } from "../../utils/storage";

const menuItems = [
  { label: "Bạn bè", icon: FaUserFriends },
  { label: "Nhóm", icon: FaUsers },
  { label: "Kỷ niệm", icon: FaClock },
  { label: "Đã lưu", icon: FaBookmark },
  { label: "Video", icon: FaVideo },
  { label: "Marketplace", icon: FaStore },
  { label: "Bảng feed", icon: FaNewspaper },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  if (!user) {
    return <p className="text-zinc-500">Không tìm thấy dữ liệu người dùng.</p>;
  }

  return (
    <aside className="app-card p-4">
      <button
        className="mb-4 flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-white/5"
        onClick={() => navigate("/profile")}
        type="button"
      >
        <img
          src={getImageSource(user.avatar, defaultAvatar)}
          alt={user.fullName || "Ảnh đại diện"}
          className="h-10 w-10 rounded-full object-cover"
        />
        <span className="font-semibold text-white">{user.fullName}</span>
      </button>

      <ul className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <button className="app-tab flex w-full items-center gap-3 rounded-xl p-2 text-left" type="button">
                <Icon className="text-violet-300" size={20} />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <button className="app-secondary-button mt-4 w-full p-2" type="button">
        Xem thêm
      </button>

      <div className="mt-5">
        <h3 className="font-semibold text-zinc-400">Lối tắt của bạn</h3>
        <ul className="mt-2 space-y-2">
          {["Dịch vụ tra cứu thông tin", "Tự học đàn guitar và piano"].map((label) => (
            <li key={label}>
              <button className="app-tab flex w-full items-center gap-3 rounded-xl p-2 text-left" type="button">
                <span className="h-8 w-8 rounded-full bg-violet-500/30" />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
