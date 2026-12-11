export type MessageStatus = "sent" | "delivered" | "seen";

/** The currently logged-in user */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

/** A contact / chat partner shown in the sidebar and chat header */
export interface User {
  id: string;
  name: string;
  email: string;
  /** Whether the user is currently active */
  isOnline: boolean;
  /** ISO timestamp of when the user was last active (used when offline) */
  lastSeen: string;
  /** Preview of the most recent message in this conversation */
  lastMessage?: string;
  /** ISO timestamp of the most recent message */
  lastMessageTime?: string;
  /** Number of unread messages from this user */
  unreadCount: number;
}

/** A single chat message between the current user and a contact */
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  /** ISO timestamp (e.g. "2026-12-01T10:15:00.000Z") */
  timestamp: string;
  status: MessageStatus;
}

/** A conversation with one participant and its messages */
export interface Conversation {
  id: string;
  participant: User;
  messages: Message[];
  unreadCount: number;
}