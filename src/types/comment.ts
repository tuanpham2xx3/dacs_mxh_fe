import type { Id } from "./common";
import type { User } from "./user";

export interface Comment {
  id?: Id;
  commentId?: Id;
  postId?: Id;
  idUser?: Id;
  content?: string;
  text?: string;
  media?: string[];
  createdAt?: string | number;
  user?: User;
  replies?: Comment[];
  [key: string]: unknown;
}
