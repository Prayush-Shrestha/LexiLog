import type { JournalEntry, PurposeMode } from "@/types/journal";

/**
 * Formats a Date object as YYYY-MM-DD in the user's local timezone.
 * Avoids UTC off-by-one shifts caused by toISOString().
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Safely parses YYYY-MM-DD into a local noon Date to avoid DST shifts.
 */
export function parseDateKey(dateKey: string): Date {
  const parts = dateKey.split("-").map(Number);
  const year = parts[0] ?? new Date().getFullYear();
  const month = (parts[1] ?? 1) - 1;
  const day = parts[2] ?? 1;
  return new Date(year, month, day, 12, 0, 0, 0);
}

/**
 * Adds or subtracts whole calendar days from a YYYY-MM-DD string.
 */
export function addDays(dateKey: string, delta: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + delta);
  return formatDateKey(date);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getYesterdayKey(): string {
  return addDays(getTodayKey(), -1);
}

export function getTomorrowKey(): string {
  return addDays(getTodayKey(), 1);
}

export function formatDisplayDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatWeekdayShort(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
  });
}

export function getRelativeDayLabel(dateKey: string): string | null {
  const today = getTodayKey();
  if (dateKey === today) return "Today";
  if (dateKey === addDays(today, -1)) return "Yesterday";
  if (dateKey === addDays(today, 1)) return "Tomorrow";
  return null;
}

/**
 * Finds the nearest saved entry strictly before `targetDate` (prefers same purpose mode,
 * falls back to any saved entry before `targetDate`).
 */
export function findNearestPreviousEntry(
  entries: Record<string, JournalEntry>,
  targetDate: string,
  purposeMode?: PurposeMode
): JournalEntry | null {
  const allEarlier = Object.values(entries)
    .filter((entry) => entry.date < targetDate && entry.rawText.trim().length > 0)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (purposeMode) {
    const sameMode = allEarlier.find((e) => e.purposeMode === purposeMode);
    if (sameMode) return sameMode;
  }

  return allEarlier[0] ?? null;
}

/**
 * Calculates consecutive writing streak ending today or yesterday.
 */
export function calculateStreak(entries: Record<string, JournalEntry>): number {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  const hasEntry = (key: string): boolean => {
    const entry = entries[key];
    return Boolean(entry && entry.rawText.trim().length > 0);
  };

  let cursor = hasEntry(today) ? today : hasEntry(yesterday) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (cursor && hasEntry(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function countSentences(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return Math.max(parts.length, 1);
}
