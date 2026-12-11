import {
  CURRENT_USER_ID,
  MOCK_MESSAGES_BY_USER,
  MOCK_REPLIES,
  MOCK_USERS,
} from "./mockData";
import { Message, User } from "./types";

/**
 * Simulated network layer for Adda.
 *
 * Right now every function waits briefly (simulateDelay) and reads/writes
 * in-memory mock data. When you connect a real backend (REST + WebSockets),
 * replace the body of each function without touching your React components.
 */

// In-memory store so sent messages persist while navigating within the session
const usersStore: User[] = MOCK_USERS.map((u) => ({ ...u }));
const messagesStore: Record<string, Message[]> = Object.fromEntries(
  Object.entries(MOCK_MESSAGES_BY_USER).map(([userId, msgs]) => [
    userId,
    msgs.map((m) => ({ ...m })),
  ])
);

/** Small helper to mimic network latency */
export function simulateDelay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Fetch the list of contacts for the sidebar */
export async function getUsers(simulateError = false): Promise<User[]> {
  await simulateDelay(350);
  if (simulateError) {
    throw new Error("Could not load contacts. Check your connection.");
  }
  // Return shallow copies so React state updates stay predictable
  return usersStore.map((u) => ({ ...u }));
}

/** Fetch all messages in a conversation with a given user */
export async function getMessages(
  userId: string,
  simulateError = false
): Promise<Message[]> {
  await simulateDelay(300);
  if (simulateError) {
    throw new Error("Failed to load messages for this chat.");
  }
  const list = messagesStore[userId] ?? [];
  return list.map((m) => ({ ...m }));
}

/** Send a new message to a user and return the created Message object */
export async function sendMessage(
  userId: string,
  text: string
): Promise<Message> {
  const newMessage: Message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    senderId: CURRENT_USER_ID,
    receiverId: userId,
    text: text.trim(),
    timestamp: new Date().toISOString(),
    status: "sent",
  };

  if (!messagesStore[userId]) {
    messagesStore[userId] = [];
  }
  messagesStore[userId].push(newMessage);

  // Update the contact's sidebar preview
  const user = usersStore.find((u) => u.id === userId);
  if (user) {
    user.lastMessage = newMessage.text;
    user.lastMessageTime = newMessage.timestamp;
  }

  return { ...newMessage };
}

/** Generate a mock incoming reply from a contact (used to simulate real-time chat) */
export function createMockReply(userId: string): Message {
  const replyText =
    MOCK_REPLIES[Math.floor(Math.random() * MOCK_REPLIES.length)];

  const replyMessage: Message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    senderId: userId,
    receiverId: CURRENT_USER_ID,
    text: replyText,
    timestamp: new Date().toISOString(),
    status: "delivered",
  };

  if (!messagesStore[userId]) {
    messagesStore[userId] = [];
  }
  messagesStore[userId].push(replyMessage);

  const user = usersStore.find((u) => u.id === userId);
  if (user) {
    user.lastMessage = replyMessage.text;
    user.lastMessageTime = replyMessage.timestamp;
  }

  return { ...replyMessage };
}
