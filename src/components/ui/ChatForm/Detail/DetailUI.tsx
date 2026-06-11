import React, { useEffect, useState } from "react";
import ArrowDown from "../../../../assets/imgs/arrowDown.png";
import ArrowUp from "../../../../assets/imgs/arrowUp.png";
import Avatar from "../../../../assets/imgs/avatar.png";
import Download from "../../../../assets/imgs/download.png";
import type { User } from "../../../../types";
import { getStoredUser } from "../../../../utils/storage";

const DetailUI = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  if (!user) {
    return <p className="p-5 text-zinc-500">Không tìm thấy dữ liệu người dùng.</p>;
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl p-5 text-white">
      <div className="flex flex-col items-center justify-center gap-5 border-b border-white/10 p-8">
        <img src={Avatar} alt="Ảnh đại diện" className="h-12 w-12 rounded-full" />
        <div className="text-center">
          <h2 className="text-xl font-semibold">{user.fullName}</h2>
          <p className="text-sm text-zinc-500">Thông tin cuộc trò chuyện</p>
        </div>
      </div>

      <div className="space-y-5 pt-8">
        {["Cài đặt đoạn chat", "Quyền riêng tư và trợ giúp"].map((label) => (
          <div key={label} className="flex cursor-pointer items-center justify-between">
            <span className="text-lg font-medium">{label}</span>
            <img src={ArrowUp} alt="Mở rộng" className="h-4 w-4" />
          </div>
        ))}

        <div>
          <div className="flex cursor-pointer items-center justify-between">
            <span className="text-lg font-medium">Ảnh đã chia sẻ</span>
            <img src={ArrowDown} alt="Thu gọn" className="h-4 w-4" />
          </div>
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="h-16 w-16 rounded-xl bg-zinc-800" />
                <span className="text-sm text-zinc-300">photo_2024_2.png</span>
              </div>
              <img src={Download} alt="Tải xuống" className="h-5 w-5 cursor-pointer" />
            </div>
          </div>
        </div>

        <div className="flex cursor-pointer items-center justify-between">
          <span className="text-lg font-medium">Tệp đã chia sẻ</span>
          <img src={ArrowUp} alt="Mở rộng" className="h-4 w-4" />
        </div>

        <button className="w-full rounded-xl bg-rose-500 py-2 font-semibold text-white hover:bg-rose-600" type="button">
          Chặn người dùng
        </button>
      </div>
    </div>
  );
};

export default DetailUI;
