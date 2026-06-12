import type { Id } from "./common";
import type { ApiResponse } from "./api";
import type { ChatMessage } from "./chat";
import type { Comment } from "./comment";
import type { NotificationItem } from "./notification";
import type { GroupedLikes, Post } from "./post";

export type ChatSendPayload = {
  senderId: Id;
  receiverId: Id;
  message?: string;
  type?: "text" | "file" | "call_event";
  file?: {
    name: string;
    type?: string;
    size?: number;
    data: string;
  };
};

export type CallSignalPayload = {
  fromUserId: Id;
  toUserId: Id;
  callId?: string;
  callType?: "audio" | "video";
  callerName?: string;
  callerAvatar?: string;
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
};

export interface ServerToClientEvents {
  "chat:message": (payload: { message: ChatMessage }) => void;
  "chat:error": (payload: { success?: boolean; message?: string; error?: string }) => void;
  "call:offer": (payload: CallSignalPayload) => void;
  "call:answer": (payload: CallSignalPayload) => void;
  "call:ice-candidate": (payload: CallSignalPayload) => void;
  "call:end": (payload: CallSignalPayload) => void;
  notification: (notification: NotificationItem) => void;
  notifications: (payload: { notifications: NotificationItem[] }) => void;
  notificationsList: (payload: NotificationItem[]) => void;
  newNotification: (notification: NotificationItem) => void;
  receiveNewPost: (payload: { post: Post }) => void;
  postShared: (payload: {
    postId: Id;
    shareCount: number;
    success?: boolean;
    error?: string;
    idUserShare?: Id;
  }) => void;
  postError: (payload: { success?: boolean; message?: string; error?: string }) => void;
  receiveReaction: (payload: {
    postId: Id;
    groupedLikes: GroupedLikes;
  }) => void;
  reactionSuccess: (payload: {
    postId: Id;
    emoji: string;
    updatedLikes?: Record<string, number>;
  }) => void;
  receiveComment: (payload: { newComment: Comment }) => void;
  receiveReplyToComment: (payload: { commentId: Id; newReply: Comment }) => void;
  receiveReplyToReply: (payload: { replyId: Id; newReply: Comment }) => void;
  receiveCommentsList: (payload: Comment[] | { postId?: Id; comments: Comment[] }) => void;
  commentsError: (payload: { postId?: Id; success?: boolean; message?: string; error?: string }) => void;
  commentError: (payload: { success?: boolean; message?: string; error?: string }) => void;
  replyError: (payload: { success?: boolean; message?: string; error?: string }) => void;
  revokeShareSuccess: (payload: { shareId: Id }) => void;
  shareRevoked: (payload: { shareId: Id }) => void;
  getOnlineUsers: (users: Id[]) => void;
  userConnected: (userId: Id) => void;
  userDisconnected: (userId: Id) => void;
}

export interface ClientToServerEvents {
  register: (userId: Id) => void;
  "chat:send": (
    payload: ChatSendPayload,
    callback: (response: ApiResponse<ChatMessage> | null) => void
  ) => void;
  "call:offer": (payload: CallSignalPayload) => void;
  "call:answer": (payload: CallSignalPayload) => void;
  "call:ice-candidate": (payload: CallSignalPayload) => void;
  "call:end": (payload: CallSignalPayload) => void;
  joinNotificationRoom: (payload: { userId: Id }) => void;
  leaveNotificationRoom: () => void;
  getNotifications: (payload: { idUser: Id }) => void;
  newPost: (payload: unknown) => void;
  sharePost: (payload: {
    postId: Id;
    idUser: Id;
    shareText: string;
    visibility?: "public" | "friends" | "private";
  }) => void;
  newReaction: (payload: { postId: Id; emoji: string; idUser: Id }) => void;
  newComment: (payload: { comment: Comment }) => void;
  replyComment: (payload: unknown) => void;
  replyToReply: (payload: unknown) => void;
  getCommentsAll: (payload: { postId: Id }) => void;
  userConnected: (userId: Id) => void;
  userDisconnected: (userId: Id) => void;
}
