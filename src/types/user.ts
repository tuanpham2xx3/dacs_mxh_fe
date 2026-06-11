import type { Id } from "./common";

export interface User {
  idUser: Id;
  username?: string;
  fullName?: string;
  email?: string;
  avatar?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | string;
  photos?: number;
  likes?: number;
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
