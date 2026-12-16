"use client";

import {
  ArrowRight,
  Award,
  Check,
  CheckCheck,
  Cpu,
  Feather,
  PenTool,
  Pin,
  Sparkles,
  StickyNote,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { ProgressChart } from "@/components/ProgressChart";
import { formatShortDate } from "@/lib/dateUtils";
import {
  PURPOSE_CONFIGS,
  type JournalEntry,
  type PurposeMode,
  type VocabUpgrade,
  type WordBankItem,
} from "@/types/journal";

interface RightFeedbackPageProps {
  purposeMode: PurposeMode;
  selectedDate: string;
  currentEntry: JournalEntry | null;
  previousEntry: JournalEntry | null;
  allEntries: JournalEntry[];
  wordBank: WordBankItem[];
  isAnalyzing: boolean;
  onSelectDate: (dateKey: string) => void;
  onPinWord: (upgrade: VocabUpgrade) => void;
}

export function RightFeedbackPage({
  purposeMode,
  selectedDate,
  currentEntry,
  previousEntry,
  allEntries,
  wordBank,
  isAnalyzing,
  onSelectDate,
  onPinWord,
}: RightFeedbackPageProps) {
  const activePurpose = currentEntry?.purposeMode ?? purposeMode;
  const purposeCfg = PURPOSE_CONFIGS[activePurpose];

  const delta =
    currentEntry && previousEntry
      ? Number(
          (currentEntry.scores.overall - previousEntry.scores.overall).toFixed(1)
        )
      : currentEntry?.deltaFromPrevious ?? null;

  const status: "improved" | "focus" | "steady" | "baseline" =
    delta === null
      ? "baseline"
      : delta > 0
        ? "improved"
        : delta < 0
          ? "focus"
          : "steady";

  const skillRows = currentEntry
    ? [
        {
          label: "Grammar",
          current: currentEntry.scores.grammar,
          previous: previousEntry?.scores.grammar ?? null,
          barColor: "bg-[#C83E3B]",
        },
        {
          label: "Vocabulary",
          current: currentEntry.scores.vocabulary,
          previous: previousEntry?.scores.vocabulary ?? null,
          barColor: "bg-[#2E6F40]",
        },
        {
          label: purposeCfg.fluencyLabel,
          current: currentEntry.scores.fluency,
          previous: previousEntry?.scores.fluency ?? null,
          barColor: "bg-[#2D5A88]",
        },
      ]
    : [];

  const isPinned = (term: string): boolean =>
    wordBank.some((w) => w.term.toLowerCase() === term.trim().toLowerCase());

  return (
    <section
      aria-label="Teacher Red-Pen Feedback and Progress Page"
      className="relative flex-1 min-w-0 notebook-paper-subtle right-page-crease flex flex-col min-h-[680px] lg:min-h-[800px]"
    >
      {/* Top Teacher Header Strip */}
      <div className="px-5 sm:px-7 pt-5 pb-3.5 border-b border-[#D8E2DC] bg-[#FAF6EC]/65 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PenTool className="w-4 h-4 text-[#C83E3B]" />
          <h2 className="font-hand text-2xl text-[#C83E3B] leading-none">
            Teacher&apos;s Red-Pen Review
          </h2>
        </div>

        {currentEntry && (
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
                currentEntry.analyzedBy === "gemini"
                  ? "bg-[#2E6F40]/10 text-[#2E6F40] border-[#2E6F40]/30"
                  : "bg-[#EFE8D8] text-[#5E5240] border-[#D4C7B0]"
              }`}
            >
              {currentEntry.analyzedBy === "gemini" ? (
                <>
                  <Sparkles className="w-3 h-3" />
                  Gemini 2.5 Flash
                </>
              ) : (
                <>
                  <Cpu className="w-3 h-3" />
                  Offline Coach
                </>
              )}
            </span>

            <span className="inline-flex items-center rounded-lg border-2 border-[#C83E3B]/75 bg-[#FDFBF7] px-2.5 py-0.5 font-hand text-lg text-[#C83E3B] -rotate-2 shadow-xs">
              {currentEntry.scores.overall}/100
            </span>
          </div>
        )}
      </div>

      {/* Main Scrollable Feedback Body */}
      <div className="flex-1 px-5 sm:px-7 py-5 space-y-5 overflow-y-auto notebook-scroll">
        {isAnalyzing ? (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
            <div className="h-12 w-12 rounded-full border-2 border-[#C83E3B]/30 border-t-[#C83E3B] animate-spin" />
            <p className="font-hand text-xl text-[#C83E3B]">
              Reviewing your {purposeCfg.shortLabel.toLowerCase()} page...
            </p>
            <p className="text-xs text-[#6B5E4B] max-w-xs">
              Checking grammar, upgrading vocabulary, scanning for Word Bank
              reuses, and comparing with yesterday.
            </p>
          </div>
        ) : !currentEntry ? (
          <div className="space-y-5">
            <div className="rounded-2xl border-2 border-dashed border-[#D4C7B0] bg-[#FDFBF7]/90 p-6 text-center space-y-2.5">
              <div className="mx-auto h-11 w-11 rounded-full bg-[#FEF08A]/75 border border-[#E6D16C] flex items-center justify-center text-[#5C4912]">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-base font-semibold text-[#26231F]">
                Blank Review Page for {formatShortDate(selectedDate)}
              </h3>
              <p className="text-xs leading-relaxed text-[#6B5E4B] max-w-sm mx-auto">
                Write on the ruled lines to the left (or tap{" "}
                <strong>Need an idea?</strong> /{" "}
                <strong>Fill Sample Entry</strong>) and click{" "}
                <strong>Check &amp; Save Page</strong> to receive red-pen
                corrections, a tailored rewrite, and sticky-note upgrades.
              </p>
            </div>

            <ProgressChart
              entries={allEntries}
              activeDate={selectedDate}
              onSelectDate={onSelectDate}
            />
          </div>
        ) : (
          <>
            {/* 0. Word Reuse Bonus Celebration Badge */}
            {currentEntry.reusedWords.length > 0 && (
              <div className="rounded-2xl border-2 border-[#2E6F40]/45 bg-gradient-to-r from-[#FEF08A]/65 via-[#F4F9EE] to-[#D9ECDF]/65 px-4 py-3 flex items-start gap-3 shadow-xs">
                <div className="h-9 w-9 rounded-xl bg-[#2E6F40] text-[#FEF08A] flex items-center justify-center shrink-0 shadow-xs">
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1F5130]">
                    Bonus! You used {currentEntry.reusedWords.length} saved{" "}
                    {currentEntry.reusedWords.length === 1 ? "word" : "words"}{" "}
                    from your Word Bank today!
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {currentEntry.reusedWords.map((word) => (
                      <span
                        key={word}
                        className="font-hand text-sm px-2 py-0.5 rounded-full bg-[#FDFBF7] border border-[#2E6F40]/40 text-[#2E6F40]"
                      >
                        ★ {word}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 1. Hijo (Yesterday) vs. Aaja (Today) Progress Verdict Stamp */}
            <div
              className={`rounded-2xl border p-4 shadow-xs ${
                status === "improved"
                  ? "bg-[#2E6F40]/[0.06] border-[#2E6F40]/35"
                  : status === "focus"
                    ? "bg-[#C83E3B]/[0.06] border-[#C83E3B]/35"
                    : "bg-[#FAF4E4] border-[#DCD0B8]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A6A53]">
                    Yesterday vs. Today Progress Verdict
                  </span>
                  <div className="mt-1 flex items-center gap-2 flex-wrap">
                    {status === "improved" && delta !== null ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#2E6F40] bg-[#FDFBF7] px-2.5 py-0.5 text-xs sm:text-sm font-bold text-[#2E6F40] -rotate-1">
                        <TrendingUp className="w-4 h-4" />+{delta.toFixed(1)} pts
                        Improved vs. Yesterday
                      </span>
                    ) : status === "focus" && delta !== null ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#C83E3B] bg-[#FDFBF7] px-2.5 py-0.5 text-xs sm:text-sm font-bold text-[#C83E3B] -rotate-1">
                        <TrendingDown className="w-4 h-4" />
                        Needs Focus ({delta.toFixed(1)} pts vs. Yesterday)
                      </span>
                    ) : status === "steady" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#7A6A53] bg-[#FDFBF7] px-2.5 py-0.5 text-xs sm:text-sm font-bold text-[#5E5240]">
                        Steady vs. Yesterday (0.0 pts)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBBFA8] bg-[#FDFBF7] px-2.5 py-0.5 text-xs font-semibold text-[#5E5240]">
                        First Benchmark Recorded ({currentEntry.scores.overall}/100)
                      </span>
                    )}
                  </div>
                </div>

                {previousEntry && (
                  <div className="text-right text-[11px] text-[#6B5E4B]">
                    <div>
                      Prev ({formatShortDate(previousEntry.date)}):{" "}
                      <strong className="text-[#26231F]">
                        {previousEntry.scores.overall}
                      </strong>
                    </div>
                    <div>
                      Current ({formatShortDate(selectedDate)}):{" "}
                      <strong className="text-[#26231F]">
                        {currentEntry.scores.overall}
                      </strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Side-by-side Grammar, Vocabulary, Fluency/Tone Bars */}
              <div className="space-y-2.5">
                {skillRows.map((row) => {
                  const diff =
                    row.previous !== null ? row.current - row.previous : null;
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#26231F]">
                          {row.label}
                        </span>
                        <div className="flex items-center gap-2">
                          {row.previous !== null && (
                            <span className="text-[11px] text-[#8B7D68]">
                              Prev {row.previous}
                            </span>
                          )}
                          <span className="font-semibold text-[#26231F]">
                            {row.current}/100
                          </span>
                          {diff !== null && diff !== 0 && (
                            <span
                              className={`text-[11px] font-semibold ${
                                diff > 0 ? "text-[#2E6F40]" : "text-[#C83E3B]"
                              }`}
                            >
                              {diff > 0 ? `+${diff}` : diff}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="relative h-2.5 w-full rounded-full bg-[#E8E0CE] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${row.barColor}`}
                          style={{ width: `${row.current}%` }}
                        />
                        {row.previous !== null && (
                          <div
                            title={`Previous: ${row.previous}`}
                            className="absolute top-0 bottom-0 w-[2px] bg-[#26231F]/65"
                            style={{ left: `${row.previous}%` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-3 font-hand text-[16px] leading-snug text-[#4E4436]">
                &ldquo;{currentEntry.summaryNote}&rdquo;
              </p>
            </div>

            {/* 2. Red-Pen Grammar & Fluency Corrections */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C83E3B] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C83E3B]" />
                Red-Pen Corrections ({currentEntry.mistakes.length})
              </h3>

              {currentEntry.mistakes.length === 0 ? (
                <div className="rounded-xl border border-[#2E6F40]/30 bg-[#2E6F40]/[0.06] px-3.5 py-3 flex items-center gap-2.5 text-xs text-[#2E6F40]">
                  <CheckCheck className="w-4 h-4 shrink-0" />
                  <span>
                    Spotless mechanics! Zero red-pen errors on this page.
                  </span>
                </div>
              ) : (
                <ul className="space-y-2">
                  {currentEntry.mistakes.map((mistake, idx) => (
                    <li
                      key={`${mistake.original}-${idx}`}
                      className="rounded-xl border border-[#E5D7C6] bg-[#FDFBF7]/95 px-3.5 py-2.5 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-sm">
                        <span className="font-serif text-[#7A6A53] line-through decoration-[#C83E3B] decoration-2">
                          {mistake.original}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C83E3B] shrink-0" />
                        <span className="font-hand text-[18px] text-[#C83E3B]">
                          {mistake.correction}
                        </span>
                      </div>
                      <p className="text-xs text-[#5E5240] mt-1 leading-relaxed">
                        {mistake.reason}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              {/* Purpose-Tailored Natural / Native Rewrite Box */}
              <div className="rounded-xl border border-[#2E6F40]/30 bg-[#F4FAF6] p-3.5 shadow-2xs">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-bold text-[#2E6F40]">
                    <Feather className="w-3.5 h-3.5" />
                    {purposeCfg.rewriteTitle}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${purposeCfg.badgeColor}`}
                  >
                    {purposeCfg.shortLabel}
                  </span>
                </div>
                <p className="font-serif text-sm leading-relaxed text-[#26231F]">
                  {currentEntry.naturalRewrite}
                </p>
              </div>
            </div>

            {/* 3. Tilted Yellow New Words Sticky Note with "+ Save" to Word Bank */}
            {currentEntry.vocabUpgrades.length > 0 && (
              <div className="pt-1 pb-1">
                <div className="relative -rotate-1 hover:rotate-0 transition-transform duration-200 rounded-sm bg-[#FEF08A] border border-[#E6D463] px-4 py-4 sticky-note-shadow">
                  {/* Translucent tape strip */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#FDFBF7]/80 border border-[#DDD3B8]/65 rotate-1 shadow-2xs"
                  />

                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <StickyNote className="w-4 h-4 text-[#7C5E10]" />
                      <h3 className="font-hand text-xl text-[#4A3808] leading-none">
                        New Words Sticky Note
                      </h3>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7C5E10]">
                      Pin to revise &amp; reuse
                    </span>
                  </div>

                  <div className="space-y-3">
                    {currentEntry.vocabUpgrades.map((item, idx) => {
                      const alreadyPinned = isPinned(item.advanced);
                      return (
                        <div
                          key={`${item.advanced}-${idx}`}
                          className="border-b border-[#D8C456]/60 last:border-b-0 pb-2.5 last:pb-0"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs px-1.5 py-0.5 rounded bg-[#F5E06B] text-[#6B5416] line-through">
                                {item.basic}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#7C5E10]" />
                              <span className="font-hand text-[19px] text-[#2E6F40] leading-none">
                                {item.advanced}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onPinWord(item)}
                              disabled={alreadyPinned}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                                alreadyPinned
                                  ? "bg-[#2E6F40]/15 text-[#2E6F40] border border-[#2E6F40]/30 cursor-default"
                                  : "bg-[#26231F] text-[#FDFBF7] hover:bg-[#3B3630] shadow-2xs"
                              }`}
                            >
                              {alreadyPinned ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  Pinned
                                </>
                              ) : (
                                <>
                                  <Pin className="w-3 h-3" />+ Save
                                </>
                              )}
                            </button>
                          </div>

                          <p className="text-[11px] text-[#5C4912] mt-1 font-medium">
                            {item.meaning}
                          </p>
                          <p className="font-serif italic text-xs text-[#4A3808]/90 mt-0.5 leading-snug">
                            &ldquo;{item.example}&rdquo;
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 4. Interactive Daily Progress Curve */}
            <ProgressChart
              entries={allEntries}
              activeDate={selectedDate}
              onSelectDate={onSelectDate}
            />
          </>
        )}
      </div>
    </section>
  );
}
