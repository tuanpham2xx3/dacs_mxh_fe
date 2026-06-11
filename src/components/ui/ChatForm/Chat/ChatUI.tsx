import EmojiPicker from "emoji-picker-react";
import React, { useEffect, useRef, useState } from "react";
import { camera, mic, phone } from "../../../../assets/imgs";
import Avatar from "../../../../assets/imgs/avatar.png";
import Emoji from "../../../../assets/imgs/emoji.png";
import Img from "../../../../assets/imgs/img.png";
import Info from "../../../../assets/imgs/info.png";
import Video from "../../../../assets/imgs/video.png";

const ChatUI = ({ user1, user2 }: any) => {
  const [openEmoji, setOpenEmoji] = useState(false);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  const handleEmoji = (emojiObject: any) => {
    setText((prev) => prev + emojiObject.emoji);
    setOpenEmoji(false);
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="flex h-full flex-col text-white">
      <div className="flex items-center justify-between border-b border-white/10 p-5">
        <div className="flex items-center gap-5">
          <img className="h-[60px] w-[60px] rounded-full object-cover" src={Avatar} alt="" />
          <div className="flex flex-col gap-1">
            <span className="text-xl font-bold">{user1 || "Người dùng"}</span>
            <span className="text-xl font-bold">{user2}</span>
            <p className="text-sm font-light text-zinc-400">Đang hoạt động</p>
          </div>
        </div>
        <div className="flex gap-5">
          <img className="h-8 w-8" src={phone} alt="Gọi thoại" />
          <img className="h-8 w-8" src={Video} alt="Gọi video" />
          <img className="h-8 w-8" src={Info} alt="Thông tin" />
        </div>
      </div>

      <div className="flex h-[600px] flex-1 flex-col gap-5 overflow-y-auto p-5">
        <div className="flex max-w-[70%] items-start gap-2">
          <img className="h-11 w-11 rounded-full object-cover" src={Avatar} alt="" />
          <div className="flex-1 rounded-2xl bg-zinc-800 p-3">
            <p className="text-sm text-zinc-100">
              Đây là tin nhắn mẫu trong giao diện chat cũ.
            </p>
            <span className="text-xs text-zinc-500">1 phút trước</span>
          </div>
          <div ref={endRef} />
        </div>

        <div className="flex max-w-[70%] flex-col items-end gap-2 self-end">
          <div className="flex-1 rounded-2xl bg-violet-500 p-3">
            <p className="text-sm text-white">Đây là tin nhắn đã gửi.</p>
            <span className="text-xs text-violet-100">1 phút trước</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-5 border-t border-white/10 p-5">
        <div className="flex gap-5">
          <img className="h-5 w-5 cursor-pointer" src={Img} alt="Đính kèm ảnh" />
          <img className="h-5 w-5 cursor-pointer" src={camera} alt="Camera" />
          <img className="h-5 w-5 cursor-pointer" src={mic} alt="Micro" />
        </div>
        <input
          type="text"
          placeholder="Soạn tin nhắn..."
          className="app-input flex-1 px-3 py-2"
          onChange={(event) => setText(event.target.value)}
          value={text}
        />
        <div className="relative">
          <img
            className="h-5 w-5 cursor-pointer"
            src={Emoji}
            alt="Biểu cảm"
            onClick={() => setOpenEmoji((prev) => !prev)}
          />
          {openEmoji && (
            <div className="absolute bottom-12 left-0">
              <EmojiPicker onEmojiClick={handleEmoji} />
            </div>
          )}
        </div>
        <button className="app-primary-button px-4 py-2" type="button">
          Gửi
        </button>
      </div>
    </div>
  );
};

export default ChatUI;
