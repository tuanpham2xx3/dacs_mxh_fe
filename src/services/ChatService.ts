import { getDatabase, onValue, push, ref } from "firebase/database";
import app from "../config/firebaseConfig";
import { isMockMode } from "../mocks/config";
import { mockChatMessages } from "../mocks/data";
import type { ChatMessage, Id } from "../types";

const db = getDatabase(app);
const mockChatSubscribers = new Set<(messages: ChatMessage[]) => void>();

const notifyMockChatSubscribers = (): void => {
  mockChatSubscribers.forEach((callback) => callback([...mockChatMessages]));
};

const generateRoomId = (userId1: Id, userId2: Id): string => {
  const sortedIds = [String(userId1), String(userId2)].sort();
  return `${sortedIds[0]}_${sortedIds[1]}`;
};

const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = (error) => reject(error);
  });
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

  const roomId = generateRoomId(senderId, receiverId);
  const chatRef = ref(db, `chats/${roomId}`);

  let fileData: string | null = null;
  let fileInfo: ChatMessage["fileInfo"] = null;

  if (file) {
    fileData = await convertFileToBase64(file);
    fileInfo = {
      name: file.name,
      type: file.type,
      size: file.size,
    };
  }

  await push(chatRef, {
    senderId,
    message: message || "",
    fileData,
    fileInfo,
    timestamp: Date.now(),
    type: file ? "file" : "text",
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

  const roomId = generateRoomId(userId1, userId2);
  const chatRef = ref(db, `chats/${roomId}`);

  const unsubscribe = onValue(chatRef, (snapshot) => {
    const messages: ChatMessage[] = [];

    snapshot.forEach((childSnapshot) => {
      const message = childSnapshot.val() as ChatMessage;

      messages.push({
        ...message,
        id: childSnapshot.key ?? undefined,
      });
    });

    callback(messages);
  });

  return unsubscribe;
};
