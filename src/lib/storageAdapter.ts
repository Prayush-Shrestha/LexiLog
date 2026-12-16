import type { JournalEntry, PurposeMode, WordBankItem } from "@/types/journal";

export const STORAGE_KEYS = {
  purpose: "lexilog_purpose_v1",
  entries: "lexilog_entries_v1",
  wordBank: "lexilog_wordbank_v1",
  apiKey: "lexilog_gemini_api_key",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isPurposeMode(value: unknown): value is PurposeMode {
  return value === "journal" || value === "business" || value === "study";
}

export function loadPurpose(): PurposeMode | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.purpose);
    return isPurposeMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function savePurpose(mode: PurposeMode): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.purpose, mode);
  } catch {
    // ignore storage quota errors
  }
}

export function loadEntries(): Record<string, JournalEntry> | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.entries);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, JournalEntry>;
    if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveEntries(entries: Record<string, JournalEntry>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

export function loadWordBank(): WordBankItem[] | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.wordBank);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WordBankItem[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveWordBank(items: WordBankItem[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.wordBank, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function loadApiKey(): string {
  if (!isBrowser()) return "";
  try {
    return window.localStorage.getItem(STORAGE_KEYS.apiKey) ?? "";
  } catch {
    return "";
  }
}

export function saveApiKey(key: string): void {
  if (!isBrowser()) return;
  try {
    if (key.trim()) {
      window.localStorage.setItem(STORAGE_KEYS.apiKey, key.trim());
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.apiKey);
    }
  } catch {
    // ignore storage quota errors
  }
}
