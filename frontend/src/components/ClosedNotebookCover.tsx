"use client";

import {
  ArrowRight,
  BookHeart,
  BookOpen,
  Briefcase,
  Check,
  Flame,
  GraduationCap,
} from "lucide-react";
import {
  PURPOSE_CONFIGS,
  type PurposeMode,
  type ThemeMode,
} from "@/types/journal";

interface ClosedNotebookCoverProps {
  themeMode: ThemeMode;
  purposeMode: PurposeMode;
  streak: number;
  totalPages: number;
  wordBankCount: number;
  averageScore: number | null;
  isFlippingOpen: boolean;
  onSelectPurpose: (mode: PurposeMode) => void;
  onOpenNotebook: () => void;
}

const COVER_RINGS = 12;
const MODES: PurposeMode[] = ["journal", "business", "study"];

function PurposeIcon({ mode }: { mode: PurposeMode }) {
  if (mode === "business") return <Briefcase className="w-3.5 h-3.5" />;
  if (mode === "study") return <GraduationCap className="w-3.5 h-3.5" />;
  return <BookHeart className="w-3.5 h-3.5" />;
}

export function ClosedNotebookCover({
  themeMode,
  purposeMode,
  streak,
  totalPages,
  wordBankCount,
  averageScore,
  isFlippingOpen,
  onSelectPurpose,
  onOpenNotebook,
}: ClosedNotebookCoverProps) {
  const activePurpose = PURPOSE_CONFIGS[purposeMode];
  const isMidnight = themeMode === "midnight";

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-2 sm:py-4 book-stage">
      <div
        className={`notebook-close-animate relative w-full max-w-[540px] max-h-[calc(100vh-88px)] flex items-stretch ${
          isFlippingOpen ? "cover-flipping-out" : ""
        }`}
      >
        {/* Left-Edge Metallic Spiral Wire Binding (Brushed Silver for Sage, Brushed Gold for Midnight) */}
        <div
          aria-hidden="true"
          className="relative z-20 -mr-4 flex flex-col justify-between py-6 select-none"
        >
          {Array.from({ length: COVER_RINGS }).map((_, idx) => (
            <div key={idx} className="relative flex items-center h-5">
              <div
                className={`w-10 h-2.5 rounded-full shadow-[0_3px_5px_rgba(20,24,22,0.45)] flex items-center justify-center border ${
                  isMidnight
                    ? "bg-gradient-to-b from-[#F9E7A8] via-[#C9A033] to-[#6E5311] border-[#8A691B]/70"
                    : "bg-gradient-to-b from-[#F7F9F8] via-[#A9B4AE] to-[#56625B] border-[#6E7A73]/60"
                }`}
              >
                <div className="w-7 h-[1.5px] rounded-full bg-white/70 -translate-y-[1.5px]" />
              </div>
              <span
                className={`-ml-2 w-3 h-3 rounded-full shadow-inner ring-1 ${
                  isMidnight
                    ? "bg-[#0D0B0A] ring-[#8A6F34]"
                    : "bg-[#2C3A30] ring-[#5C7062]"
                }`}
              />
            </div>
          ))}
        </div>

        {/* Hardcover Book Body: Botanical Sage Linen (#7C9082) or Midnight Leather (#1C1917) */}
        <div
          onClick={onOpenNotebook}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenNotebook();
            }
          }}
          aria-label="Open LexiLog spiral notebook"
          className={`group relative flex-1 rounded-r-[20px] rounded-l-[8px] pl-9 pr-14 sm:pr-16 py-5 sm:py-6 flex flex-col justify-between gap-4 cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 border ${
            isMidnight
              ? "cover-midnight-leather text-[#F6EFE0] border-[#4A3B23] closed-book-pages-edge-midnight"
              : "cover-sage-linen text-[#2B2B28] border-[#617567] closed-book-pages-edge"
          }`}
        >
          {/* Subtle Stitched Border */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-3 rounded-r-[14px] rounded-l-[4px] border border-dashed ${
              isMidnight ? "border-[#D4AF37]/40" : "border-[#FAF8F5]/45"
            }`}
          />

          {/* Vertical Elastic Closure Band strictly along the far right edge (right-5) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 bottom-0 right-5 w-4 shadow-[0_0_8px_rgba(0,0,0,0.4)] border-x ${
              isMidnight
                ? "bg-gradient-to-r from-[#0F0D0C] via-[#26201B] to-[#0B0A09] border-[#D4AF37]/40"
                : "bg-gradient-to-r from-[#2D3C31] via-[#3F5244] to-[#263329] border-[#5C7062]/60"
            }`}
          />

          {/* Hanging String Paper Tag attached cleanly over the Elastic Band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-1 z-20 flex flex-col items-center"
          >
            <div
              className={`w-[1.5px] h-5 rotate-6 origin-top ${
                isMidnight ? "bg-[#D4AF37]" : "bg-[#FAF8F5]/80"
              }`}
            />
            <div
              className={`w-[64px] rounded-md shadow-md px-1.5 py-1.5 text-center rotate-2 border ${
                isMidnight
                  ? "bg-[#26211D] border-[#D4AF37]/60 text-[#F6EFE0]"
                  : "bg-[#FAF8F5] border-[#B6C2B9] text-[#2B2B28]"
              }`}
            >
              <div
                className={`mx-auto mb-1 w-1.5 h-1.5 rounded-full ring-1 ${
                  isMidnight
                    ? "bg-[#D4AF37] ring-[#8C6E21]"
                    : "bg-[#7C9082] ring-[#4D6252]"
                }`}
              />
              <div className="text-[10px] font-bold inline-flex items-center justify-center gap-0.5 leading-none">
                <Flame className="w-2.5 h-2.5 text-[#D96B55]" />
                {streak}d
              </div>
              <div
                className={`text-[9px] mt-0.5 leading-tight ${
                  isMidnight ? "text-[#C9BDA6]" : "text-[#5E6A62]"
                }`}
              >
                {totalPages} pgs
              </div>
              {averageScore !== null && (
                <div
                  className={`mt-1 pt-0.5 border-t font-hand text-[12px] leading-none ${
                    isMidnight
                      ? "border-[#4A3B23] text-[#E6C567]"
                      : "border-[#D2D9D4] text-[#2E6F40]"
                  }`}
                >
                  {averageScore} avg
                </div>
              )}
            </div>
          </div>

          {/* Colored Ribbon Bookmark peeking from bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 right-14 w-3.5 h-8 rounded-b-sm shadow-md opacity-95"
            style={{
              backgroundColor: isMidnight
                ? "#D4AF37"
                : activePurpose.coverAccent,
            }}
          />

          {/* Top Stitched Linen / Gold-Foil Title Label */}
          <div
            className={`relative z-10 mr-4 rounded-xl border-2 px-4 py-3 shadow-[0_5px_14px_rgba(20,26,22,0.18)] -rotate-[0.4deg] group-hover:rotate-0 transition-transform duration-300 ${
              isMidnight
                ? "bg-[#26211D] border-[#D4AF37]/65 text-[#F6EFE0]"
                : "bg-[#FAF8F5] border-[#C7D0C9] text-[#2B2B28]"
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-1.5 rounded-lg border border-dashed ${
                isMidnight ? "border-[#D4AF37]/30" : "border-[#B8C4BC]"
              }`}
            />
            <div className="relative">
              <span
                className={`inline-block text-[10px] font-bold uppercase tracking-[0.18em] ${
                  isMidnight ? "text-[#D4AF37]" : "text-[#4D6252]"
                }`}
              >
                {isMidnight ? "Executive Leather Diary" : "Botanical Linen Diary"}
              </span>
              <h2 className="mt-0.5 font-serif text-2xl sm:text-[30px] font-bold tracking-tight leading-none">
                LexiLog
              </h2>
              <p
                className={`mt-1 font-hand text-[16px] leading-tight ${
                  isMidnight ? "text-[#D8CBB3]" : "text-[#4D6252]"
                }`}
              >
                Daily English Diary &amp; Progress Tracker
              </p>
            </div>
          </div>

          {/* Stamped Purpose Mode Selector (non-overlapping, zero text truncation) */}
          <div
            className="relative z-10 pr-2 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.15em] ${
                isMidnight ? "text-[#D4AF37]" : "text-[#FAF8F5]"
              }`}
            >
              <span>Notebook Purpose</span>
              <span
                className={`font-medium normal-case tracking-normal ${
                  isMidnight ? "text-[#C9BDA6]" : "text-[#EEF2EF]"
                }`}
              >
                {wordBankCount} saved words
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {MODES.map((mode) => {
                const cfg = PURPOSE_CONFIGS[mode];
                const isSelected = purposeMode === mode;

                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onSelectPurpose(mode)}
                    className={`w-full text-left rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2.5 transition cursor-pointer ${
                      isMidnight
                        ? isSelected
                          ? "bg-[#2C2621] border-[#D4AF37] text-[#FAF8F5] shadow-sm"
                          : "bg-[#231F1B]/80 border-[#4A3B23] text-[#E6DEC8] hover:bg-[#2C2621]"
                        : isSelected
                          ? "bg-[#FAF8F5] border-[#384A3C] text-[#2B2B28] shadow-sm"
                          : "bg-[#FAF8F5]/82 border-[#B8C4BC]/70 text-[#2B2B28] hover:bg-[#FAF8F5]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-7 w-7 rounded-lg text-[#FAF8F5] flex items-center justify-center shrink-0 shadow-2xs"
                        style={{
                          backgroundColor: isMidnight
                            ? "#B5902B"
                            : cfg.coverAccent,
                        }}
                      >
                        <PurposeIcon mode={mode} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-tight">
                          {cfg.shortLabel}
                        </div>
                        <div
                          className={`text-[11px] leading-snug mt-0.5 ${
                            isMidnight ? "text-[#C9BDA6]" : "text-[#556058]"
                          }`}
                        >
                          {cfg.tagline}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${
                          isMidnight
                            ? "bg-[#D4AF37] text-[#1C1917]"
                            : "bg-[#4D6252] text-[#FAF8F5]"
                        }`}
                      >
                        <Check className="w-2.5 h-2.5" />
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tactile Forest-Sage / Gold "OPEN NOTEBOOK →" Primary Button */}
          <div className="relative z-10 pr-2 pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenNotebook();
              }}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold tracking-wide shadow-md transition active:scale-[0.99] cursor-pointer ${
                isMidnight
                  ? "bg-gradient-to-r from-[#D4AF37] to-[#C29B2C] hover:from-[#E0BD49] hover:to-[#CFA736] text-[#1C1917]"
                  : "bg-[#384A3C] hover:bg-[#2C3B2F] text-[#FAF8F5]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>OPEN NOTEBOOK</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
