import EmojiPicker from "emoji-picker-react";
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
import defaultAvatar from "../../assets/imgs/avatardf.png";
import { isMockMode } from "../../mocks/config";
import {
  sendCallEvent,
  sendMessage,
  subscribeToChat,
} from "../../services/ChatService";
import VideoCallService from "../../services/VideoCallService";
import { showAppAlert } from "../../utils/appDialog";
import { getImageSource, getMediaSource } from "../../utils/media";
import { getStoredUser } from "../../utils/storage";
import VideoCall from "../VideoCall";

const ChatUI = ({ chat, onClose, onBack }: any) => {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentUser = getStoredUser();
  const [isInCall, setIsInCall] = useState(false);
  const [activeCallType, setActiveCallType] = useState<"audio" | "video">(
    "video"
  );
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
            time: new Date(msg.timestamp || Date.now()).toLocaleTimeString(
              "vi-VN",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            ),
            isSender: msg.senderId === currentUser.idUser,
          }))
        );
      }
    );

    return () => unsubscribe();
  }, [chat?.id, currentUser?.idUser]);

  useEffect(() => {
    if (isMockMode) return;

    if (!currentUser?.idUser || !chat?.id) return;

    const unsubscribeCallEnded = VideoCallService.addCallEndedListener(() => {
      setIsInCall(false);
      setActiveCallType("video");
      setLocalStream(null);
      setRemoteStream(null);
    });

    return () => {
      unsubscribeCallEnded();
      VideoCallService.onRemoteStream = null;
    };
  }, [chat?.id, currentUser?.idUser]);

  const handleSendMessage = async () => {
    const selectedFile = fileInputRef.current?.files?.[0] || null;
    if ((message.trim() || selectedFile) && currentUser?.idUser) {
      try {
        await sendMessage(
          currentUser.idUser,
          chat.id,
          message.trim(),
          selectedFile
        );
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
      void showAppAlert({
        message: "Tệp không được vượt quá 10MB.",
        variant: "warning",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    handleSendMessage();
  };

  const handleFileDownload = (fileData: string, fileName: string) => {
    const source = getMediaSource(fileData);
    if (!source) return;

    const link = document.createElement("a");
    link.href = source;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatFileSize = (bytes?: number | null) => {
    if (!bytes) return "Unknown size";
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const getCurrentCaller = () => ({
    name:
      currentUser?.fullName ||
      currentUser?.username ||
      `Người dùng ${currentUser?.idUser}`,
    avatar: currentUser?.avatar,
  });

  const startCall = async (callType: "audio" | "video") => {
    if (isMockMode) {
      await showAppAlert({
        message: "Cuộc gọi chưa được hỗ trợ trong mock mode.",
        variant: "warning",
      });
      return;
    }

    try {
      if (!currentUser?.idUser || !chat?.id) return;

      const stream = await VideoCallService.initializeCall(
        currentUser.idUser,
        chat.id,
        { callType }
      );
      setLocalStream(stream);

      VideoCallService.onRemoteStream = (remote) => {
        setRemoteStream(remote);
      };

      await VideoCallService.makeCall(currentUser.idUser, chat.id, {
        ...getCurrentCaller(),
        callType,
      });
      void sendCallEvent(
        currentUser.idUser,
        chat.id,
        callType === "audio" ? "call_audio_started" : "call_video_started"
      ).catch((eventError) => {
        console.error("Error sending call start event:", eventError);
      });
      setActiveCallType(callType);
      setIsInCall(true);
    } catch (error) {
      console.error("Error starting call:", error);
      await showAppAlert({
        message: "Không thể bắt đầu cuộc gọi. Vui lòng thử lại.",
        variant: "danger",
      });
    }
  };

  const handleAudioCall = () => startCall("audio");

  const handleVideoCall = () => startCall("video");

  const handleEndCall = async () => {
    try {
      if (!currentUser?.idUser || !chat?.id) return;

      await VideoCallService.endCall(currentUser.idUser, chat.id);
      void sendCallEvent(currentUser.idUser, chat.id, "call_ended").catch(
        (eventError) => {
          console.error("Error sending call end event:", eventError);
        }
      );
      setIsInCall(false);
      setActiveCallType("video");
      setLocalStream(null);
      setRemoteStream(null);
      VideoCallService.onRemoteStream = null;
    } catch (error) {
      console.error("Error ending call:", error);
    }
  };

  const getCallEventText = (msg: any) => {
    if (msg.text === "call_audio_started") {
      return msg.isSender
        ? "Bạn đã bắt đầu cuộc gọi thoại"
        : `${chat.user} đã bắt đầu cuộc gọi thoại`;
    }

    if (msg.text === "call_video_started") {
      return msg.isSender
        ? "Bạn đã bắt đầu cuộc gọi video"
        : `${chat.user} đã bắt đầu cuộc gọi video`;
    }

    if (msg.text === "call_ended") {
      return "Cuộc gọi đã kết thúc";
    }

    return msg.text || "Sự kiện cuộc gọi";
  };

  const renderMessageContent = (msg: any) => {
    if (msg.type === "file" && msg.fileInfo) {
      const fileSource = msg.fileData ? getMediaSource(msg.fileData) : "";
      const isImage = Boolean(msg.fileInfo?.type?.startsWith("image/"));

      if (isImage && fileSource) {
        return (
          <img
            src={fileSource}
            alt=""
            className="max-w-full cursor-pointer rounded-xl"
            style={{ maxHeight: "300px" }}
            onClick={() => handleFileDownload(fileSource, msg.fileInfo.name)}
          />
        );
      }

      return (
        <div className="flex items-center gap-3 rounded-xl bg-black/20 p-3">
          <FaFile className="text-xl text-zinc-400" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {msg.fileInfo.name}
            </p>
            <p className="text-xs text-zinc-500">
              {formatFileSize(msg.fileInfo.size)}
            </p>
          </div>
          {fileSource && (
            <button
              onClick={() => handleFileDownload(fileSource, msg.fileInfo.name)}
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
      <div className="app-card flex h-full min-h-0 max-h-full flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={getImageSource(chat.avatar, defaultAvatar)}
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
            <button
              onClick={handleAudioCall}
              className="app-icon-button h-10 w-10"
              type="button"
              title="Gọi thoại"
            >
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

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {messages.map((msg) =>
            msg.type === "call_event" ? (
              <div key={msg.id} className="mb-4 flex justify-center">
                <div className="rounded-full border border-white/10 bg-zinc-900/80 px-4 py-2 text-center text-xs font-medium text-zinc-400">
                  {getCallEventText(msg)}
                  <span className="ml-2 text-zinc-600">{msg.time}</span>
                </div>
              </div>
            ) : (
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
            )
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="relative shrink-0 border-t border-white/10 p-4">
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
          initialVideoEnabled={activeCallType !== "audio"}
        />
      )}
    </>
  );
};

export default ChatUI;
