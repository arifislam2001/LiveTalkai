"use client";

import { formatSidebarTime } from "@/lib/formatters";
import { User } from "@/lib/types";
import { Avatar } from "./Avatar";

interface UserItemProps {
  user: User;
  isActive: boolean;
  onSelect: (userId: string) => void;
}

/**
 * Single contact row in the left sidebar.
 */
export function UserItem({ user, isActive, onSelect }: UserItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(user.id)}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
        isActive
          ? "bg-indigo-50 dark:bg-indigo-950/45"
          : "hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60"
      }`}
    >
      <Avatar name={user.name} isOnline={user.isOnline} showStatus />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate text-sm font-medium ${
              isActive
                ? "text-indigo-950 dark:text-indigo-100"
                : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {user.name}
          </span>
          <span className="shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
            {formatSidebarTime(user.lastMessageTime)}
          </span>
        </div>

        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
            {user.lastMessage ?? "Start a conversation"}
          </p>

          {user.unreadCount > 0 && (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[11px] font-medium text-white">
              {user.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
