import React, { useEffect, useRef, useState } from "react";
import {
  FaMicrophone,
  FaMicrophoneSlash,
  FaPhone,
  FaVideo,
  FaVideoSlash,
} from "react-icons/fa";

type VideoCallProps = {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  onEndCall: () => void;
  initialVideoEnabled?: boolean;
};

const VideoCall = ({
  localStream,
  remoteStream,
  onEndCall,
  initialVideoEnabled = true,
}: VideoCallProps) => {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(initialVideoEnabled);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }

    const videoTrack = localStream?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = initialVideoEnabled;
      setIsVideoEnabled(videoTrack.enabled);
    }
  }, [initialVideoEnabled, localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const toggleAudio = () => {
    const audioTrack = localStream?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setIsAudioEnabled(audioTrack.enabled);
    }
  };

  const toggleVideo = () => {
    const videoTrack = localStream?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setIsVideoEnabled(videoTrack.enabled);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="app-card w-full max-w-4xl p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="relative">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-2xl bg-zinc-950"
            />
            <div className="absolute bottom-4 left-4 z-10 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
              Bạn
            </div>
            {!isVideoEnabled && (
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-zinc-950 text-sm font-semibold text-zinc-300">
                Camera đang tắt
              </div>
            )}
          </div>

          <div className="relative">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full rounded-2xl bg-zinc-950"
            />
            <div className="absolute bottom-4 left-4 z-10 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
              Đối phương
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-center gap-4">
          <button
            onClick={toggleAudio}
            className={`app-icon-button h-12 w-12 ${
              isAudioEnabled ? "" : "bg-rose-500 text-white"
            }`}
            type="button"
            aria-label={isAudioEnabled ? "Tắt micro" : "Bật micro"}
          >
            {isAudioEnabled ? <FaMicrophone /> : <FaMicrophoneSlash />}
          </button>
          <button
            onClick={toggleVideo}
            className={`app-icon-button h-12 w-12 ${
              isVideoEnabled ? "" : "bg-rose-500 text-white"
            }`}
            type="button"
            aria-label={isVideoEnabled ? "Tắt camera" : "Bật camera"}
          >
            {isVideoEnabled ? <FaVideo /> : <FaVideoSlash />}
          </button>
          <button
            onClick={onEndCall}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white hover:bg-rose-600"
            type="button"
            aria-label="Kết thúc cuộc gọi"
          >
            <FaPhone className="rotate-[135deg]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
