import type { Id } from "./common";

export interface NotificationItem {
  id?: Id;
  postId?: Id;
  originPostIdUser?: Id;
  idUser?: Id;
  type?: string;
  message?: string;
  createdAt?: string | number;
  read?: boolean;
  [key: string]: unknown;
}
