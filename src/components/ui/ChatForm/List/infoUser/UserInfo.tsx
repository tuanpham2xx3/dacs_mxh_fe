import React, { useEffect, useState } from "react";
import Edit from "../../../../../assets/imgs/edit.png";
import defaultAvatar from "../../../../../assets/imgs/avatardf.png";
import More from "../../../../../assets/imgs/more.png";
import Video from "../../../../../assets/imgs/video.png";
import type { User } from "../../../../../types";
import { getImageSource } from "../../../../../utils/media";
import { getStoredUser } from "../../../../../utils/storage";

const UserInfo = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  if (!user) {
    return <p className="p-5 text-zinc-500">Không tìm thấy dữ liệu người dùng.</p>;
  }

  return (
    <div className="flex items-center justify-between p-5">
      <div className="flex items-center gap-5">
        <img
          src={getImageSource(user.avatar, defaultAvatar)}
          alt={user.fullName || "Ảnh đại diện"}
          className="h-[50px] w-[50px] rounded-full object-cover"
        />
        <span className="font-semibold text-white">{user.fullName}</span>
      </div>
      <div className="flex cursor-pointer gap-5">
        <img className="h-5 w-5" src={More} alt="Thêm tùy chọn" />
        <img className="h-5 w-5" src={Video} alt="Video" />
        <img className="h-5 w-5" src={Edit} alt="Chỉnh sửa" />
      </div>
    </div>
  );
};

export default UserInfo;
