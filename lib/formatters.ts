/**
 * Shared formatting helpers for dates, times, and user initials.
 * Keeping these in one place avoids duplicating logic across components.
 */

/** Extract up to 2 uppercase initials from a full name (e.g. "Rakib Hasan" -> "RH") */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Check if two Date objects fall on the same local calendar day */
function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Check if a Date falls on yesterday relative to now */
function isYesterday(date: Date, now: Date): boolean {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return isSameDay(date, yesterday);
}

/** Format time as "12:04 PM" */
export function formatMessageTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Format timestamp for sidebar previews ("12:04 PM", "Yesterday", or "Nov 29") */
export function formatSidebarTime(isoString?: string): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  const now = new Date();

  if (isSameDay(date, now)) {
    return formatMessageTime(isoString);
  }
  if (isYesterday(date, now)) {
    return "Yesterday";
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

/** Format date separator label above message groups ("Today", "Yesterday", or "November 29, 2026") */
export function formatDateSeparator(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();

  if (isSameDay(date, now)) return "Today";
  if (isYesterday(date, now)) return "Yesterday";

  return date.toLocaleDateString([], {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** Format a user's presence text for the chat header */
export function formatLastSeen(isOnline: boolean, lastSeenIso: string): string {
  if (isOnline) return "Online";

  const date = new Date(lastSeenIso);
  const now = new Date();
  const diffMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

  if (diffMinutes < 1) return "Last seen just now";
  if (diffMinutes < 60) return `Last seen ${diffMinutes}m ago`;

  if (isSameDay(date, now)) {
    return `Last seen today at ${formatMessageTime(lastSeenIso)}`;
  }
  if (isYesterday(date, now)) {
    return `Last seen yesterday at ${formatMessageTime(lastSeenIso)}`;
  }
  return `Last seen ${date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  })}`;
}

/** Return a YYYY-MM-DD key so messages can be grouped cleanly by calendar day */
export function getDateKey(isoString: string): string {
  const date = new Date(isoString);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}
