import type { CallSignalPayload, Id } from "../types";
import socket from "./socket";

type CallMediaOptions = {
  callType?: "audio" | "video";
};

class VideoCallService {
  peerConnection: RTCPeerConnection | null = null;
  localStream: MediaStream | null = null;
  remoteStream: MediaStream | null = null;
  onRemoteStream: ((stream: MediaStream) => void) | null = null;
  onIncomingCall: ((payload: CallSignalPayload) => void) | null = null;
  onCallEnded: ((payload: CallSignalPayload) => void) | null = null;
  pendingCandidates: RTCIceCandidateInit[] = [];
  private remoteStreamListeners = new Set<(stream: MediaStream) => void>();
  private incomingCallListeners = new Set<(payload: CallSignalPayload) => void>();
  private callEndedListeners = new Set<(payload: CallSignalPayload) => void>();
  private pendingOffer: CallSignalPayload | null = null;
  private activeLocalUserId: Id | null = null;
  private activeRemoteUserId: Id | null = null;

  constructor() {
    this.bindSocketEvents();
  }

  addRemoteStreamListener(listener: (stream: MediaStream) => void): () => void {
    this.remoteStreamListeners.add(listener);
    return () => this.remoteStreamListeners.delete(listener);
  }

  addIncomingCallListener(
    listener: (payload: CallSignalPayload) => void
  ): () => void {
    this.incomingCallListeners.add(listener);
    return () => this.incomingCallListeners.delete(listener);
  }

  addCallEndedListener(
    listener: (payload: CallSignalPayload) => void
  ): () => void {
    this.callEndedListeners.add(listener);
    return () => this.callEndedListeners.delete(listener);
  }

  async stopMediaTracks(): Promise<void> {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        track.stop();
      });
      this.localStream = null;
    }
  }

  async initializeCall(
    localUserId: Id,
    remoteUserId: Id,
    options: CallMediaOptions = {}
  ): Promise<MediaStream> {
    try {
      await this.stopMediaTracks();

      this.activeLocalUserId = localUserId;
      this.activeRemoteUserId = remoteUserId;
      socket.emit("register", localUserId);

      const callType = options.callType ?? "video";

      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (callType === "audio") {
        this.localStream.getVideoTracks().forEach((track) => {
          track.enabled = false;
        });
      }

      if (this.peerConnection) {
        this.peerConnection.close();
      }

      this.pendingCandidates = [];
      this.peerConnection = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      });

      const peerConnection = this.peerConnection;

      this.localStream.getTracks().forEach((track) => {
        if (this.localStream) {
          peerConnection.addTrack(track, this.localStream);
        }
      });

      peerConnection.ontrack = (event) => {
        this.remoteStream = event.streams[0] ?? null;
        if (this.remoteStream && this.onRemoteStream) {
          this.onRemoteStream(this.remoteStream);
        }
        if (this.remoteStream) {
          this.remoteStreamListeners.forEach((listener) => {
            listener(this.remoteStream as MediaStream);
          });
        }
      };

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("call:ice-candidate", {
            fromUserId: localUserId,
            toUserId: remoteUserId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      peerConnection.onconnectionstatechange = () => {
        if (peerConnection.connectionState === "failed") {
          this.endCall(localUserId, remoteUserId);
        }
      };

      return this.localStream;
    } catch (error) {
      console.error("Error initializing call:", error);
      throw error;
    }
  }

  async makeCall(
    localUserId: Id,
    remoteUserId: Id,
    caller?: { name?: string; avatar?: string; callType?: "audio" | "video" }
  ): Promise<void> {
    try {
      if (!this.peerConnection) {
        throw new Error("PeerConnection not initialized");
      }

      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);

      socket.emit("call:offer", {
        fromUserId: localUserId,
        toUserId: remoteUserId,
        callType: caller?.callType ?? "video",
        callerName: caller?.name,
        callerAvatar: caller?.avatar,
        offer,
      });
    } catch (error) {
      console.error("Error making call:", error);
      throw error;
    }
  }

  async answerCall(localUserId: Id, remoteUserId: Id): Promise<void> {
    try {
      if (!this.peerConnection) {
        throw new Error("PeerConnection not initialized");
      }

      const offer = this.pendingOffer?.offer;
      if (!offer) {
        throw new Error("No incoming offer is available");
      }

      await this.peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
      );
      await this.flushPendingCandidates();

      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);

      socket.emit("call:answer", {
        fromUserId: localUserId,
        toUserId: remoteUserId,
        answer,
        callId: this.pendingOffer.callId,
      });

      this.pendingOffer = null;
    } catch (error) {
      console.error("Error answering call:", error);
      throw error;
    }
  }

  async endCall(localUserId: Id, remoteUserId: Id): Promise<void> {
    try {
      socket.emit("call:end", {
        fromUserId: localUserId,
        toUserId: remoteUserId,
      });

      await this.cleanupCall();
    } catch (error) {
      console.error("Error ending call:", error);
      throw error;
    }
  }

  private bindSocketEvents(): void {
    socket.on("call:offer", (payload) => {
      this.pendingOffer = payload;
      if (this.onIncomingCall) {
        this.onIncomingCall(payload);
      }
      this.incomingCallListeners.forEach((listener) => listener(payload));
    });

    socket.on("call:answer", async (payload) => {
      if (!payload.answer || !this.peerConnection) return;

      if (!this.peerConnection.currentRemoteDescription) {
        await this.peerConnection.setRemoteDescription(
          new RTCSessionDescription(payload.answer)
        );
        await this.flushPendingCandidates();
      }
    });

    socket.on("call:ice-candidate", async (payload) => {
      if (!payload.candidate) return;

      if (this.peerConnection?.remoteDescription) {
        await this.peerConnection.addIceCandidate(
          new RTCIceCandidate(payload.candidate)
        );
      } else {
        this.pendingCandidates.push(payload.candidate);
      }
    });

    socket.on("call:end", async (payload) => {
      await this.cleanupCall();
      if (this.onCallEnded) {
        this.onCallEnded(payload);
      }
      this.callEndedListeners.forEach((listener) => listener(payload));
    });
  }

  private async flushPendingCandidates(): Promise<void> {
    while (this.pendingCandidates.length > 0) {
      const candidate = this.pendingCandidates.shift();
      if (candidate && this.peerConnection) {
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      }
    }
  }

  private async cleanupCall(): Promise<void> {
    await this.stopMediaTracks();

    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.remoteStream = null;
    this.pendingCandidates = [];
    this.pendingOffer = null;
    this.activeLocalUserId = null;
    this.activeRemoteUserId = null;
  }
}

const videoCallService = new VideoCallService();

export default videoCallService;
