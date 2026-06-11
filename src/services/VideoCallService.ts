import { get, getDatabase, onValue, ref, remove, set } from "firebase/database";
import app from "../config/firebaseConfig";
import type { Id } from "../types";

const db = getDatabase(app);

class VideoCallService {
  peerConnection: RTCPeerConnection | null = null;
  localStream: MediaStream | null = null;
  remoteStream: MediaStream | null = null;
  onRemoteStream: ((stream: MediaStream) => void) | null = null;
  pendingCandidates: RTCIceCandidateInit[] = [];

  async stopMediaTracks(): Promise<void> {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        track.stop();
      });
      this.localStream = null;
    }
  }

  async initializeCall(localUserId: Id, remoteUserId: Id): Promise<MediaStream> {
    try {
      await this.stopMediaTracks();

      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      if (this.peerConnection) {
        this.peerConnection.close();
      }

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
      };

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          set(ref(db, `calls/${localUserId}_${remoteUserId}/candidates/${Date.now()}`), {
            candidate: event.candidate.toJSON(),
            type: "sender",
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

  async makeCall(localUserId: Id, remoteUserId: Id): Promise<void> {
    try {
      if (!this.peerConnection) {
        throw new Error("PeerConnection not initialized");
      }

      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);

      await set(ref(db, `calls/${localUserId}_${remoteUserId}/offer`), {
        type: offer.type,
        sdp: offer.sdp,
      });

      onValue(ref(db, `calls/${localUserId}_${remoteUserId}/answer`), async (snapshot) => {
        const answer = snapshot.val() as RTCSessionDescriptionInit | null;

        if (answer && this.peerConnection && !this.peerConnection.currentRemoteDescription) {
          await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));

          while (this.pendingCandidates.length > 0) {
            const candidate = this.pendingCandidates.shift();
            if (candidate) {
              await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
            }
          }
        }
      });

      onValue(ref(db, `calls/${localUserId}_${remoteUserId}/candidates`), async (snapshot) => {
        if (!snapshot.exists()) return;

        snapshot.forEach((childSnapshot) => {
          const data = childSnapshot.val() as {
            candidate?: RTCIceCandidateInit;
            type?: "sender" | "receiver";
          };

          if (data.type === "receiver" && data.candidate) {
            if (this.peerConnection?.remoteDescription) {
              this.peerConnection
                .addIceCandidate(new RTCIceCandidate(data.candidate))
                .catch((error) => console.error("Error adding ICE candidate:", error));
            } else {
              this.pendingCandidates.push(data.candidate);
            }
          }
        });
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

      const snapshot = await get(ref(db, `calls/${remoteUserId}_${localUserId}/offer`));
      const offer = snapshot.val() as RTCSessionDescriptionInit | null;

      if (offer) {
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));

        while (this.pendingCandidates.length > 0) {
          const candidate = this.pendingCandidates.shift();
          if (candidate) {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
          }
        }

        const answer = await this.peerConnection.createAnswer();
        await this.peerConnection.setLocalDescription(answer);

        await set(ref(db, `calls/${remoteUserId}_${localUserId}/answer`), {
          type: answer.type,
          sdp: answer.sdp,
        });

        onValue(ref(db, `calls/${remoteUserId}_${localUserId}/candidates`), async (snapshot) => {
          if (!snapshot.exists()) return;

          snapshot.forEach((childSnapshot) => {
            const data = childSnapshot.val() as {
              candidate?: RTCIceCandidateInit;
              type?: "sender" | "receiver";
            };

            if (data.type === "sender" && data.candidate) {
              if (this.peerConnection?.remoteDescription) {
                this.peerConnection
                  .addIceCandidate(new RTCIceCandidate(data.candidate))
                  .catch((error) => console.error("Error adding ICE candidate:", error));
              } else {
                this.pendingCandidates.push(data.candidate);
              }
            }
          });
        });
      }
    } catch (error) {
      console.error("Error answering call:", error);
      throw error;
    }
  }

  async endCall(localUserId: Id, remoteUserId: Id): Promise<void> {
    try {
      await this.stopMediaTracks();

      if (this.peerConnection) {
        this.peerConnection.close();
        this.peerConnection = null;
      }

      this.remoteStream = null;
      this.pendingCandidates = [];

      await remove(ref(db, `calls/${localUserId}_${remoteUserId}`));
      await remove(ref(db, `calls/${remoteUserId}_${localUserId}`));
    } catch (error) {
      console.error("Error ending call:", error);
      throw error;
    }
  }
}

const videoCallService = new VideoCallService();

export default videoCallService;
