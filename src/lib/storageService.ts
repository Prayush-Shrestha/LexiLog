import { createSeedEntriesForMode, createSeedWordBank } from "@/lib/seedData";
import {
  loadApiKey,
  loadEntries,
  loadPurpose,
  loadWordBank,
  saveApiKey,
  saveEntries,
  savePurpose,
  saveWordBank,
} from "@/lib/storageAdapter";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  GrammarMistake,
  JournalEntry,
  PurposeMode,
  ScoreBreakdown,
  SyncState,
  UserSession,
  VocabUpgrade,
  WordBankItem,
} from "@/types/journal";

export { loadApiKey, saveApiKey };

export const GUEST_SESSION: UserSession = {
  id: "guest",
  email: null,
  fullName: "Guest Writer",
  avatarUrl: null,
  isGuest: true,
};

interface DbJournalRow {
  entry_date: string;
  purpose_mode: string;
  raw_text: string;
  corrected_text: string;
  natural_rewrite: string;
  scores: ScoreBreakdown;
  delta_from_previous: number | null;
  previous_date: string | null;
  mistakes: GrammarMistake[];
  vocab_upgrades: VocabUpgrade[];
  reused_words: string[] | null;
  summary_note: string | null;
  analyzed_by: string;
  updated_at: string;
}

interface DbWordBankRow {
  id: string;
  term: string;
  basic_origin: string;
  meaning: string;
  example: string;
  purpose_mode: string;
  saved_date: string;
  mastered: boolean;
  times_reused: number;
}

function normalizePurpose(value: unknown): PurposeMode {
  if (value === "business" || value === "study" || value === "journal") {
    return value;
  }
  return "journal";
}

function mapDbRowToEntry(row: DbJournalRow): JournalEntry {
  return {
    date: row.entry_date,
    purposeMode: normalizePurpose(row.purpose_mode),
    rawText: row.raw_text,
    correctedText: row.corrected_text,
    naturalRewrite: row.natural_rewrite,
    scores: row.scores,
    deltaFromPrevious:
      row.delta_from_previous !== null ? Number(row.delta_from_previous) : null,
    previousDate: row.previous_date,
    mistakes: Array.isArray(row.mistakes) ? row.mistakes : [],
    vocabUpgrades: Array.isArray(row.vocab_upgrades) ? row.vocab_upgrades : [],
    reusedWords: Array.isArray(row.reused_words) ? row.reused_words : [],
    summaryNote: row.summary_note ?? "",
    analyzedBy: row.analyzed_by === "gemini" ? "gemini" : "offline",
    updatedAt: row.updated_at,
  };
}

function mapDbRowToWord(row: DbWordBankRow): WordBankItem {
  return {
    id: row.id,
    term: row.term,
    basicOrigin: row.basic_origin ?? "",
    meaning: row.meaning ?? "",
    example: row.example ?? "",
    purposeMode: normalizePurpose(row.purpose_mode),
    savedDate: row.saved_date,
    mastered: Boolean(row.mastered),
    timesReused: Number(row.times_reused ?? 0),
  };
}

export interface WorkspaceLoadResult {
  purposeMode: PurposeMode;
  entries: Record<string, JournalEntry>;
  wordBank: WordBankItem[];
  syncState: SyncState;
}

/**
 * Loads the user's notebook workspace:
 * - If authenticated with Supabase, fetches profiles, journal_entries, and word_bank from PostgreSQL.
 * - Otherwise (Guest Mode or Supabase unavailable), loads from localStorage and seeds 4 sample days on first visit.
 */
