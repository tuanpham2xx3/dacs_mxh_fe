import {
  mockComments,
  mockNotifications,
  mockUser,
} from "./data";

type Handler = (...args: any[]) => void;

class MockSocket {
  connected = true;
  id = "mock-socket";
  private handlers = new Map<string, Set<Handler>>();
  private groupedLikes: Record<string, any[]> = {};

  on(eventName: string, handler: Handler): this {
    const handlers = this.handlers.get(eventName) ?? new Set<Handler>();
    handlers.add(handler);
    this.handlers.set(eventName, handlers);
    return this;
  }

  off(eventName: string, handler?: Handler): this {
    if (!handler) {
      this.handlers.delete(eventName);
      return this;
    }

    this.handlers.get(eventName)?.delete(handler);
    return this;
  }

  emit(eventName: string, payload?: any): this {
    window.setTimeout(() => this.handleEmit(eventName, payload), 0);
    return this;
  }

  disconnect(): this {
    this.connected = false;
    return this;
  }

  private dispatch(eventName: string, payload?: any): void {
    this.handlers.get(eventName)?.forEach((handler) => handler(payload));
  }

  private handleEmit(eventName: string, payload?: any): void {
    switch (eventName) {
      case "register":
      case "userConnected": {
        this.dispatch("userConnected", payload);
        this.dispatch("getOnlineUsers", ["1", "2", "3"]);
        break;
      }
      case "userDisconnected": {
        this.dispatch("userDisconnected", payload);
        break;
      }
      case "getNotifications": {
        this.dispatch("notifications", { notifications: mockNotifications });
        break;
      }
      case "newPost": {
        const post = payload?.post;
        if (!post) break;

        this.dispatch("receiveNewPost", {
          post: {
            ...post,
            groupedLikes: [],
            commentCount: 0,
          },
        });
        this.dispatch("notification", {
          id: `mock-notification-${Date.now()}`,
          originPostIdUser: post.idUser,
          postId: post.postId,
          type: "newPost",
          message: "Mock socket received a new post",
          createdAt: Date.now(),
        });
        break;
      }
      case "newReaction": {
        const { postId, emoji, idUser } = payload || {};
        if (!postId || !emoji || !idUser) break;

        const current = this.groupedLikes[emoji] ?? [];
        this.groupedLikes = {
          ...this.groupedLikes,
          [emoji]: Array.from(new Set([...current, idUser])),
        };
        this.dispatch("receiveReaction", {
          postId,
          groupedLikes: this.groupedLikes,
        });
        break;
      }
      case "sharePost": {
        this.dispatch("postShared", {
          postId: payload?.postId,
          shareCount: 1,
          success: true,
          idUserShare: payload?.idUser,
        });
        break;
      }
      case "getCommentsAll": {
        this.dispatch("receiveCommentsList", mockComments);
        break;
      }
      case "newComment": {
        const comment = payload?.comment;
        if (comment) {
          this.dispatch("receiveComment", {
            newComment: {
              ...comment,
              commentId: `mock-comment-${Date.now()}`,
              timestamp: Date.now(),
              user: [mockUser],
              replies: [],
            },
          });
        }
        break;
      }
      case "replyComment": {
        this.dispatch("receiveReplyToComment", {
          commentId: payload?.commentId,
          newReply: {
            ...payload?.replyData,
            replyId: `mock-reply-${Date.now()}`,
            timestamp: Date.now(),
            user: [mockUser],
            replies: [],
          },
        });
        break;
      }
      case "replyToReply": {
        this.dispatch("receiveReplyToReply", {
          replyId: payload?.replyId,
          newReply: {
            ...payload?.replyData,
            replyId: `mock-reply-${Date.now()}`,
            timestamp: Date.now(),
            user: [mockUser],
            replies: [],
          },
        });
        break;
      }
      default:
        break;
    }
  }
}

const mockSocket = new MockSocket();

export default mockSocket;
