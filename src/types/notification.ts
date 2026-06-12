import type { Id } from "./common";

export interface NotificationItem {
  id?: Id;
  postId?: Id;
  originPostIdUser?: Id;
  senderId?: Id;
  recipientId?: Id;
  relatedId?: Id;
  idUser?: Id;
  type?: string;
  message?: string;
  createdAt?: string | number;
  timestamp?: string | number;
  read?: boolean;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}