export async function loadWorkspaceData(
  session: UserSession
): Promise<WorkspaceLoadResult> {
  const localPurpose: PurposeMode = loadPurpose() ?? "journal";
  const localEntries = loadEntries() ?? createSeedEntriesForMode(localPurpose);
  const localWords = loadWordBank() ?? createSeedWordBank(localPurpose);

  const supabase = getSupabaseBrowserClient();
  if (!supabase || session.isGuest) {
    return {
      purposeMode: localPurpose,
      entries: localEntries,
      wordBank: localWords,
      syncState: "guest",
    };
  }

  try {
    const [profileRes, entriesRes, wordsRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("purpose_mode")
        .eq("id", session.id)
        .maybeSingle(),
      supabase
        .from("journal_entries")
        .select(
          "entry_date, purpose_mode, raw_text, corrected_text, natural_rewrite, scores, delta_from_previous, previous_date, mistakes, vocab_upgrades, reused_words, summary_note, analyzed_by, updated_at"
        )
        .eq("user_id", session.id)
        .order("entry_date", { ascending: false }),
      supabase
        .from("word_bank")
        .select(
          "id, term, basic_origin, meaning, example, purpose_mode, saved_date, mastered, times_reused"
        )
        .eq("user_id", session.id)
        .order("created_at", { ascending: false }),
    ]);

    if (entriesRes.error || wordsRes.error) {
      throw entriesRes.error ?? wordsRes.error;
    }

    const purposeMode = profileRes.data
      ? normalizePurpose(profileRes.data.purpose_mode)
      : localPurpose;

    const dbEntries = (entriesRes.data as DbJournalRow[] | null) ?? [];
    const entries: Record<string, JournalEntry> =
      dbEntries.length > 0
        ? Object.fromEntries(
            dbEntries.map((row) => {
              const entry = mapDbRowToEntry(row);
              return [entry.date, entry];
            })
          )
        : localEntries;

    const dbWords = (wordsRes.data as DbWordBankRow[] | null) ?? [];
    const wordBank: WordBankItem[] =
      dbWords.length > 0 ? dbWords.map(mapDbRowToWord) : localWords;

    // Mirror cloud state locally for fast offline reads
    savePurpose(purposeMode);
    saveEntries(entries);
    saveWordBank(wordBank);

    return {
      purposeMode,
      entries,
      wordBank,
      syncState: "synced",
    };
  } catch {
    return {
      purposeMode: localPurpose,
      entries: localEntries,
      wordBank: localWords,
      syncState: "offline-fallback",
    };
  }
}

export async function persistPurpose(
  mode: PurposeMode,
  session: UserSession
): Promise<SyncState> {
  savePurpose(mode);
  const supabase = getSupabaseBrowserClient();
  if (!supabase || session.isGuest) return "guest";

  try {
    const { error } = await supabase.from("profiles").upsert(
      {
        id: session.id,
        purpose_mode: mode,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    return error ? "offline-fallback" : "synced";
  } catch {
    return "offline-fallback";
  }
}

export async function persistJournalEntry(
  entry: JournalEntry,
  allEntries: Record<string, JournalEntry>,
  session: UserSession
): Promise<SyncState> {
  saveEntries(allEntries);
  const supabase = getSupabaseBrowserClient();
  if (!supabase || session.isGuest) return "guest";

  try {
    const { error } = await supabase.from("journal_entries").upsert(
      {
        user_id: session.id,
        entry_date: entry.date,
        purpose_mode: entry.purposeMode,
        raw_text: entry.rawText,
        corrected_text: entry.correctedText,
        natural_rewrite: entry.naturalRewrite,
        scores: entry.scores,
        delta_from_previous: entry.deltaFromPrevious,
        previous_date: entry.previousDate,
        mistakes: entry.mistakes,
        vocab_upgrades: entry.vocabUpgrades,
        reused_words: entry.reusedWords,
        summary_note: entry.summaryNote,
        analyzed_by: entry.analyzedBy,
        updated_at: entry.updatedAt,
      },
      { onConflict: "user_id,entry_date" }
    );
    return error ? "offline-fallback" : "synced";
  } catch {
    return "offline-fallback";
  }
}

export async function persistWordBankUpsert(
  item: WordBankItem,
  allItems: WordBankItem[],
  session: UserSession
): Promise<SyncState> {
  saveWordBank(allItems);
  const supabase = getSupabaseBrowserClient();
  if (!supabase || session.isGuest) return "guest";

  try {
    const { error } = await supabase.from("word_bank").upsert(
      {
        user_id: session.id,
        term: item.term,
        basic_origin: item.basicOrigin,
        meaning: item.meaning,
        example: item.example,
        purpose_mode: item.purposeMode,
        saved_date: item.savedDate,
        mastered: item.mastered,
        times_reused: item.timesReused,
      },
      { onConflict: "user_id,term" }
    );
    return error ? "offline-fallback" : "synced";
  } catch {
    return "offline-fallback";
  }
}

export async function persistWordBankDelete(
  term: string,
  remainingItems: WordBankItem[],
  session: UserSession
): Promise<SyncState> {
  saveWordBank(remainingItems);
  const supabase = getSupabaseBrowserClient();
  if (!supabase || session.isGuest) return "guest";

  try {
    const { error } = await supabase
      .from("word_bank")
      .delete()
      .eq("user_id", session.id)
      .eq("term", term);
    return error ? "offline-fallback" : "synced";
  } catch {
    return "offline-fallback";
  }
}
