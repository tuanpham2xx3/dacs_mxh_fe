import React from "react";
import { FaPhotoVideo, FaSmile } from "react-icons/fa";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import { getImageSource } from "../../utils/media";
import { getStoredUser } from "../../utils/storage";

type NavCreatePostUIProps = {
  setFormCreatePostVisible: (visible: boolean) => void;
};

const NavCreatePostUI = ({ setFormCreatePostVisible }: NavCreatePostUIProps) => {
  const parsedInfoUser = getStoredUser();

  return (
    <div className="app-card mb-4 p-4">
      <div className="mb-4 flex items-center gap-4">
        <img
          src={getImageSource(parsedInfoUser?.avatar, defaultAvatar)}
          alt={parsedInfoUser?.fullName || "Ảnh đại diện"}
          className="h-10 w-10 rounded-full object-cover"
        />
        <button
          onClick={() => setFormCreatePostVisible(true)}
          className="app-input px-4 py-2 text-left text-zinc-500"
          type="button"
        >
          {parsedInfoUser?.fullName ? `${parsedInfoUser.fullName} ơi, ` : ""}
          bạn đang nghĩ gì thế?
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
        <button
          className="app-secondary-button flex items-center justify-center gap-2 p-2"
          onClick={() => setFormCreatePostVisible(true)}
          type="button"
        >
          <FaPhotoVideo className="text-green-300" size={20} />
          <span>Ảnh/video</span>
        </button>

        <button
          className="app-secondary-button flex items-center justify-center gap-2 p-2"
          onClick={() => setFormCreatePostVisible(true)}
          type="button"
        >
          <FaSmile className="text-yellow-300" size={20} />
          <span>Cảm xúc/hoạt động</span>
        </button>
      </div>
    </div>
  );
};

export default NavCreatePostUI;
