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
  visibility?: "public" | "friends" | "private";
  createdAt?: string | number;
  originalPostId?: Id;
  idUser?: Id;
  originalUser?: {
    fullName?: string;
    avatar?: string;
  };
}

export interface Post {
  postId?: Id;
  idUser: Id;
  text?: string;
  textColor?: string;
  backgroundColor?: string;
  visibility?: "public" | "friends" | "private";
  listFileUrl?: Array<string | MediaFileUrl>;
  mediaUrls?: Array<string | MediaFileUrl>;
  comments?: Comment[];
  createdAt?: string | number;
  sharedAt?: string | number;
  shares?: number;
  toggle?: boolean;
  isShared?: boolean;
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

export interface ProfileMediaItem {
  url: string;
  type: "image" | "video" | "file";
  postId: string;
  createdAt: number;
  source: "post" | "share";
}

export interface ProfileStats {
  photoCount: number;
  likeCount: number;
}
