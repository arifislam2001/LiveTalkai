"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, MessageCircle, RotateCcw } from "lucide-react";
import { formatDateSeparator, getDateKey } from "@/lib/formatters";
import { CURRENT_USER_ID } from "@/lib/mockData";
import { Message, User } from "@/lib/types";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

interface MessageListProps {
  activeUser: User;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  isTyping: boolean;
  onRetry: () => void;
}

/**
 * Scrollable conversation timeline with date separators, loading skeletons,
 * empty state ("Say hello"), error banner with retry, and auto-scroll.
 */
export function MessageList({
  activeUser,
  messages,
  isLoading,
  error,
  isTyping,
  onRetry,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const previousUserIdRef = useRef<string>(activeUser.id);

  // Auto-scroll to the latest message whenever messages or typing state change
  useEffect(() => {
    const switchedChat = previousUserIdRef.current !== activeUser.id;
    previousUserIdRef.current = activeUser.id;

    bottomRef.current?.scrollIntoView({
      behavior: switchedChat ? "auto" : "smooth",
    });
  }, [activeUser.id, messages.length, isTyping]);

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm rounded-xl border border-red-200 bg-red-50 p-4 text-center dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle className="mx-auto mb-2 h-5 w-5 text-red-600 dark:text-red-400" />
          <p className="text-sm font-medium text-red-800 dark:text-red-200">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        aria-label="Loading messages"
      >
        <div className="flex justify-start">
          <div className="h-14 w-56 animate-pulse rounded-xl bg-zinc-200/80 dark:bg-zinc-800" />
        </div>
        <div className="flex justify-end">
          <div className="h-12 w-48 animate-pulse rounded-xl bg-indigo-200/60 dark:bg-indigo-950/60" />
        </div>
        <div className="flex justify-start">
          <div className="h-16 w-64 animate-pulse rounded-xl bg-zinc-200/80 dark:bg-zinc-800" />
        </div>
        <div className="flex justify-end">
          <div className="h-12 w-40 animate-pulse rounded-xl bg-indigo-200/60 dark:bg-indigo-950/60" />
        </div>
      </div>
    );
  }

  if (messages.length === 0 && !isTyping) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-white text-indigo-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-indigo-400">
          <MessageCircle className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Say hello
        </p>
        <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
          Start a conversation with {activeUser.name} by sending a message
          below.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-2.5">
        {messages.map((msg, index) => {
          const prev = index > 0 ? messages[index - 1] : null;
          const showDateSeparator =
            !prev || getDateKey(prev.timestamp) !== getDateKey(msg.timestamp);

          return (
            <div key={msg.id} className="space-y-2.5">
              {showDateSeparator && (
                <div className="my-3 flex items-center justify-center">
                  <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    {formatDateSeparator(msg.timestamp)}
                  </span>
                </div>
              )}

              <MessageBubble
                message={msg}
                isMine={msg.senderId === CURRENT_USER_ID}
              />
            </div>
          );
        })}

        {isTyping && <TypingIndicator name={activeUser.name} />}

        {/* Invisible anchor used by auto-scroll */}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
