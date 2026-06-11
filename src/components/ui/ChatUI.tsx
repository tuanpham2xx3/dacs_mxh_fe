import EmojiPicker from "emoji-picker-react";
import { getDatabase, onValue, ref } from "firebase/database";
import React, { useEffect, useRef, useState } from "react";
import {
  FaDownload,
  FaFile,
  FaPaperPlane,
  FaPhone,
  FaSmile,
  FaTimes,
  FaVideo,
} from "react-icons/fa";
import app from "../../config/firebaseConfig";
import { isMockMode } from "../../mocks/config";
import { sendMessage, subscribeToChat } from "../../services/ChatService";
import VideoCallService from "../../services/VideoCallService";
import { getStoredUser } from "../../utils/storage";
import VideoCall from "../VideoCall";

const db = getDatabase(app);

const ChatUI = ({ chat, onClose, onBack }: any) => {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentUser = getStoredUser();
  const [isInCall, setIsInCall] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!currentUser?.idUser || !chat?.id) return;

    const unsubscribe = subscribeToChat(
      currentUser.idUser,
      chat.id,
      (newMessages) => {
        setMessages(
          newMessages.map((msg) => ({
            id: msg.id,
            sender: msg.senderId,
            text: msg.message,
            fileData: msg.fileData,
            fileInfo: msg.fileInfo,
            type: msg.type,
            time: new Date(msg.timestamp || Date.now()).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            isSender: msg.senderId === currentUser.idUser,
          }))
        );
      }
    );

    return () => unsubscribe();
  }, [chat.id, currentUser?.idUser]);

  const handleSendMessage = async () => {
    const selectedFile = fileInputRef.current?.files?.[0] || null;
    if ((message.trim() || selectedFile) && currentUser?.idUser) {
      try {
        await sendMessage(currentUser.idUser, chat.id, message.trim(), selectedFile);
        setMessage("");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("Tệp không được vượt quá 10MB");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    handleSendMessage();
  };

  const handleFileDownload = (fileData: string, fileName: string) => {
    const link = document.createElement("a");
    link.href = fileData;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const handleVideoCall = async () => {
    if (isMockMode) {
      alert("Video call chưa hỗ trợ trong mock mode.");
      return;
    }

    try {
      if (!currentUser?.idUser || !chat?.id) return;

      const stream = await VideoCallService.initializeCall(currentUser.idUser, chat.id);
      setLocalStream(stream);

      VideoCallService.onRemoteStream = (stream) => {
        setRemoteStream(stream);
      };

      await VideoCallService.makeCall(currentUser.idUser, chat.id);
      setIsInCall(true);
    } catch (error) {
      console.error("Error starting video call:", error);
      alert("Không thể bắt đầu cuộc gọi video. Vui lòng thử lại.");
    }
  };

  const handleEndCall = async () => {
    try {
      if (!currentUser?.idUser || !chat?.id) return;

      await VideoCallService.endCall(currentUser.idUser, chat.id);
      setIsInCall(false);
      setLocalStream(null);
      setRemoteStream(null);
    } catch (error) {
      console.error("Error ending call:", error);
    }
  };

  useEffect(() => {
    if (isMockMode) return;

    const currentUser = getStoredUser();
    if (!currentUser?.idUser || !chat?.id) return;

    const callRef = ref(db, `calls/${chat.id}_${currentUser.idUser}/offer`);
    const unsubscribe = onValue(callRef, async (snapshot) => {
      const offer = snapshot.val();
      if (offer && !isInCall) {
        const confirmCall = window.confirm(`${chat.user} đang gọi video cho bạn. Bạn có muốn trả lời?`);
        if (confirmCall) {
          try {
            const stream = await VideoCallService.initializeCall(currentUser.idUser, chat.id);
            setLocalStream(stream);

            VideoCallService.onRemoteStream = (stream) => {
              setRemoteStream(stream);
            };

            await VideoCallService.answerCall(currentUser.idUser, chat.id);
            setIsInCall(true);
          } catch (error) {
            console.error("Error answering call:", error);
            alert("Không thể trả lời cuộc gọi. Vui lòng thử lại.");
          }
        } else {
          await VideoCallService.endCall(currentUser.idUser, chat.id);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [chat.id, chat.user, isInCall]);

  const renderMessageContent = (msg: any) => {
    if (msg.type === "file" && msg.fileInfo) {
      const isImage = msg.fileInfo?.type.startsWith("image/");

      if (isImage && msg.fileData) {
        return (
          <img
            src={msg.fileData}
            alt=""
            className="max-w-full cursor-pointer rounded-xl"
            style={{ maxHeight: "300px" }}
            onClick={() => handleFileDownload(msg.fileData, msg.fileInfo.name)}
          />
        );
      }

      return (
        <div className="flex items-center gap-3 rounded-xl bg-black/20 p-3">
          <FaFile className="text-xl text-zinc-400" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{msg.fileInfo.name}</p>
            <p className="text-xs text-zinc-500">{formatFileSize(msg.fileInfo.size)}</p>
          </div>
          {msg.fileData && (
            <button
              onClick={() => handleFileDownload(msg.fileData, msg.fileInfo.name)}
              className="app-icon-button h-9 w-9"
              type="button"
              aria-label="Tải tệp"
            >
              <FaDownload className="text-violet-300" />
            </button>
          )}
        </div>
      );
    }

    return <p>{msg.text}</p>;
  };

  const onEmojiClick = (emojiObject: any) => {
    setMessage((prevMessage) => prevMessage + emojiObject.emoji);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      <div className="app-card flex h-full min-h-[620px] flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={chat.avatar}
                alt={chat.user}
                className="h-11 w-11 rounded-full object-cover"
              />
              {chat.online && (
                <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-zinc-950 bg-green-500" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-white">{chat.user}</h3>
              <p className="text-sm text-zinc-500">
                {chat.online ? "Đang hoạt động" : "Không hoạt động"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="app-icon-button h-10 w-10" type="button" title="Gọi thoại">
              <FaPhone className="text-violet-300" />
            </button>
            <button
              onClick={handleVideoCall}
              className="app-icon-button h-10 w-10"
              type="button"
              title="Gọi video"
            >
              <FaVideo className="text-violet-300" />
            </button>
            <button
              onClick={onClose || onBack}
              className="app-icon-button h-10 w-10"
              type="button"
              title="Đóng"
            >
              <FaTimes />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`mb-4 flex ${msg.isSender ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[76%] rounded-2xl p-3 ${
                  msg.isSender
                    ? "bg-violet-500 text-white"
                    : "border border-white/10 bg-zinc-900 text-zinc-100"
                }`}
              >
                {renderMessageContent(msg)}
                <span
                  className={`mt-1 block text-xs ${
                    msg.isSender ? "text-violet-100" : "text-zinc-500"
                  }`}
                >
                  {msg.time}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="relative border-t border-white/10 p-4">
          {showEmojiPicker && (
            <div className="absolute bottom-20 left-4 z-50">
              <EmojiPicker onEmojiClick={onEmojiClick} />
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="app-icon-button h-10 w-10"
              type="button"
              aria-label="Chọn biểu cảm"
            >
              <FaSmile />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="app-icon-button h-10 w-10"
              type="button"
              aria-label="Gửi tệp"
            >
              <FaFile />
            </button>
            <input
              type="text"
              placeholder="Nhập tin nhắn..."
              className="app-input flex-1 px-4 py-2"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              onClick={handleSendMessage}
              className="app-primary-button flex h-10 w-10 items-center justify-center"
              type="button"
              aria-label="Gửi tin nhắn"
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      </div>

      {isInCall && (
        <VideoCall
          localStream={localStream}
          remoteStream={remoteStream}
          onEndCall={handleEndCall}
        />
      )}
    </>
  );
};

export default ChatUI;
