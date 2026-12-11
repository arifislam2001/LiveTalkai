/**
 * Animated typing indicator shown at the bottom of the message list.
 */
interface TypingIndicatorProps {
  name: string;
}

export function TypingIndicator({ name }: TypingIndicatorProps) {
  const firstName = name.trim().split(" ")[0] || name;

  return (
    <div className="flex items-center gap-2.5 py-1">
      <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500 [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-500" />
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {firstName} is typing…
        </span>
      </div>
    </div>
  );
}
