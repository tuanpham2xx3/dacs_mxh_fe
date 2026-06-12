import { isMockMode } from "../mocks/config";
import { mockChatMessages } from "../mocks/data";
import type { ApiResponse, ChatMessage, ChatSendPayload, Id } from "../types";
import axiosAPI from "./configAxios";
import socket from "./socket";

const mockChatSubscribers = new Set<(messages: ChatMessage[]) => void>();

const notifyMockChatSubscribers = (): void => {
  mockChatSubscribers.forEach((callback) => callback([...mockChatMessages]));
};

const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = (error) => reject(error);
  });
};

const normalizeMessage = (message: ChatMessage): ChatMessage => ({
  ...message,
  fileData: message.fileData || message.fileInfo?.url || null,
});

const isMessageInChat = (
  message: ChatMessage,
  userId1: Id,
  userId2: Id
): boolean => {
  const senderId = String(message.senderId);
  const receiverId = String(message.receiverId ?? "");
  const first = String(userId1);
  const second = String(userId2);

  return (
    (senderId === first && receiverId === second) ||
    (senderId === second && receiverId === first)
  );
};

const loadChatMessages = async (
  userId1: Id,
  userId2: Id
): Promise<ChatMessage[]> => {
  const response = (await axiosAPI.get(
    `/api/conversations/${userId1}/${userId2}/messages?limit=100`
  )) as ApiResponse<ChatMessage[]>;

  return (response.data ?? []).map(normalizeMessage);
};

export const sendMessage = async (
  senderId: Id,
  receiverId: Id,
  message: string,
  file: File | null = null
): Promise<void> => {
  if (isMockMode) {
    mockChatMessages.push({
      id: `mock-chat-${Date.now()}`,
      senderId,
      receiverId,
      message: message || "",
      timestamp: Date.now(),
      type: file ? "file" : "text",
      fileInfo: file
        ? {
            name: file.name,
            type: file.type,
            size: file.size,
          }
        : null,
      fileData: null,
    });
    notifyMockChatSubscribers();
    return;
  }

  let payload: ChatSendPayload = {
    senderId,
    receiverId,
    message: message || "",
  };

  if (file) {
    payload = {
      ...payload,
      file: {
        name: file.name,
        type: file.type,
        size: file.size,
        data: await convertFileToBase64(file),
      },
    };
  }

  socket.emit("register", senderId);

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error("Timed out while sending chat message."));
    }, 10000);

    socket.emit("chat:send", payload, (response) => {
      window.clearTimeout(timeout);

      if (response?.success) {
        resolve();
        return;
      }

      reject(new Error(response?.message || "Could not send chat message."));
    });
  });
};

export const sendCallEvent = async (
  senderId: Id,
  receiverId: Id,
  eventCode: "call_audio_started" | "call_video_started" | "call_ended"
): Promise<void> => {
  if (isMockMode) {
    mockChatMessages.push({
      id: `mock-call-event-${Date.now()}`,
      senderId,
      receiverId,
      message: eventCode,
      timestamp: Date.now(),
      type: "call_event",
      fileInfo: null,
      fileData: null,
    });
    notifyMockChatSubscribers();
    return;
  }

  socket.emit("register", senderId);

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      reject(new Error("Timed out while sending call event."));
    }, 10000);

    socket.emit(
      "chat:send",
      {
        senderId,
        receiverId,
        message: eventCode,
        type: "call_event",
      },
      (response) => {
        window.clearTimeout(timeout);

        if (response?.success) {
          resolve();
          return;
        }

        reject(new Error(response?.message || "Could not send call event."));
      }
    );
  });
};

export const subscribeToChat = (
  userId1: Id,
  userId2: Id,
  callback: (messages: ChatMessage[]) => void
) => {
  if (isMockMode) {
    mockChatSubscribers.add(callback);
    window.setTimeout(() => {
      callback([...mockChatMessages]);
    }, 0);

    return () => {
      mockChatSubscribers.delete(callback);
    };
  }

  socket.emit("register", userId1);

  let messages: ChatMessage[] = [];

  const publish = () => {
    callback([...messages].sort((a, b) => Number(a.timestamp) - Number(b.timestamp)));
  };

  const upsertMessage = (message: ChatMessage) => {
    const normalized = normalizeMessage(message);
    const index = messages.findIndex((item) => String(item.id) === String(normalized.id));

    if (index >= 0) {
      messages[index] = normalized;
    } else {
      messages.push(normalized);
    }

    publish();
  };

  loadChatMessages(userId1, userId2)
    .then((loadedMessages) => {
      messages = loadedMessages;
      publish();
    })
    .catch((error) => {
      console.error("Error loading chat messages:", error);
    });

  const handleSocketMessage = (payload: { message: ChatMessage }) => {
    if (isMessageInChat(payload.message, userId1, userId2)) {
      upsertMessage(payload.message);
    }
  };

  socket.on("chat:message", handleSocketMessage);

  return () => {
    socket.off("chat:message", handleSocketMessage);
  };
};
