import { useEffect, useRef, useState } from "react";
import { FaPhone, FaTimes, FaVideo } from "react-icons/fa";
import defaultAvatar from "../assets/imgs/avatardf.png";
import { sendCallEvent } from "../services/ChatService";
import VideoCallService from "../services/VideoCallService";
import type { CallSignalPayload, Id } from "../types";
import { showAppAlert } from "../utils/appDialog";
import { getImageSource } from "../utils/media";
import { getStoredUser } from "../utils/storage";
import VideoCall from "./VideoCall";

const getCallerName = (payload: CallSignalPayload) =>
  payload.callerName || `Người dùng ${payload.fromUserId}`;

const isAudioCall = (payload: CallSignalPayload | null) =>
  payload?.callType === "audio";

const IncomingCallManager = () => {
  const [incomingCall, setIncomingCall] = useState<CallSignalPayload | null>(
    null
  );
  const [isAnsweringIncomingCall, setIsAnsweringIncomingCall] = useState(false);
  const [isInCall, setIsInCall] = useState(false);
  const [activeRemoteUserId, setActiveRemoteUserId] = useState<Id | null>(null);
  const [activeCallType, setActiveCallType] = useState<"audio" | "video">(
    "video"
  );
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const isInCallRef = useRef(false);

  useEffect(() => {
    isInCallRef.current = isInCall;
  }, [isInCall]);

  useEffect(() => {
    const unsubscribeIncoming = VideoCallService.addIncomingCallListener(
      (payload) => {
        const currentUser = getStoredUser();

        if (
          !currentUser?.idUser ||
          String(payload.toUserId) !== String(currentUser.idUser) ||
          isInCallRef.current
        ) {
          return;
        }

        setIncomingCall(payload);
        setActiveRemoteUserId(payload.fromUserId);
        setActiveCallType(payload.callType ?? "video");
      }
    );

    const unsubscribeRemoteStream = VideoCallService.addRemoteStreamListener(
      (stream) => {
        setRemoteStream(stream);
      }
    );

    const unsubscribeCallEnded = VideoCallService.addCallEndedListener(
      (payload) => {
        const currentUser = getStoredUser();
        if (
          currentUser?.idUser &&
          String(payload.toUserId) !== String(currentUser.idUser) &&
          String(payload.fromUserId) !== String(currentUser.idUser)
        ) {
          return;
        }

        setIncomingCall(null);
        setIsAnsweringIncomingCall(false);
        setIsInCall(false);
        setActiveRemoteUserId(null);
        setActiveCallType("video");
        setLocalStream(null);
        setRemoteStream(null);
      }
    );

    return () => {
      unsubscribeIncoming();
      unsubscribeRemoteStream();
      unsubscribeCallEnded();
    };
  }, []);

  const handleAcceptIncomingCall = async () => {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser || !incomingCall) return;

    try {
      setIsAnsweringIncomingCall(true);
      const stream = await VideoCallService.initializeCall(
        currentUser.idUser,
        incomingCall.fromUserId,
        { callType: incomingCall.callType ?? "video" }
      );
      setLocalStream(stream);

      await VideoCallService.answerCall(
        currentUser.idUser,
        incomingCall.fromUserId
      );
      setIncomingCall(null);
      setActiveRemoteUserId(incomingCall.fromUserId);
      setActiveCallType(incomingCall.callType ?? "video");
      setIsInCall(true);
    } catch (error) {
      console.error("Error answering call:", error);
      setIncomingCall(null);
      await showAppAlert({
        message: "Không thể trả lời cuộc gọi. Vui lòng thử lại.",
        variant: "danger",
      });
    } finally {
      setIsAnsweringIncomingCall(false);
    }
  };

  const handleRejectIncomingCall = async () => {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser || !incomingCall) return;

    try {
      await VideoCallService.endCall(currentUser.idUser, incomingCall.fromUserId);
      void sendCallEvent(
        currentUser.idUser,
        incomingCall.fromUserId,
        "call_ended"
      ).catch((eventError) => {
        console.error("Error sending rejected call event:", eventError);
      });
    } catch (error) {
      console.error("Error rejecting call:", error);
    } finally {
      setIncomingCall(null);
      setIsAnsweringIncomingCall(false);
      setActiveRemoteUserId(null);
      setActiveCallType("video");
    }
  };

  const handleEndCall = async () => {
    const currentUser = getStoredUser();
    if (!currentUser?.idUser || !activeRemoteUserId) return;

    try {
      await VideoCallService.endCall(currentUser.idUser, activeRemoteUserId);
      void sendCallEvent(
        currentUser.idUser,
        activeRemoteUserId,
        "call_ended"
      ).catch((eventError) => {
        console.error("Error sending call end event:", eventError);
      });
    } catch (error) {
      console.error("Error ending incoming call:", error);
    } finally {
      setIsInCall(false);
      setActiveRemoteUserId(null);
      setActiveCallType("video");
      setLocalStream(null);
      setRemoteStream(null);
    }
  };

  return (
    <>
      {incomingCall && !isInCall && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/40 px-4 py-8 backdrop-blur-sm sm:items-end sm:justify-end sm:p-6">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-zinc-950 p-5 text-white shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={getImageSource(incomingCall.callerAvatar, defaultAvatar)}
                  alt={getCallerName(incomingCall)}
                  className="h-14 w-14 rounded-full object-cover"
                />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-violet-500 text-xs">
                  {isAudioCall(incomingCall) ? <FaPhone /> : <FaVideo />}
                </span>
              </div>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">
                  {getCallerName(incomingCall)}
                </p>
                <p className="text-sm text-zinc-400">
                  {isAudioCall(incomingCall)
                    ? "Đang gọi thoại cho bạn"
                    : "Đang gọi video cho bạn"}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={handleRejectIncomingCall}
                disabled={isAnsweringIncomingCall}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaTimes />
                Từ chối
              </button>
              <button
                type="button"
                onClick={handleAcceptIncomingCall}
                disabled={isAnsweringIncomingCall}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isAudioCall(incomingCall) ? <FaPhone /> : <FaVideo />}
                {isAnsweringIncomingCall ? "Đang kết nối..." : "Chấp nhận"}
              </button>
            </div>
          </div>
        </div>
      )}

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

export default IncomingCallManager;
