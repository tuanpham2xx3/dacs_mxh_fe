import type { Id } from "./common";

export interface ChatFileInfo {
  name: string;
  type?: string | null;
  size?: number | null;
  url?: string;
}

export interface ChatMessage {
  id?: Id;
  senderId: Id;
  receiverId?: Id;
  message?: string;
  fileData?: string | null;
  fileInfo?: ChatFileInfo | null;
  timestamp?: number;
  type?: "text" | "file" | "call_event";
  isSender?: boolean;
  [key: string]: unknown;
}

export interface ConversationPartner {
  id: Id;
  user?: string;
  name?: string;
  avatar?: string;
  lastMessage?: string;
  time?: string;
  unread?: number;
  [key: string]: unknown;
}
