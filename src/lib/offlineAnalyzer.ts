import type {
  AnalyzeResponsePayload,
  GrammarMistake,
  PurposeMode,
  ScoreBreakdown,
  VocabUpgrade,
} from "@/types/journal";
import { countSentences, countWords } from "@/lib/dateUtils";

interface PatternRule {
  regex: RegExp;
  replace: string | ((match: string, ...groups: string[]) => string);
  reason: string;
}

const GRAMMAR_RULES: PatternRule[] = [
  {
    regex: /\bi\b(?!['’])/g,
    replace: "I",
    reason: 'Always capitalize the pronoun "I" in English.',
  },
  {
    regex: /\bi['’]m\b/g,
    replace: "I'm",
    reason: 'Capitalize "I" inside the contraction "I\'m".',
  },
  {
    regex: /\bi['’]ve\b/g,
    replace: "I've",
    reason: 'Capitalize "I" inside the contraction "I\'ve".',
  },
  {
    regex: /\bi['’]ll\b/g,
    replace: "I'll",
    reason: 'Capitalize "I" inside the contraction "I\'ll".',
  },
  {
    regex: /\bim\b/gi,
    replace: "I'm",
    reason: 'Use the apostrophe and capital letter in "I\'m".',
  },
  {
    regex: /\bdont\b/gi,
    replace: (m) => (m[0] === "D" ? "Don't" : "don't"),
    reason: 'Add the missing apostrophe in "don\'t".',
  },
  {
    regex: /\bcant\b/gi,
    replace: (m) => (m[0] === "C" ? "Can't" : "can't"),
    reason: 'Add the missing apostrophe in "can\'t".',
  },
  {
    regex: /\bwont\b/gi,
    replace: (m) => (m[0] === "W" ? "Won't" : "won't"),
    reason: 'Add the missing apostrophe in "won\'t".',
  },
  {
    regex: /\bdidnt\b/gi,
    replace: (m) => (m[0] === "D" ? "Didn't" : "didn't"),
    reason: 'Add the missing apostrophe in "didn\'t".',
  },
  {
    regex: /\bgoed\b/gi,
    replace: "went",
    reason: '"Go" is irregular; use past tense "went".',
  },
  {
    regex: /\beated\b/gi,
    replace: "ate",
    reason: '"Eat" is irregular; use past tense "ate".',
  },
  {
    regex: /\bbuyed\b/gi,
    replace: "bought",
    reason: '"Buy" is irregular; use past tense "bought".',
  },
  {
    regex: /\bwrited\b/gi,
    replace: "wrote",
    reason: '"Write" is irregular; use past tense "wrote".',
  },
  {
    regex: /\bthinked\b/gi,
    replace: "thought",
    reason: '"Think" is irregular; use past tense "thought".',
  },
  {
    regex: /\bdidn['’]t\s+went\b/gi,
    replace: "didn't go",
    reason: 'Use the base verb "go" after "didn\'t".',
  },
  {
    regex: /\bdidn['’]t\s+knew\b/gi,
    replace: "didn't know",
    reason: 'Use the base verb "know" after "didn\'t".',
  },
  {
    regex: /\bdidn['’]t\s+saw\b/gi,
    replace: "didn't see",
    reason: 'Use the base verb "see" after "didn\'t".',
  },
  {
    regex: /\bI\s+am\s+agree\b/gi,
    replace: "I agree",
    reason: '"Agree" is a main verb—omit "am" and write "I agree".',
  },
  {
    regex: /\bmore\s+better\b/gi,
    replace: "much better",
    reason: 'Avoid double comparatives; use "much better" instead.',
  },
  {
    regex: /\b(he|she|it)\s+don['’]t\b/gi,
    replace: (_m, subj: string) => `${subj} doesn't`,
    reason: 'Third-person singular subjects require "doesn\'t".',
  },
  {
    regex: /\b(he|she)\s+go\b/gi,
    replace: (_m, subj: string) => `${subj} goes`,
    reason: 'Third-person singular present tense takes "goes".',
  },
  {
    regex: /\bthere\s+is\s+many\b/gi,
    replace: "there are many",
    reason: 'Use plural "there are" before countable plural nouns.',
  },
  {
    regex: /\bpeoples\b/gi,
    replace: "people",
    reason: '"People" is already plural; remove the trailing "s".',
  },
  {
    regex: /\binformations\b/gi,
    replace: "information",
    reason: '"Information" is uncountable and takes no plural "s".',
  },
  {
    regex: /\badvices\b/gi,
    replace: "advice",
    reason: '"Advice" is uncountable; use "advice" or "pieces of advice".',
  },
  {
    regex: /\balot\b/gi,
    replace: "a lot",
    reason: '"A lot" is always written as two separate words.',
  },
  {
    regex: /\bbecuase\b|\bbecouse\b/gi,
    replace: "because",
    reason: 'Correct spelling is "because".',
  },
  {
    regex: /\btommorow\b|\btomorow\b/gi,
    replace: "tomorrow",
    reason: 'Correct spelling is "tomorrow".',
  },
  {
    regex: /\bfreind\b/gi,
    replace: "friend",
    reason: 'Correct spelling is "friend" ("i" before "e").',
  },
  {
    regex: /\brecieve\b/gi,
    replace: "receive",
    reason: 'Correct spelling is "receive" ("e" before "i" after "c").',
  },
  {
    regex: /\bdefinately\b/gi,
    replace: "definitely",
    reason: 'Correct spelling is "definitely".',
  },
  {
    regex: /\bintresting\b/gi,
    replace: "interesting",
    reason: 'Correct spelling is "interesting".',
  },
  {
    regex: /\buntill\b/gi,
    replace: "until",
    reason: 'Correct spelling is "until" (single "l").',
  },
  {
    regex: /\ba\s+(apple|hour|idea|umbrella|interesting|exciting|amazing|evening|afternoon|office|exam|update|email|issue)\b/gi,
    replace: (_m, word: string) => `an ${word}`,
    reason: 'Use the article "an" before words starting with a vowel sound.',
  },
];

interface VocabRule {
  pattern: RegExp;
  basic: string;
  advanced: string;
  meaning: string;
  example: string;
}

const VOCAB_BANKS: Record<PurposeMode, VocabRule[]> = {
  journal: [
    {
      pattern: /\bvery\s+good\b/i,
      basic: "very good",
      advanced: "rewarding",
      meaning: "Giving deep satisfaction and a sense of meaning.",
      example: "Spending an hour journaling turned out to be deeply rewarding.",
    },
    {
      pattern: /\bvery\s+tired\b/i,
      basic: "very tired",
      advanced: "drained",
      meaning: "Completely out of physical or mental energy.",
      example: "By 9 p.m. I felt completely drained, yet proud of my focus.",
    },
    {
      pattern: /\bvery\s+happy\b/i,
      basic: "very happy",
      advanced: "elated",
      meaning: "Filled with bright joy and excitement.",
      example: "I was elated when I realized I wrote a full page smoothly.",
    },
    {
      pattern: /\bgood\b/i,
      basic: "good",
      advanced: "fulfilling",
      meaning: "Making you feel content and accomplished.",
      example: "We had a fulfilling evening catching up over warm tea.",
    },
    {
      pattern: /\bnice\b/i,
      basic: "nice",
      advanced: "refreshing",
      meaning: "Pleasantly calm, invigorating, or welcome.",
      example: "The cool breeze on my morning walk felt truly refreshing.",
    },
    {
      pattern: /\bhappy\b/i,
      basic: "happy",
      advanced: "content",
      meaning: "Peacefully satisfied with the present moment.",
      example: "I felt quietly content closing my notebook before bed.",
    },
    {
      pattern: /\btired\b/i,
      basic: "tired",
      advanced: "worn out",
      meaning: "Exhausted from effort or a long day.",
      example: "Even though I felt worn out, I kept my writing streak alive.",
    },
    {
      pattern: /\bwalked\b/i,
      basic: "walked",
      advanced: "strolled",
      meaning: "Walked at a relaxed, unhurried pace.",
      example: "I strolled down the quiet street to unwind after dinner.",
    },
    {
      pattern: /\bsaid\b/i,
      basic: "said",
      advanced: "remarked",
      meaning: "Mentioned casually as an observation.",
      example: "My friend remarked that my spoken English sounded calmer.",
    },
    {
      pattern: /\bbusy\b/i,
      basic: "busy",
      advanced: "hectic",
      meaning: "Full of nonstop activity and tight timing.",
      example: "Despite a hectic morning, I carved out fifteen minutes to write.",
    },
  ],
  business: [
    {
      pattern: /\bfix(ed|ing)?\b/i,
      basic: "fix",
      advanced: "resolve",
      meaning: "Find a lasting, professional solution to an issue.",
      example: "Our team will resolve the billing discrepancy before Friday.",
    },
    {
      pattern: /\btalk(ed|ing)?\s+about\b/i,
      basic: "talk about",
      advanced: "address",
      meaning: "Discuss or deal with a topic directly in a professional setting.",
      example: "Let us address the Q3 timeline risks during tomorrow's standup.",
    },
    {
      pattern: /\bsend\s+soon\b/i,
      basic: "send soon",
      advanced: "expedite",
      meaning: "Speed up delivery or completion of an urgent item.",
      example: "I will expedite the revised proposal so the client can review it today.",
    },
    {
      pattern: /\bget\b/i,
      basic: "get",
      advanced: "obtain",
      meaning: "Acquire or secure approval, data, or resources formally.",
      example: "We need to obtain final sign-off from legal before launch.",
    },
    {
      pattern: /\bcheck(ed|ing)?\b/i,
      basic: "check",
      advanced: "review",
      meaning: "Examine carefully for accuracy and alignment.",
      example: "Please review the attached sprint metrics prior to our call.",
    },
    {
      pattern: /\bproblem(s)?\b/i,
      basic: "problem",
      advanced: "bottleneck",
      meaning: "A point of congestion slowing down a workflow or project.",
      example: "We identified an onboarding bottleneck that delayed client setup.",
    },
    {
      pattern: /\bhelp(ed|ing)?\b/i,
      basic: "help",
      advanced: "facilitate",
      meaning: "Make a process or collaboration smoother and easier.",
      example: "Clearer documentation will facilitate faster cross-team handoffs.",
    },
    {
      pattern: /\bfinish(ed|ing)?\b/i,
      basic: "finish",
      advanced: "finalize",
      meaning: "Complete the last details and lock in a deliverable.",
      example: "We plan to finalize the Q4 roadmap by end of day Thursday.",
    },
    {
      pattern: /\bmake\b/i,
      basic: "make",
      advanced: "establish",
      meaning: "Set up a durable process, standard, or agreement.",
      example: "We should establish a weekly cadence for stakeholder updates.",
    },
    {
      pattern: /\bbusy\b/i,
      basic: "busy",
      advanced: "at capacity",
      meaning: "Fully booked with high-priority work.",
      example: "The design team is currently at capacity until next Tuesday.",
    },
  ],
  study: [
    {
      pattern: /\bshow(s|ed)?\b/i,
      basic: "show",
      advanced: "demonstrate",
      meaning: "Clearly prove or illustrate with logical evidence.",
      example: "Recent longitudinal studies demonstrate a strong link between reading and recall.",
    },
    {
      pattern: /\bbig\b/i,
      basic: "big",
      advanced: "substantial",
      meaning: "Considerable in scale, significance, or impact.",
      example: "Urban green spaces yield a substantial improvement in air quality.",
    },
    {
      pattern: /\bgood\b/i,
      basic: "good",
      advanced: "beneficial",
      meaning: "Producing positive, measurable advantages.",
      example: "Structured peer review is highly beneficial for academic writing.",
    },
    {
      pattern: /\bbad\b/i,
      basic: "bad",
      advanced: "detrimental",
      meaning: "Causing harm or weakening an outcome.",
      example: "Chronic sleep deprivation is detrimental to memory consolidation.",
    },
    {
      pattern: /\bthink\b/i,
      basic: "think",
      advanced: "contend",
      meaning: "Assert a reasoned position in an academic argument.",
      example: "Several economists contend that targeted subsidies outperform broad cuts.",
    },
    {
      pattern: /\bimportant\b/i,
      basic: "important",
      advanced: "pivotal",
      meaning: "Of crucial central importance to an outcome.",
      example: "Early literacy plays a pivotal role in long-term educational equity.",
    },
    {
      pattern: /\buse(d|s)?\b/i,
      basic: "use",
      advanced: "utilize",
      meaning: "Apply a method or resource effectively for a specific purpose.",
      example: "Researchers utilize control groups to isolate causal variables.",
    },
    {
      pattern: /\bchange(d|s)?\b/i,
      basic: "change",
      advanced: "transform",
      meaning: "Alter fundamentally in structure or character.",
      example: "Renewable microgrids can transform energy access in remote regions.",
    },
    {
      pattern: /\bhard\b/i,
      basic: "hard",
      advanced: "complex",
      meaning: "Involving many interconnected factors that require deep analysis.",
      example: "Climate adaptation remains a complex policy challenge.",
    },
  ],
};

const FALLBACK_VOCAB: Record<PurposeMode, VocabUpgrade[]> = {
  journal: [
    {
      basic: "also / and then",
      advanced: "gradually",
      meaning: "Happening step by step in a calm, steady way.",
      example: "I gradually noticed my thoughts flowing faster in English.",
    },
    {
      basic: "very nice",
      advanced: "uplifting",
      meaning: "Inspiring optimism, warmth, or positive energy.",
      example: "Ending the day with a short gratitude note felt uplifting.",
    },
    {
      basic: "thought about",
      advanced: "reflected on",
      meaning: "Thought deeply and calmly about an experience.",
      example: "I reflected on how much steadier my habits have become.",
    },
  ],
  business: [
    {
      basic: "talk about",
      advanced: "align on",
      meaning: "Reach shared agreement on priorities or next steps.",
      example: "Let us align on the launch checklist before notifying stakeholders.",
    },
    {
      basic: "send soon",
      advanced: "expedite",
      meaning: "Accelerate delivery of a time-sensitive task.",
      example: "We will expedite the client onboarding deck by 3 p.m.",
    },
    {
      basic: "fix",
      advanced: "resolve",
      meaning: "Close out an issue cleanly and permanently.",
      example: "Engineering is working to resolve the latency spike today.",
    },
  ],
  study: [
    {
      basic: "but",
      advanced: "nevertheless",
      meaning: "Introduces a contrasting academic point formally.",
      example: "The sample size was modest; nevertheless, the findings remain compelling.",
    },
    {
      basic: "a lot of",
      advanced: "compelling",
      meaning: "Convincing and strongly supported by evidence.",
      example: "The author presents compelling evidence for early intervention.",
    },
    {
      basic: "because of",
      advanced: "consequently",
      meaning: "Signals a direct logical result in formal prose.",
      example: "Funding increased; consequently, laboratory output doubled.",
    },
  ],
};

const DISCOURSE_MARKERS = [
  "however",
  "although",
  "meanwhile",
  "moreover",
  "therefore",
  "nevertheless",
  "consequently",
  "furthermore",
  "eventually",
  "gradually",
  "despite",
  "whereas",
  "additionally",
  "specifically",
  "align",
  "resolve",
  "demonstrate",
  "substantial",
];

function clampScore(value: number): number {
  return Math.max(38, Math.min(98, Math.round(value)));
}

/**
 * Case-insensitive word/stem detector for saved Word Bank items.
 */
export function detectReusedWords(text: string, savedWords: string[]): string[] {
  if (!savedWords.length || !text.trim()) return [];
  const lower = text.toLowerCase();
  const found: string[] = [];

  for (const rawTerm of savedWords) {
    const term = rawTerm.trim();
    if (!term) continue;
    const normalized = term.toLowerCase();
    // Build a light stem regex so e.g. "resolve" matches "resolved" / "resolving"
    const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const stem =
      normalized.length >= 5 && normalized.endsWith("e")
        ? normalized.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        : escaped;

    const exactRegex = new RegExp(`\\b${escaped}(s|es|ed|d|ing)?\\b`, "i");
    const stemRegex = new RegExp(`\\b${stem}(e|es|ed|ing)?\\b`, "i");

    if (exactRegex.test(lower) || (stem !== escaped && stemRegex.test(lower))) {
      if (!found.some((w) => w.toLowerCase() === normalized)) {
        found.push(term);
      }
    }
  }
  return found;
}

function buildNaturalRewrite(
  corrected: string,
  purposeMode: PurposeMode,
  upgrades: VocabUpgrade[]
): string {
  let rewritten = corrected;

  // Apply up to 2 clean lexical upgrades directly into the rewrite
  let applied = 0;
  for (const upgrade of upgrades) {
    if (applied >= 2) break;
    const escaped = upgrade.basic.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const rx = new RegExp(`\\b${escaped}\\b`, "i");
    if (rx.test(rewritten)) {
      rewritten = rewritten.replace(rx, upgrade.advanced);
      applied += 1;
    }
  }

  if (purposeMode === "business") {
    rewritten = rewritten
      .replace(/\bI think\b/gi, "I recommend")
      .replace(/\bvery fast\b/gi, "promptly")
      .replace(/\bvery soon\b/gi, "at the earliest opportunity");
  } else if (purposeMode === "study") {
    rewritten = rewritten
      .replace(/\bI think\b/gi, "It can be argued that")
      .replace(/\ba lot of\b/gi, "a considerable number of")
      .replace(/\bso\b(?=\s+[a-z])/gi, "consequently");
  }

  return rewritten;
}

export function analyzeOffline(
  rawText: string,
  purposeMode: PurposeMode,
  previousEntry?: { date: string; rawText: string; scores: ScoreBreakdown } | null,
  savedWords: string[] = []
): AnalyzeResponsePayload {
  const text = rawText.trim();
  let corrected = text;
  const mistakes: GrammarMistake[] = [];
  const seen = new Set<string>();

  const pushMistake = (original: string, correction: string, reason: string) => {
    const key = `${original.toLowerCase()}->${correction.toLowerCase()}`;
    if (original === correction || seen.has(key)) return;
    seen.add(key);
    mistakes.push({ original, correction, reason });
  };

  // 1. Grammar, tense, spelling & punctuation rules
  for (const rule of GRAMMAR_RULES) {
    corrected = corrected.replace(rule.regex, (...args: unknown[]) => {
      const match = String(args[0]);
      const groups = args.slice(1, -2).map(String);
      const replacement =
        typeof rule.replace === "function"
          ? rule.replace(match, ...groups)
          : rule.replace;
      if (match !== replacement) {
        pushMistake(match, replacement, rule.reason);
      }
      return replacement;
    });
  }

  // 2. Sentence-start capitalization
  corrected = corrected.replace(
    /(^|[.!?]\s+)([a-z])([a-zA-Z']*)/g,
    (_full, prefix: string, first: string, rest: string) => {
      const orig = `${first}${rest}`;
      const fixed = `${first.toUpperCase()}${rest}`;
      pushMistake(orig, fixed, "Capitalize the first word of every sentence.");
      return `${prefix}${fixed}`;
    }
  );

  // 3. Terminal punctuation
  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    const lastWord = corrected.match(/(\S+)$/)?.[1] ?? corrected;
    corrected = `${corrected}.`;
    pushMistake(
      lastWord,
      `${lastWord}.`,
      "End your closing sentence with proper punctuation."
    );
  }

  corrected = corrected.replace(/[ \t]{2,}/g, " ");

  // 4. Word Bank reuse detection
  const reusedWords = detectReusedWords(text, savedWords);

  // 5. Scoring
  const words = text
    .toLowerCase()
    .replace(/[^a-z'\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = countWords(text);
  const sentenceCount = countSentences(text);
  const uniqueWords = new Set(words);
  const ttr = wordCount > 0 ? uniqueWords.size / wordCount : 0;
  const avgWordLen =
    wordCount > 0
      ? words.reduce((acc, w) => acc + w.length, 0) / wordCount
      : 0;
  const avgSentenceLen = sentenceCount > 0 ? wordCount / sentenceCount : 0;
  const markerHits = DISCOURSE_MARKERS.filter((m) =>
    new RegExp(`\\b${m}\\b`, "i").test(text)
  ).length;

  const reuseBonus = Math.min(reusedWords.length * 3, 6);
  const mistakeDensity = wordCount > 0 ? mistakes.length / Math.max(wordCount / 25, 1) : 0;
  const lengthBonus = wordCount >= 35 ? 3 : wordCount >= 18 ? 1 : -4;

  const grammar = clampScore(90 - mistakes.length * 4.5 - mistakeDensity * 2 + lengthBonus);
  const vocabulary = clampScore(
    32 +
      Math.min(ttr, 0.85) * 44 +
      Math.min(Math.max(avgWordLen - 3.2, 0), 2.5) * 10 +
      Math.min(markerHits * 4, 12) +
      Math.min(wordCount * 0.24, 14) +
      reuseBonus
  );
  const idealDistance = Math.abs(avgSentenceLen - 15);
  const fluency = clampScore(
    53 +
      Math.max(0, 22 - idealDistance * 1.1) +
      (sentenceCount >= 3 ? 13 : sentenceCount === 2 ? 7 : 2) +
      Math.min(markerHits * 3.5, 10) -
      mistakes.length * 1.5
  );
  const overall = clampScore(grammar * 0.4 + vocabulary * 0.3 + fluency * 0.3);
  const scores: ScoreBreakdown = { grammar, vocabulary, fluency, overall };

  // 6. Pick 3–4 Purpose-tailored Vocabulary Upgrades
  const modeBank = VOCAB_BANKS[purposeMode];
  const vocabUpgrades: VocabUpgrade[] = [];
  for (const item of modeBank) {
    if (vocabUpgrades.length >= 4) break;
    if (item.pattern.test(text)) {
      vocabUpgrades.push({
        basic: item.basic,
        advanced: item.advanced,
        meaning: item.meaning,
        example: item.example,
      });
    }
  }
  for (const fb of FALLBACK_VOCAB[purposeMode]) {
    if (vocabUpgrades.length >= 3) break;
    if (!vocabUpgrades.some((u) => u.advanced.toLowerCase() === fb.advanced.toLowerCase())) {
      vocabUpgrades.push(fb);
    }
  }

  // 7. Purpose-tailored natural rewrite
  const naturalRewrite = buildNaturalRewrite(corrected, purposeMode, vocabUpgrades);

  // 8. Hijo vs Aaja delta & teacher summary
  const previousDate = previousEntry?.date ?? null;
  const deltaFromPrevious =
    previousEntry !== undefined && previousEntry !== null
      ? Number((overall - previousEntry.scores.overall).toFixed(1))
      : null;

  const modeToneTip =
    purposeMode === "business"
      ? "Keep leaning on active, executive verbs to make your updates crisp."
      : purposeMode === "study"
        ? "Strong analytical focus—keep linking claims with formal transitions."
        : "Warm, authentic voice—your everyday storytelling is getting smoother.";

  let summaryNote = "";
  if (reusedWords.length > 0) {
    summaryNote = `Fantastic work weaving in ${reusedWords.length} saved word(s) (${reusedWords.join(", ")})! ${modeToneTip}`;
  } else if (mistakes.length === 0) {
    summaryNote = `Clean mechanics with zero red-pen errors! ${modeToneTip}`;
  } else {
    summaryNote = `Solid effort! Review the ${mistakes.length} red-ink fix${mistakes.length === 1 ? "" : "es"} above and pin a sticky-note word to reuse tomorrow. ${modeToneTip}`;
  }

  return {
    correctedText: corrected,
    naturalRewrite,
    scores,
    deltaFromPrevious,
    previousDate,
    mistakes: mistakes.slice(0, 6),
    vocabUpgrades,
    reusedWords,
    summaryNote,
    analyzedBy: "offline",
  };
}
