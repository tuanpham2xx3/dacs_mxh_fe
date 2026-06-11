import React from "react";
import Avatar from "../../../../../../assets/imgs/avatar.png";

const AddUser = () => {
  return (
    <div className="absolute inset-0 m-auto h-max w-max rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-2xl">
      <form className="flex gap-4">
        <input
          type="text"
          placeholder="Tên người dùng"
          name="username"
          className="app-input p-3"
        />
        <button className="app-primary-button px-4 py-3" type="button">
          Tìm kiếm
        </button>
      </form>
      <div className="mt-10 flex items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img src={Avatar} alt="Ảnh đại diện" className="h-12 w-12 rounded-full" />
          <span className="text-white">Hoàng Phi</span>
        </div>
        <button className="app-secondary-button px-4 py-2" type="button">
          Thêm bạn
        </button>
      </div>
    </div>
  );
};

export default AddUser;
