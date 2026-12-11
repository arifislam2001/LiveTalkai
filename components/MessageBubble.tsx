import { Check, CheckCheck } from "lucide-react";
import { formatMessageTime } from "@/lib/formatters";
import { Message } from "@/lib/types";

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
}

/**
 * Renders a single chat bubble with timestamp and delivery status ticks.
 */
export function MessageBubble({ message, isMine }: MessageBubbleProps) {
  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[78%] rounded-xl px-3.5 py-2.5 sm:max-w-[68%] ${
          isMine
            ? "bg-indigo-600 text-white"
            : "border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {message.text}
        </p>

        <div
          className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${
            isMine
              ? "text-indigo-100/90"
              : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          <span>{formatMessageTime(message.timestamp)}</span>

          {isMine && (
            <span
              className="inline-flex items-center"
              aria-label={`Message ${message.status}`}
              title={
                message.status.charAt(0).toUpperCase() +
                message.status.slice(1)
              }
            >
              {message.status === "sent" && (
                <Check className="h-3.5 w-3.5 text-indigo-200/80" />
              )}
              {message.status === "delivered" && (
                <CheckCheck className="h-3.5 w-3.5 text-indigo-200/80" />
              )}
              {message.status === "seen" && (
                <CheckCheck className="h-3.5 w-3.5 text-sky-200" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
