import type { Id } from "./common";
import type { Comment } from "./comment";
import type { User } from "./user";

export interface MediaFileUrl {
  url?: string;
  type?: string;
  name?: string;
}

export interface SharedPostContent {
  text?: string;
  textColor?: string;
  backgroundColor?: string;
  listFileUrl?: Array<string | MediaFileUrl>;
  createdAt?: string | number;
  idUser?: Id;
}

export interface Post {
  postId?: Id;
  idUser: Id;
  text?: string;
  textColor?: string;
  backgroundColor?: string;
  listFileUrl?: Array<string | MediaFileUrl>;
  comments?: Comment[];
  createdAt?: string | number;
  shares?: number;
  toggle?: boolean;
  sharedPostContent?: SharedPostContent;
  [key: string]: unknown;
}

export type GroupedLikes = Record<string, Id[]>;

export interface PostFeedItem {
  post: Post;
  groupedLikes?: GroupedLikes;
  commentCount?: number;
  infoUserList: Record<string, User>;
}

export type PostFeedMap = Record<string, PostFeedItem>;
