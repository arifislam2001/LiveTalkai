"use client";

import { useRouter } from "next/navigation";
import {
  AlertCircle,
  LogOut,
  MessageSquare,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { User } from "@/lib/types";
import { useApp } from "./Providers";
import { ThemeToggle } from "./ThemeToggle";
import { UserItem } from "./UserItem";

interface SidebarProps {
  users: User[];
  selectedUserId: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  onSearchChange: (value: string) => void;
  onSelectUser: (userId: string) => void;
  onRetry: () => void;
}

/**
 * Left sidebar containing the brand header, search input, and user list.
 * Supports loading skeletons, empty search results, and an error banner with retry.
 */
export function Sidebar({
  users,
  selectedUserId,
  searchQuery,
  isLoading,
  error,
  onSearchChange,
  onSelectUser,
  onRetry,
}: SidebarProps) {
  const router = useRouter();
  const { user: currentUser, logout } = useApp();

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 md:w-80 lg:w-88">
      {/* Top header */}
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Adda
            </h1>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {currentUser.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search people..."
            aria-label="Search contacts"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pr-9 pl-9 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-indigo-500 dark:focus:bg-zinc-900"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Contact list / loading / error / empty search states */}
      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {error ? (
          <div className="m-2 rounded-xl border border-red-200 bg-red-50 p-3.5 dark:border-red-900/50 dark:bg-red-950/30">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <div className="flex-1">
                <p className="text-xs font-medium text-red-800 dark:text-red-200">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-red-700 border border-red-200 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-zinc-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            </div>
          </div>
        ) : isLoading ? (
          <div className="space-y-2 px-1" aria-label="Loading contacts">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5"
              >
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-3 w-4/5 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/70" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Search className="mb-2.5 h-6 w-6 text-zinc-300 dark:text-zinc-600" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              No results for &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Try a different name.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="mt-3 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-0.5">
            {filteredUsers.map((contact) => (
              <UserItem
                key={contact.id}
                user={contact}
                isActive={contact.id === selectedUserId}
                onSelect={onSelectUser}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
