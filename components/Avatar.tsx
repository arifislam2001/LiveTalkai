import { getInitials } from "@/lib/formatters";

interface AvatarProps {
  name: string;
  isOnline?: boolean;
  showStatus?: boolean;
  size?: "sm" | "md";
}

/**
 * Circular initials avatar with an optional online/offline presence dot.
 */
export function Avatar({
  name,
  isOnline = false,
  showStatus = false,
  size = "md",
}: AvatarProps) {
  const sizeClasses =
    size === "sm" ? "h-9 w-9 text-xs" : "h-10 w-10 text-xs";

  return (
    <div className="relative shrink-0">
      <div
        className={`flex items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 ${sizeClasses}`}
      >
        {getInitials(name)}
      </div>

      {showStatus && (
        <span
          aria-label={isOnline ? "Online" : "Offline"}
          className={`absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-zinc-900 ${
            isOnline ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-600"
          }`}
        />
      )}
    </div>
  );
}
