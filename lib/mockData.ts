import { AuthUser, Conversation, Message, User } from "./types";

/**
 * ID used to identify the currently logged-in user in mock messages.
 * When you add a real backend, this will come from your auth session.
 */
export const CURRENT_USER_ID = "me";

/** ID of the AI assistant contact */
export const AI_USER_ID = "user-ai";

export const DEFAULT_AUTH_USER: AuthUser = {
  id: CURRENT_USER_ID,
  name: "Arif Rahman",
  email: "arif@adda.app",
};

/** Helper to create an ISO timestamp relative to now (in minutes) */
function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

/** Helper to create an ISO timestamp from yesterday */
function yesterdayAt(hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

/** Mock contacts shown in the sidebar */
export const MOCK_USERS: User[] = [
  {
    id: AI_USER_ID,
    name: "Adda AI",
    email: "ai@adda.app",
    isOnline: true,
    lastSeen: minutesAgo(0),
    lastMessage: "Ask me anything!",
    lastMessageTime: minutesAgo(0),
    unreadCount: 0,
  },
  {
    id: "user-rakib",
    name: "Rakib Hasan",
    email: "rakib@adda.app",
    isOnline: true,
    lastSeen: minutesAgo(0),
    lastMessage: "Let me know once you push the latest build.",
    lastMessageTime: minutesAgo(4),
    unreadCount: 2,
  },
  {
    id: "user-nadia",
    name: "Nadia Islam",
    email: "nadia@adda.app",
    isOnline: true,
    lastSeen: minutesAgo(1),
    lastMessage: "The new spacing looks super clean!",
    lastMessageTime: minutesAgo(28),
    unreadCount: 0,
  },
  {
    id: "user-tanvir",
    name: "Tanvir Ahmed",
    email: "tanvir@adda.app",
    isOnline: false,
    lastSeen: minutesAgo(45),
    lastMessage: "Can we review the API contract tomorrow morning?",
    lastMessageTime: minutesAgo(52),
    unreadCount: 1,
  },
  {
    id: "user-farhana",
    name: "Farhana Kabir",
    email: "farhana@adda.app",
    isOnline: false,
    lastSeen: yesterdayAt(21, 15),
    lastMessage: "Thanks! Talk soon.",
    lastMessageTime: yesterdayAt(21, 10),
    unreadCount: 0,
  },
  {
    id: "user-sajid",
    name: "Sajid Chowdhury",
    email: "sajid@adda.app",
    isOnline: true,
    lastSeen: minutesAgo(0),
    lastMessage: "Are we still on for coffee at 5?",
    lastMessageTime: yesterdayAt(16, 40),
    unreadCount: 0,
  },
  {
    id: "user-meher",
    name: "Meher Afroze",
    email: "meher@adda.app",
    isOnline: false,
    lastSeen: yesterdayAt(11, 5),
    // No messages yet — great for testing the "Say hello" empty chat state
    unreadCount: 0,
  },
];

/** Initial mock message history keyed by contact userId */
export const MOCK_MESSAGES_BY_USER: Record<string, Message[]> = {
  "user-ai": [],
  "user-rakib": [
    {
      id: "msg-1",
      senderId: "user-rakib",
      receiverId: CURRENT_USER_ID,
      text: "Hey! Did you get a chance to check the design notes?",
      timestamp: yesterdayAt(18, 20),
      status: "seen",
    },
    {
      id: "msg-2",
      senderId: CURRENT_USER_ID,
      receiverId: "user-rakib",
      text: "Yes, just went through them. Starting the Adda UI today.",
      timestamp: yesterdayAt(18, 24),
      status: "seen",
    },
    {
      id: "msg-3",
      senderId: "user-rakib",
      receiverId: CURRENT_USER_ID,
      text: "Awesome! Keep it minimal with lots of breathing room.",
      timestamp: minutesAgo(14),
      status: "seen",
    },
    {
      id: "msg-4",
      senderId: "user-rakib",
      receiverId: CURRENT_USER_ID,
      text: "Let me know once you push the latest build.",
      timestamp: minutesAgo(4),
      status: "delivered",
    },
  ],
  "user-nadia": [
    {
      id: "msg-5",
      senderId: CURRENT_USER_ID,
      receiverId: "user-nadia",
      text: "Just updated the color palette to indigo.",
      timestamp: minutesAgo(35),
      status: "seen",
    },
    {
      id: "msg-6",
      senderId: "user-nadia",
      receiverId: CURRENT_USER_ID,
      text: "The new spacing looks super clean!",
      timestamp: minutesAgo(28),
      status: "seen",
    },
  ],
  "user-tanvir": [
    {
      id: "msg-7",
      senderId: "user-tanvir",
      receiverId: CURRENT_USER_ID,
      text: "Can we review the API contract tomorrow morning?",
      timestamp: minutesAgo(52),
      status: "delivered",
    },
  ],
  "user-farhana": [
    {
      id: "msg-8",
      senderId: CURRENT_USER_ID,
      receiverId: "user-farhana",
      text: "Sent over the doc link on email.",
      timestamp: yesterdayAt(21, 5),
      status: "seen",
    },
    {
      id: "msg-9",
      senderId: "user-farhana",
      receiverId: CURRENT_USER_ID,
      text: "Thanks! Talk soon.",
      timestamp: yesterdayAt(21, 10),
      status: "seen",
    },
  ],
  "user-sajid": [
    {
      id: "msg-10",
      senderId: "user-sajid",
      receiverId: CURRENT_USER_ID,
      text: "Are we still on for coffee at 5?",
      timestamp: yesterdayAt(16, 40),
      status: "seen",
    },
  ],
  "user-meher": [],
};

/** Helper to assemble full Conversation objects when needed */
export const MOCK_CONVERSATIONS: Conversation[] = MOCK_USERS.map((user) => ({
  id: `conv-${user.id}`,
  participant: user,
  messages: MOCK_MESSAGES_BY_USER[user.id] ?? [],
  unreadCount: user.unreadCount,
}));

/** Canned replies used to simulate real-time responses in the UI */
export const MOCK_REPLIES: string[] = [
  "Got it, sounds good!",
  "Makes sense. Let me check on my end and get back to you.",
  "Nice, that actually works really well.",
  "Sure thing — give me two minutes.",
  "Agreed! Let's go with that approach.",
];