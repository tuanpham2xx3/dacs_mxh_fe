import React from "react";
import ChatList from "../List/chatList/ChatList";
import UserInfo from "../List/infoUser/UserInfo";

const ListUI = () => {
  return (
    <div className="flex min-h-[100dvh] flex-col text-white">
      <div className="flex-none">
        <UserInfo />
      </div>
      <div className="flex-1">
        <ChatList />
      </div>
    </div>
  );
};

export default ListUI;
