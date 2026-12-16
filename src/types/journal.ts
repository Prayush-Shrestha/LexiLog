export type PurposeMode = "journal" | "business" | "study";

export interface UserSession {
  id: string;
  email: string | null;
  fullName: string | null;
  avatarUrl: string | null;
  isGuest: boolean;
}

export type SyncState = "guest" | "synced" | "syncing" | "offline-fallback";

export interface ScoreBreakdown {
  grammar: number;
  vocabulary: number;
  fluency: number;
  overall: number;
}

export interface GrammarMistake {
  original: string;
  correction: string;
  reason: string;
}

export interface VocabUpgrade {
  basic: string;
  advanced: string;
  meaning: string;
  example: string;
}

export interface WordBankItem {
  id: string;
  term: string;
  basicOrigin: string;
  meaning: string;
  example: string;
  purposeMode: PurposeMode;
  savedDate: string;
  mastered: boolean;
  timesReused: number;
}

export interface JournalEntry {
  date: string; // YYYY-MM-DD (local timezone)
  purposeMode: PurposeMode;
  rawText: string;
  correctedText: string;
  naturalRewrite: string;
  scores: ScoreBreakdown;
  deltaFromPrevious: number | null;
  previousDate: string | null;
  mistakes: GrammarMistake[];
  vocabUpgrades: VocabUpgrade[];
  reusedWords: string[];
  summaryNote: string;
  analyzedBy: "gemini" | "offline";
  updatedAt: string;
}

export interface AnalyzeRequestPayload {
  date: string;
  rawText: string;
  purposeMode: PurposeMode;
  previousEntry?: Pick<JournalEntry, "date" | "rawText" | "scores"> | null;
  savedWords?: string[];
}

export type AnalyzeResponsePayload = Omit<
  JournalEntry,
  "date" | "rawText" | "purposeMode" | "updatedAt"
>;

export interface PurposeConfig {
  id: PurposeMode;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  fluencyLabel: string;
  rewriteTitle: string;
  badgeColor: string;
  coverAccent: string;
}

export const PURPOSE_CONFIGS: Record<PurposeMode, PurposeConfig> = {
  journal: {
    id: "journal",
    label: "Daily Life & Personal Journal",
    shortLabel: "Daily Journal",
    tagline: "Casual storytelling, routines & natural flow",
    description:
      "Practice everyday English, personal reflections, feelings, and vivid storytelling with natural phrasing.",
    fluencyLabel: "Fluency & Flow",
    rewriteTitle: "Natural Native Rewrite",
    badgeColor: "bg-[#F8D7CE] text-[#7B2E22] border-[#E0A99A]",
    coverAccent: "#C83E3B",
  },
  business: {
    id: "business",
    label: "Business & Workplace English",
    shortLabel: "Business English",
    tagline: "Client emails, standups & executive clarity",
    description:
      "Upgrade casual verbs into crisp professional terms for meetings, project reports, and stakeholder updates.",
    fluencyLabel: "Clarity & Tone",
    rewriteTitle: "Executive Workplace Rewrite",
    badgeColor: "bg-[#D9ECDF] text-[#1F5130] border-[#A9D1B6]",
    coverAccent: "#2E6F40",
  },
  study: {
    id: "study",
    label: "Academic & Exam Prep",
    shortLabel: "Academic Study",
    tagline: "Structured essays, arguments & formal precision",
    description:
      "Sharpen formal structure, cohesive transitions, and high-band academic vocabulary for IELTS, TOEFL, or essays.",
    fluencyLabel: "Cohesion & Register",
    rewriteTitle: "Formal Academic Rewrite",
    badgeColor: "bg-[#DCE7F5] text-[#1E3F66] border-[#AFC5E3]",
    coverAccent: "#2D5A88",
  },
};
