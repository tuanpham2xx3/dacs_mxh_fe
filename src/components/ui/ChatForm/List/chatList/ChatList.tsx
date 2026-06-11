import React, { useState } from "react";
import Avatar from "../../../../../assets/imgs/avatar.png";
import Minus from "../../../../../assets/imgs/minus.png";
import Plus from "../../../../../assets/imgs/plus.png";
import Search from "../../../../../assets/imgs/search.png";
import AddUser from "./addUser/AddUser";

const sampleChats = ["Văn Thuận", "Hoàng Phi", "Nguyễn Linh"];

const ChatList = () => {
  const [addMode, setAddMode] = useState(false);

  return (
    <div className="h-[730px] flex-1 overflow-y-auto">
      <div className="flex items-center gap-5 p-5">
        <div className="flex flex-1 items-center gap-4 rounded-xl bg-zinc-800 p-3">
          <img className="h-6 w-6 cursor-pointer" src={Search} alt="Tìm kiếm" />
          <input
            className="flex-1 border-none bg-transparent text-white outline-none"
            type="text"
            placeholder="Tìm kiếm"
          />
        </div>
        <img
          className="h-10 w-10 cursor-pointer rounded-xl bg-zinc-800 p-2"
          src={addMode ? Minus : Plus}
          alt={addMode ? "Đóng thêm bạn" : "Thêm bạn"}
          onClick={() => setAddMode((prev) => !prev)}
        />
      </div>

      {sampleChats.map((name) => (
        <div
          key={name}
          className="flex cursor-pointer items-center gap-5 border-b border-white/10 p-5 hover:bg-white/5"
        >
          <img className="h-[50px] w-[50px] rounded-full object-cover" src={Avatar} alt="" />
          <div className="flex flex-col gap-1">
            <span className="font-medium text-white">{name}</span>
            <p className="text-xs text-zinc-500">Xin chào</p>
          </div>
        </div>
      ))}

      {addMode && <AddUser />}
    </div>
  );
};

export default ChatList;
