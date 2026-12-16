import { analyzeOffline } from "@/lib/offlineAnalyzer";
import { createSeedEntriesForMode, createSeedWordBank } from "@/lib/seedData";
import type {
  AnalyzeRequestPayload,
  AnalyzeResponse,
  BackendStatus,
  JournalEntry,
  PurposeMode,
  ThemeMode,
  WordBankItem,
} from "@/types/journal";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8000"
).replace(/\/$/, "");

const KEYS = {
  purpose: "lexilog_purpose_v1",
  theme: "lexilog_theme_v1",
  entries: "lexilog_entries_v1",
  wordBank: "lexilog_wordbank_v1",
  apiKey: "lexilog_gemini_api_key",
} as const;

function hasStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isPurposeMode(val: unknown): val is PurposeMode {
  return val === "journal" || val === "business" || val === "study";
}

export function loadLocalPurpose(): PurposeMode {
  if (!hasStorage()) return "journal";
  try {
    const raw = window.localStorage.getItem(KEYS.purpose);
    return isPurposeMode(raw) ? raw : "journal";
  } catch {
    return "journal";
  }
}

export function saveLocalPurpose(mode: PurposeMode): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.purpose, mode);
  } catch {
    // ignore storage errors
  }
}

export function loadLocalTheme(): ThemeMode {
  if (!hasStorage()) return "sage";
  try {
    const raw = window.localStorage.getItem(KEYS.theme);
    return raw === "midnight" ? "midnight" : "sage";
  } catch {
    return "sage";
  }
}

export function saveLocalTheme(theme: ThemeMode): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore storage errors
  }
}

export function loadLocalApiKey(): string {
  if (!hasStorage()) return "";
  try {
    return window.localStorage.getItem(KEYS.apiKey) ?? "";
  } catch {
    return "";
  }
}

export function saveLocalApiKey(key: string): void {
  if (!hasStorage()) return;
  try {
    if (key.trim()) {
      window.localStorage.setItem(KEYS.apiKey, key.trim());
    } else {
      window.localStorage.removeItem(KEYS.apiKey);
    }
  } catch {
    // ignore storage errors
  }
}

function loadLocalEntries(fallbackMode: PurposeMode): Record<string, JournalEntry> {
  if (!hasStorage()) return createSeedEntriesForMode(fallbackMode);
  try {
    const raw = window.localStorage.getItem(KEYS.entries);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, JournalEntry>;
      if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch {
    // fall through to seed
  }
  return createSeedEntriesForMode(fallbackMode);
}

function saveLocalEntries(entries: Record<string, JournalEntry>): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.entries, JSON.stringify(entries));
  } catch {
    // ignore quota errors
  }
}

function loadLocalWordBank(fallbackMode: PurposeMode): WordBankItem[] {
  if (!hasStorage()) return createSeedWordBank(fallbackMode);
  try {
    const raw = window.localStorage.getItem(KEYS.wordBank);
    if (raw) {
      const parsed = JSON.parse(raw) as WordBankItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fall through to seed
  }
  return createSeedWordBank(fallbackMode);
}

function saveLocalWordBank(items: WordBankItem[]): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(KEYS.wordBank, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 12000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export interface InitialWorkspacePayload {
  purposeMode: PurposeMode;
  entries: Record<string, JournalEntry>;
  wordBank: WordBankItem[];
  backendStatus: BackendStatus;
}

/**
 * Loads entries and word bank from FastAPI backend if reachable,
 * falling back gracefully to localStorage + 4-day seed data if offline.
 */
export async function fetchInitialWorkspace(): Promise<InitialWorkspacePayload> {
  const purposeMode = loadLocalPurpose();
  const localEntries = loadLocalEntries(purposeMode);
  const localWords = loadLocalWordBank(purposeMode);

  try {
    const [entriesRes, wordsRes] = await Promise.all([
      fetchWithTimeout(`${API_BASE}/api/entries`, {}, 3500),
      fetchWithTimeout(`${API_BASE}/api/wordbank`, {}, 3500),
    ]);

    if (!entriesRes.ok || !wordsRes.ok) {
      throw new Error("Backend returned non-OK status");
    }

    const remoteEntriesList = (await entriesRes.json()) as JournalEntry[];
    const remoteWords = (await wordsRes.json()) as WordBankItem[];

    const entries: Record<string, JournalEntry> =
      remoteEntriesList.length > 0
        ? Object.fromEntries(remoteEntriesList.map((e) => [e.date, e]))
        : localEntries;

    const wordBank = remoteWords.length > 0 ? remoteWords : localWords;

    saveLocalEntries(entries);
    saveLocalWordBank(wordBank);

    return {
      purposeMode,
      entries,
      wordBank,
      backendStatus: "online",
    };
  } catch {
    return {
      purposeMode,
      entries: localEntries,
      wordBank: localWords,
      backendStatus: "offline",
    };
  }
}

/**
 * Calls FastAPI POST /api/analyze (forwarding optional x-gemini-api-key header).
 * Falls back cleanly to the deterministic client offline analyzer if FastAPI is unreachable.
 */
export async function analyzeEntryRequest(
  payload: AnalyzeRequestPayload,
  customApiKey?: string
): Promise<{ result: AnalyzeResponse; backendStatus: BackendStatus }> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (customApiKey?.trim()) {
      headers["x-gemini-api-key"] = customApiKey.trim();
    }

    const res = await fetchWithTimeout(`${API_BASE}/api/analyze`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Analyze failed (${res.status})`);
    }

    const result = (await res.json()) as AnalyzeResponse;
    return { result, backendStatus: "online" };
  } catch {
    const fallback = analyzeOffline(
      payload.rawText,
      payload.purposeMode,
      payload.previousEntry ?? null,
      payload.savedWords ?? []
    );
    return { result: fallback, backendStatus: "offline" };
  }
}

/**
 * Persists a JournalEntry to FastAPI POST /api/entries and mirrors to localStorage.
 */
export async function saveEntryRequest(
  entry: JournalEntry,
  allEntries: Record<string, JournalEntry>
): Promise<BackendStatus> {
  saveLocalEntries(allEntries);
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/entries`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      },
      5000
    );
    return res.ok ? "online" : "offline";
  } catch {
    return "offline";
  }
}

/**
 * Adds a WordBankItem via FastAPI POST /api/wordbank and mirrors to localStorage.
 */
export async function addWordBankRequest(
  item: WordBankItem,
  allItems: WordBankItem[]
): Promise<BackendStatus> {
  saveLocalWordBank(allItems);
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/wordbank`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      },
      5000
    );
    return res.ok ? "online" : "offline";
  } catch {
    return "offline";
  }
}

/**
 * Updates mastered / timesReused via FastAPI PATCH /api/wordbank/{id}.
 */
export async function patchWordBankRequest(
  id: string,
  patch: Partial<Pick<WordBankItem, "mastered" | "timesReused">>,
  allItems: WordBankItem[]
): Promise<BackendStatus> {
  saveLocalWordBank(allItems);
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/wordbank/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      },
      5000
    );
    return res.ok ? "online" : "offline";
  } catch {
    return "offline";
  }
}

/**
 * Deletes a WordBankItem via FastAPI DELETE /api/wordbank/{id}.
 */
export async function deleteWordBankRequest(
  id: string,
  remainingItems: WordBankItem[]
): Promise<BackendStatus> {
  saveLocalWordBank(remainingItems);
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/wordbank/${encodeURIComponent(id)}`,
      { method: "DELETE" },
      5000
    );
    return res.ok ? "online" : "offline";
  } catch {
    return "offline";
  }
}
