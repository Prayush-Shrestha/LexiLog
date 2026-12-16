import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { analyzeOffline, detectReusedWords } from "@/lib/offlineAnalyzer";
import type {
  AnalyzeRequestPayload,
  AnalyzeResponsePayload,
  GrammarMistake,
  PurposeMode,
  ScoreBreakdown,
  VocabUpgrade,
} from "@/types/journal";

interface RawGeminiPayload {
  correctedText?: string;
  naturalRewrite?: string;
  scores?: Partial<ScoreBreakdown>;
  mistakes?: Array<Partial<GrammarMistake>>;
  vocabUpgrades?: Array<Partial<VocabUpgrade>>;
  reusedWords?: unknown[];
  summaryNote?: string;
}

function clamp(value: unknown, fallback: number): number {
  const num = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function isPurposeMode(value: unknown): value is PurposeMode {
  return value === "journal" || value === "business" || value === "study";
}

function buildPurposeGuidance(purposeMode: PurposeMode): string {
  if (purposeMode === "business") {
    return `Purpose Mode: BUSINESS & WORKPLACE ENGLISH.
- Evaluate Grammar, Professional Vocabulary, and Clarity/Tone (fluency).
- Upgrade casual verbs/phrases (e.g., "fix", "talk about", "send soon", "get", "problem") into crisp executive workplace terms ("resolve", "address", "expedite", "obtain", "bottleneck").
- Make naturalRewrite sound like a clear, polite, executive workplace email or standup update.`;
  }
  if (purposeMode === "study") {
    return `Purpose Mode: ACADEMIC & EXAM PREP (IELTS/TOEFL/Essays).
- Evaluate Grammar, Formal Academic Vocabulary, and Cohesion/Register (fluency).
- Upgrade informal phrasing into precise academic terms ("demonstrate", "substantial", "pivotal", "contend", "consequently").
- Make naturalRewrite sound like polished Band-8 academic prose.`;
  }
  return `Purpose Mode: DAILY LIFE & PERSONAL JOURNAL.
- Evaluate Grammar, Expressive Vocabulary, and Natural Flow (fluency).
- Upgrade basic everyday adjectives/verbs ("very good", "walked", "tired", "nice") into vivid, natural storytelling expressions ("rewarding", "strolled", "worn out", "refreshing").
- Make naturalRewrite sound warm, natural, and idiomatic while preserving the writer's personal voice.`;
}

function sanitizeResponse(
  raw: RawGeminiPayload,
  payload: AnalyzeRequestPayload
): AnalyzeResponsePayload {
  const grammar = clamp(raw.scores?.grammar, 75);
  const vocabulary = clamp(raw.scores?.vocabulary, 75);
  const fluency = clamp(raw.scores?.fluency, 75);
  const computedOverall = Math.round(grammar * 0.4 + vocabulary * 0.3 + fluency * 0.3);
  const overall = clamp(raw.scores?.overall, computedOverall);

  const mistakes: GrammarMistake[] = Array.isArray(raw.mistakes)
    ? raw.mistakes
        .filter(
          (m) =>
            m &&
            typeof m.original === "string" &&
            typeof m.correction === "string" &&
            m.original.trim() !== m.correction.trim()
        )
        .slice(0, 8)
        .map((m) => ({
          original: String(m.original).trim(),
          correction: String(m.correction).trim(),
          reason:
            typeof m.reason === "string" && m.reason.trim()
              ? m.reason.trim()
              : "Use this phrasing for clearer, more accurate English.",
        }))
    : [];

  const vocabUpgrades: VocabUpgrade[] = Array.isArray(raw.vocabUpgrades)
    ? raw.vocabUpgrades
        .filter(
          (v) =>
            v &&
            typeof v.basic === "string" &&
            typeof v.advanced === "string"
        )
        .slice(0, 4)
        .map((v) => ({
          basic: String(v.basic).trim(),
          advanced: String(v.advanced).trim(),
          meaning:
            typeof v.meaning === "string" && v.meaning.trim()
              ? v.meaning.trim()
              : "A sharper, more natural expression for this context.",
          example:
            typeof v.example === "string" && v.example.trim()
              ? v.example.trim()
              : `Try using "${String(v.advanced).trim()}" in tomorrow's entry.`,
        }))
    : [];

  // Combine deterministic word-reuse detection with any Gemini-detected matches
  const deterministicReused = detectReusedWords(
    payload.rawText,
    payload.savedWords ?? []
  );
  const geminiReused = Array.isArray(raw.reusedWords)
    ? raw.reusedWords
        .filter((w): w is string => typeof w === "string" && w.trim().length > 0)
        .map((w) => w.trim())
    : [];
  const reusedSet = new Map<string, string>();
  for (const w of [...deterministicReused, ...geminiReused]) {
    const key = w.toLowerCase();
    if (!reusedSet.has(key)) reusedSet.set(key, w);
  }

  const previousDate = payload.previousEntry?.date ?? null;
  const deltaFromPrevious = payload.previousEntry
    ? Number((overall - payload.previousEntry.scores.overall).toFixed(1))
    : null;

  const correctedText =
    typeof raw.correctedText === "string" && raw.correctedText.trim()
      ? raw.correctedText.trim()
      : payload.rawText.trim();

  const naturalRewrite =
    typeof raw.naturalRewrite === "string" && raw.naturalRewrite.trim()
      ? raw.naturalRewrite.trim()
      : correctedText;

  return {
    correctedText,
    naturalRewrite,
    scores: { grammar, vocabulary, fluency, overall },
    deltaFromPrevious,
    previousDate,
    mistakes,
    vocabUpgrades,
    reusedWords: Array.from(reusedSet.values()),
    summaryNote:
      typeof raw.summaryNote === "string" && raw.summaryNote.trim()
        ? raw.summaryNote.trim()
        : "Thoughtful page! Keep practicing daily to strengthen your natural English.",
    analyzedBy: "gemini",
  };
}

export async function POST(request: Request) {
  let payload: AnalyzeRequestPayload;

  try {
    payload = (await request.json()) as AnalyzeRequestPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const rawText = typeof payload.rawText === "string" ? payload.rawText.trim() : "";
  if (rawText.length < 3) {
    return NextResponse.json(
      { error: "Please write at least a short sentence before checking your page." },
      { status: 400 }
    );
  }

  const purposeMode: PurposeMode = isPurposeMode(payload.purposeMode)
    ? payload.purposeMode
    : "journal";

  const savedWords = Array.isArray(payload.savedWords)
    ? payload.savedWords.filter((w): w is string => typeof w === "string")
    : [];

  const headerKey = request.headers.get("x-gemini-api-key")?.trim() ?? "";
  const envKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const apiKey = headerKey || envKey;

  if (!apiKey || apiKey === "your_api_key_here") {
    const offline = analyzeOffline(
      rawText,
      purposeMode,
      payload.previousEntry ?? null,
      savedWords
    );
    return NextResponse.json(offline);
  }

  const previousContext = payload.previousEntry
    ? `Previous saved page (${payload.previousEntry.date}):
Scores: Grammar ${payload.previousEntry.scores.grammar}, Vocabulary ${payload.previousEntry.scores.vocabulary}, Fluency ${payload.previousEntry.scores.fluency}, Overall ${payload.previousEntry.scores.overall}.
Text: """${payload.previousEntry.rawText}"""`
    : "No previous page available.";

  const savedWordsContext =
    savedWords.length > 0
      ? `Student's saved Word Bank terms (check if any were reused in today's entry, including inflections): ${savedWords.join(", ")}`
      : "Student's Word Bank is currently empty.";

  const prompt = `You are a warm, encouraging English writing teacher reviewing a student's handwritten page in their physical spiral notebook ("LexiLog").

${buildPurposeGuidance(purposeMode)}

Entry Date: ${payload.date}
Student's Entry:
"""${rawText}"""

${previousContext}
${savedWordsContext}

Return ONLY strict JSON matching this exact schema:
{
  "correctedText": "Minimally corrected version fixing grammar, spelling, and punctuation.",
  "naturalRewrite": "Polished, natural native-level rewrite tailored to the Purpose Mode.",
  "scores": {
    "grammar": 0-100,
    "vocabulary": 0-100,
    "fluency": 0-100,
    "overall": 0-100
  },
  "mistakes": [
    {
      "original": "short erroneous phrase from entry",
      "correction": "corrected phrase",
      "reason": "concise 1-line explanation"
    }
  ],
  "vocabUpgrades": [
    {
      "basic": "basic word or phrase from entry",
      "advanced": "elevated term suited to Purpose Mode",
      "meaning": "short clear definition",
      "example": "one natural example sentence"
    }
  ],
  "reusedWords": ["exact saved Word Bank terms detected in today's entry"],
  "summaryNote": "1-2 warm encouraging sentences from the teacher comparing today to yesterday if available."
}

Rules:
- Provide 3 to 4 tailored vocabUpgrades.
- Provide up to 6 concrete mistakes (or an empty array if spotless).
- Reward reuse of saved Word Bank words positively in vocabulary score and summaryNote.`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty Gemini response.");
    }

    const parsed = JSON.parse(responseText) as RawGeminiPayload;
    const sanitized = sanitizeResponse(parsed, {
      ...payload,
      rawText,
      purposeMode,
      savedWords,
    });
    return NextResponse.json(sanitized);
  } catch {
    const offline = analyzeOffline(
      rawText,
      purposeMode,
      payload.previousEntry ?? null,
      savedWords
    );
    return NextResponse.json(offline);
  }
}
