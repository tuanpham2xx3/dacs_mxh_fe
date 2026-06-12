import type { Id } from "./common";

export interface User {
  idUser: Id;
  username?: string;
  fullName?: string;
  email?: string;
  avatar?: string;
  background?: string;
  nickname?: string;
  birthday?: string;
  residence?: string;
  education?: string;
  workplace?: string;
  website?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | string;
  friendStatus?: string;
  friendCount?: number;
  follow?: number;
  introVisibility?: "public" | "friends" | "private";
  friendsVisibility?: "public" | "friends" | "private";
  photosVisibility?: "public" | "friends" | "private";
  isOwner?: boolean;
  isFriend?: boolean;
  canViewIntro?: boolean;
  canViewFriends?: boolean;
  canViewPhotos?: boolean;
  photos?: number;
  likes?: number;
  photoCount?: number;
  likeCount?: number;
}

export interface Friend extends Partial<User> {
  id?: Id;
  name?: string;
  mutualFriends?: number;
  mutual_friends_count?: number;
  friendRequestSent?: boolean;
}

export interface FriendRequest extends Friend {
  requester_id: Id;
}

export interface FriendCount {
  count: number;
}
