import type {
  ChatMessage,
  Friend,
  FriendCount,
  FriendRequest,
  NotificationItem,
  PostFeedMap,
  User,
} from "../types";

export const mockUser: User = {
  idUser: "1",
  username: "mock.user",
  fullName: "Người dùng Mock",
  email: "mock@example.com",
  avatar: "https://api.dicebear.com/6.x/avataaars/svg?seed=mock-user",
  photos: 12,
  likes: 248,
};

export const mockFriends: Friend[] = [
  {
    idUser: "2",
    id: "2",
    username: "linh.dev",
    fullName: "Nguyễn Linh",
    name: "Nguyễn Linh",
    avatar: "https://api.dicebear.com/6.x/avataaars/svg?seed=linh",
    mutual_friends_count: 4,
  },
  {
    idUser: "3",
    id: "3",
    username: "minh.ui",
    fullName: "Trần Minh",
    name: "Trần Minh",
    avatar: "https://api.dicebear.com/6.x/avataaars/svg?seed=minh",
    mutual_friends_count: 2,
  },
  {
    idUser: "4",
    id: "4",
    username: "han.chat",
    fullName: "Lê Hân",
    name: "Lê Hân",
    avatar: "https://api.dicebear.com/6.x/avataaars/svg?seed=han",
    mutual_friends_count: 6,
  },
];

export const mockFriendRequests: FriendRequest[] = [
  {
    idUser: "5",
    requester_id: "5",
    fullName: "Phạm Anh",
    avatar: "https://api.dicebear.com/6.x/avataaars/svg?seed=anh",
    mutualFriends: 3,
  },
];

export const mockFriendCount: FriendCount = {
  count: mockFriends.length,
};

export const mockPosts: PostFeedMap = {
  "mock-post-1": {
    post: {
      postId: "mock-post-1",
      idUser: "2",
      text: "Đây là bài viết mock đầu tiên. Frontend đang chạy không cần backend.",
      textColor: "#ffffff",
      backgroundColor: "#18181b",
      comments: [],
      createdAt: Date.now() - 1000 * 60 * 18,
      shares: 2,
    },
    groupedLikes: {
      "👍": ["1", "3"],
      "❤️": ["4"],
    },
    commentCount: 2,
    infoUserList: {
      "2": mockFriends[0] as User,
    },
  },
  "mock-post-2": {
    post: {
      postId: "mock-post-2",
      idUser: "1",
      text: "Mock mode đã sẵn sàng: có feed, bạn bè, thông báo, chat và socket giả lập.",
      textColor: "#ffffff",
      backgroundColor: "#27272a",
      comments: [],
      createdAt: Date.now() - 1000 * 60 * 45,
      shares: 1,
    },
    groupedLikes: {
      "🔥": ["2"],
    },
    commentCount: 1,
    infoUserList: {
      "1": mockUser,
    },
  },
};

export const mockNotifications: NotificationItem[] = [
  {
    id: "mock-notification-1",
    postId: "mock-post-1",
    originPostIdUser: "1",
    type: "postLiked",
    message: "Nguyễn Linh đã thích bài viết của bạn",
    createdAt: Date.now() - 1000 * 60 * 3,
    read: false,
  },
  {
    id: "mock-notification-2",
    postId: "mock-post-2",
    originPostIdUser: "1",
    type: "postComment",
    message: "Trần Minh đã bình luận về bài viết của bạn",
    createdAt: Date.now() - 1000 * 60 * 12,
    read: false,
  },
];

export const mockComments = [
  {
    commentId: "mock-comment-1",
    postId: "mock-post-1",
    idUser: "3",
    text: "Bình luận mock đầu tiên.",
    timestamp: Date.now() - 1000 * 60 * 7,
    user: [mockFriends[1]],
    replies: [],
  },
];

export const mockChatMessages: ChatMessage[] = [
  {
    id: "mock-chat-1",
    senderId: "2",
    message: "Chào bạn, đây là tin nhắn mock.",
    timestamp: Date.now() - 1000 * 60 * 9,
    type: "text",
  },
  {
    id: "mock-chat-2",
    senderId: "1",
    message: "Frontend đang chạy bằng mock data.",
    timestamp: Date.now() - 1000 * 60 * 5,
    type: "text",
  },
];
