import React from "react";
import ListUI from "../ui/ChatForm/List/ListUI";
import ChatUI from "../ui/ChatForm/Chat/ChatUI";
import DetailUI from "../ui//ChatForm/Detail/DetailUI";

const MessageUI = () => {

  return (
    <div className="fixed flex min-h-[100dvh] w-screen items-center justify-center bg-black/70">
      <div className="app-card flex h-[90vh] w-[90vw] overflow-hidden">
        <div className="flex-1">
          <ListUI ></ListUI>
        </div>
        <div className="h-full flex-[2] border-l border-r border-white/10">
          <ChatUI user1="" user2=""></ChatUI>
        </div>
        <div className="flex-1">
          <DetailUI></DetailUI>
        </div>
      </div>
    </div>
  );
};

export default MessageUI;
