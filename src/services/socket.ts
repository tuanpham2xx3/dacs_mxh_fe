import { io, type Socket } from "socket.io-client";
import { isMockMode } from "../mocks/config";
import mockSocket from "../mocks/mockSocket";
import type { ClientToServerEvents, ServerToClientEvents } from "../types";
import { getStoredUser } from "../utils/storage";
import { SOCKET_URL } from "./apiConfig";

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
const isTestMode =
  typeof process !== "undefined" && process.env.NODE_ENV === "test";

class SocketService {
  private socket: AppSocket | null = null;
  private isConnecting = false;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;

  connect(): AppSocket {
    if (this.socket?.connected) {
      console.log("Socket already connected");
      return this.socket;
    }

    if (this.socket && this.isConnecting) {
      console.log("Socket already connecting");
      return this.socket;
    }

    this.isConnecting = true;

    this.socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
    });

    this.socket.on("connect", () => {
      if (!this.socket) return;

      console.log("Socket connected:", this.socket.id);
      this.isConnecting = false;
      this.reconnectAttempts = 0;

      const user = getStoredUser();
      if (user?.idUser) {
        this.socket.emit("register", user.idUser);
      }
    });

    this.socket.on("disconnect", () => {
      console.log("Socket disconnected");
      this.isConnecting = false;
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      this.isConnecting = false;
      this.reconnectAttempts += 1;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error("Max reconnection attempts reached");
        this.socket?.disconnect();
      }
    });

    return this.socket;
  }

  getSocket(): AppSocket {
    return this.socket ?? this.connect();
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

const socketService = new SocketService();
const socket =
  isMockMode || isTestMode
    ? (mockSocket as unknown as AppSocket)
    : socketService.getSocket();

export default socket;
