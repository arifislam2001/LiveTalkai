"use client";

import { ArrowLeft } from "lucide-react";
import { formatLastSeen } from "@/lib/formatters";
import { User } from "@/lib/types";
import { Avatar } from "./Avatar";

interface ChatHeaderProps {
  user: User;
  isTyping: boolean;
  onBack: () => void;
}

/**
 * Top bar of the active chat window.
 * Shows a mobile back button, user avatar, name, and online / last seen status.
 */
export function ChatHeader({ user, isTyping, onBack }: ChatHeaderProps) {
  const statusText = isTyping
    ? "typing..."
    : formatLastSeen(user.isOnline, user.lastSeen);

  return (
    <header className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900">
      {/* Back button visible only on mobile screens */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to conversations"
        className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 md:hidden"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <Avatar name={user.name} isOnline={user.isOnline} showStatus />

      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {user.name}
        </h2>
        <p
          className={`truncate text-xs ${
            isTyping || user.isOnline
              ? "text-indigo-600 dark:text-indigo-400"
              : "text-zinc-500 dark:text-zinc-400"
          }`}
        >
          {statusText}
        </p>
      </div>
    </header>
  );
}
