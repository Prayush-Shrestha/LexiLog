"use client";

import {
  BookHeart,
  BookOpen,
  Briefcase,
  Check,
  Flame,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { PURPOSE_CONFIGS, type PurposeMode } from "@/types/journal";

interface ClosedNotebookCoverProps {
  purposeMode: PurposeMode;
  streak: number;
  totalPages: number;
  wordBankCount: number;
  latestScore: number | null;
  isFlippingOpen: boolean;
  onSelectPurpose: (mode: PurposeMode) => void;
  onOpenNotebook: () => void;
}

const COVER_RINGS = 14;
const MODES: PurposeMode[] = ["journal", "business", "study"];

function PurposeIcon({ mode }: { mode: PurposeMode }) {
  if (mode === "business") return <Briefcase className="w-3.5 h-3.5" />;
  if (mode === "study") return <GraduationCap className="w-3.5 h-3.5" />;
  return <BookHeart className="w-3.5 h-3.5" />;
}

export function ClosedNotebookCover({
  purposeMode,
  streak,
  totalPages,
  wordBankCount,
  latestScore,
  isFlippingOpen,
  onSelectPurpose,
  onOpenNotebook,
}: ClosedNotebookCoverProps) {
  const activePurpose = PURPOSE_CONFIGS[purposeMode];

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 sm:py-10 book-stage">
      <div
        className={`notebook-close-animate relative w-full max-w-[490px] flex items-stretch ${
          isFlippingOpen ? "cover-flipping-out" : ""
        }`}
      >
        {/* Left-Edge Metallic Spiral Wire Binding (14 rings) */}
        <div
          aria-hidden="true"
          className="relative z-20 -mr-4 flex flex-col justify-between py-7 select-none"
        >
          {Array.from({ length: COVER_RINGS }).map((_, idx) => (
            <div key={idx} className="relative flex items-center h-5">
              <div className="w-10 h-2.5 rounded-full bg-gradient-to-b from-[#F5F3EE] via-[#837D73] to-[#2F2A25] shadow-[0_3px_5px_rgba(38,35,31,0.45)] border border-[#585148]/60 flex items-center justify-center">
                <div className="w-7 h-[1.5px] rounded-full bg-white/65 -translate-y-[1.5px]" />
              </div>
              <span className="-ml-2 w-3 h-3 rounded-full bg-[#3E2723] shadow-inner ring-1 ring-[#9C866A]" />
            </div>
          ))}
        </div>

        {/* Kraft-Cardboard Hardcover Book Body (#C8B598) */}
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
          className="group relative flex-1 min-h-[560px] sm:min-h-[600px] rounded-r-[22px] rounded-l-[8px] kraft-cover-surface text-[#26231F] pl-10 pr-12 py-8 flex flex-col justify-between cursor-pointer transition-transform duration-300 hover:-translate-y-1 closed-book-pages-edge border border-[#A99272]"
        >
          {/* Subtle Stitched Kraft Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-r-[16px] rounded-l-[4px] border border-dashed border-[#5C4033]/35"
          />

          {/* Vertical Dark-Brown Elastic Closure Band (#3E2723) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 right-7 w-5 bg-gradient-to-r from-[#2D1B18] via-[#3E2723] to-[#261613] shadow-[0_0_10px_rgba(38,22,19,0.45)] border-x border-[#5C4033]/50"
          />

          {/* Hanging String Paper Tag attached to the Elastic Band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-7 right-2 z-20 flex flex-col items-center"
          >
            {/* Twine string */}
            <div className="w-[1.5px] h-7 bg-[#6D4C41] rotate-6 origin-top" />
            {/* Kraft Paper Tag */}
            <div className="w-[74px] rounded-md bg-[#FDFBF7] border border-[#BFA888] shadow-md px-2 py-2 text-center rotate-3">
              <div className="mx-auto mb-1 w-2 h-2 rounded-full bg-[#C8B598] ring-1 ring-[#8C7456]" />
              <div className="text-[11px] font-bold text-[#26231F] inline-flex items-center justify-center gap-0.5 leading-none">
                <Flame className="w-3 h-3 text-[#E07A5F]" />
                {streak}d
              </div>
              <div className="text-[9px] text-[#7A6A53] mt-0.5 leading-tight">
                {totalPages} pages
              </div>
              {latestScore !== null && (
                <div className="mt-1 pt-1 border-t border-[#E5DEC9] font-hand text-[13px] text-[#2E6F40] leading-none">
                  {latestScore}/100
                </div>
              )}
            </div>
          </div>

          {/* Colored Ribbon Bookmark peeking from bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 right-16 w-4 h-10 rounded-b-sm shadow-md opacity-95"
            style={{ backgroundColor: activePurpose.coverAccent }}
          />

          {/* Top Stitched Cream Title Sticker */}
          <div className="relative z-10 mr-8 rounded-xl bg-[#FDFBF7] border-2 border-[#BFA98A] px-5 py-4 shadow-[0_6px_16px_rgba(62,39,35,0.16)] -rotate-[0.6deg] group-hover:rotate-0 transition-transform duration-300">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-lg border border-dashed border-[#D4C2A8]"
            />
            <div className="relative">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A7254]">
                Spiral English Notebook
              </span>
              <h2 className="mt-1 font-serif text-3xl sm:text-[34px] font-bold tracking-tight text-[#26231F] leading-none">
                LexiLog
              </h2>
              <p className="mt-1.5 font-hand text-[17px] text-[#5C4033] leading-snug">
                Daily English Diary &amp; Progress Tracker
              </p>
            </div>
          </div>

          {/* Stamped Purpose Mode Selector Directly on Cover */}
          <div
            className="relative z-10 my-5 mr-8 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#4E3629]">
              Notebook Purpose Stamp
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
                    className={`w-full text-left rounded-xl border-2 px-3.5 py-2.5 flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? "bg-[#FDFBF7] border-[#3E2723] shadow-sm"
                        : "bg-[#FDFBF7]/55 border-[#9E8668]/65 hover:bg-[#FDFBF7]/85"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-7 w-7 rounded-lg text-[#FDFBF7] flex items-center justify-center shrink-0 shadow-2xs"
                        style={{ backgroundColor: cfg.coverAccent }}
                      >
                        <PurposeIcon mode={mode} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#26231F] leading-tight">
                          {cfg.shortLabel}
                        </div>
                        <div className="text-[11px] text-[#5E5240] truncate">
                          {cfg.tagline}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#3E2723] text-[#FDFBF7] px-2 py-0.5 text-[10px] font-semibold shrink-0">
                        <Check className="w-2.5 h-2.5" />
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Open CTA Bar */}
          <div className="relative z-10 mr-8 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#5C4033]/20">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3E2723]">
              <Sparkles className="w-3.5 h-3.5 text-[#5C4033]" />
              {wordBankCount} saved words
            </span>

            <span className="inline-flex items-center gap-2 rounded-xl bg-[#3E2723] group-hover:bg-[#26231F] text-[#FDFBF7] px-4 py-2.5 text-xs font-semibold shadow-md transition-colors">
              <BookOpen className="w-4 h-4 text-[#FEF08A]" />
              Open Notebook
            </span>
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-[#5E5240]">
        Click the cover or elastic band to flip open your notebook.
      </p>
    </main>
  );
}
