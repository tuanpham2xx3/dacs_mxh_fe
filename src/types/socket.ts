import type { Id } from "./common";
import type { Comment } from "./comment";
import type { NotificationItem } from "./notification";
import type { GroupedLikes, Post } from "./post";

export interface ServerToClientEvents {
  notification: (notification: NotificationItem) => void;
  notifications: (payload: { notifications: NotificationItem[] }) => void;
  receiveNewPost: (payload: { post: Post }) => void;
  postShared: (payload: {
    postId: Id;
    shareCount: number;
    success?: boolean;
    error?: string;
    idUserShare?: Id;
  }) => void;
  receiveReaction: (payload: {
    postId: Id;
    groupedLikes: GroupedLikes;
  }) => void;
  receiveComment: (payload: { newComment: Comment }) => void;
  receiveReplyToComment: (payload: { commentId: Id; newReply: Comment }) => void;
  receiveReplyToReply: (payload: { replyId: Id; newReply: Comment }) => void;
  receiveCommentsList: (payload: Comment[] | { comments: Comment[] }) => void;
  getOnlineUsers: (users: Id[]) => void;
  userConnected: (userId: Id) => void;
  userDisconnected: (userId: Id) => void;
}

export interface ClientToServerEvents {
  register: (userId: Id) => void;
  joinNotificationRoom: (payload: { userId: Id }) => void;
  leaveNotificationRoom: () => void;
  getNotifications: (payload: { idUser: Id }) => void;
  newPost: (payload: unknown) => void;
  sharePost: (payload: { postId: Id; idUser: Id; shareText: string }) => void;
  newReaction: (payload: { postId: Id; emoji: string; idUser: Id }) => void;
  newComment: (payload: { comment: Comment }) => void;
  replyComment: (payload: unknown) => void;
  replyToReply: (payload: unknown) => void;
  getCommentsAll: (payload: { postId: Id }) => void;
  userConnected: (userId: Id) => void;
  userDisconnected: (userId: Id) => void;
}
