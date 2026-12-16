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

const COVER_RINGS = 12;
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
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-2 sm:py-4 book-stage">
      <div
        className={`notebook-close-animate relative w-full max-w-[540px] max-h-[calc(100vh-88px)] flex items-stretch ${
          isFlippingOpen ? "cover-flipping-out" : ""
        }`}
      >
        {/* Left-Edge Metallic Spiral Wire Binding */}
        <div
          aria-hidden="true"
          className="relative z-20 -mr-4 flex flex-col justify-between py-6 select-none"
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
          className="group relative flex-1 rounded-r-[20px] rounded-l-[8px] kraft-cover-surface text-[#26231F] pl-9 pr-14 sm:pr-16 py-5 sm:py-6 flex flex-col justify-between gap-4 cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 closed-book-pages-edge border border-[#A99272]"
        >
          {/* Subtle Stitched Kraft Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-r-[14px] rounded-l-[4px] border border-dashed border-[#5C4033]/35"
          />

          {/* Vertical Dark-Brown Elastic Closure Band positioned cleanly at right-5 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 right-5 w-4 bg-gradient-to-r from-[#2D1B18] via-[#3E2723] to-[#261613] shadow-[0_0_8px_rgba(38,22,19,0.42)] border-x border-[#5C4033]/50"
          />

          {/* Hanging String Paper Tag attached cleanly over the Elastic Band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-1 z-20 flex flex-col items-center"
          >
            <div className="w-[1.5px] h-5 bg-[#6D4C41] rotate-6 origin-top" />
            <div className="w-[62px] rounded-md bg-[#FDFBF7] border border-[#BFA888] shadow-md px-1.5 py-1.5 text-center rotate-2">
              <div className="mx-auto mb-1 w-1.5 h-1.5 rounded-full bg-[#C8B598] ring-1 ring-[#8C7456]" />
              <div className="text-[10px] font-bold text-[#26231F] inline-flex items-center justify-center gap-0.5 leading-none">
                <Flame className="w-2.5 h-2.5 text-[#E07A5F]" />
                {streak}d
              </div>
              <div className="text-[9px] text-[#7A6A53] mt-0.5 leading-tight">
                {totalPages} pgs
              </div>
              {latestScore !== null && (
                <div className="mt-1 pt-0.5 border-t border-[#E5DEC9] font-hand text-[12px] text-[#2E6F40] leading-none">
                  {latestScore}/100
                </div>
              )}
            </div>
          </div>

          {/* Colored Ribbon Bookmark peeking from bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 right-14 w-3.5 h-8 rounded-b-sm shadow-md opacity-95"
            style={{ backgroundColor: activePurpose.coverAccent }}
          />

          {/* Top Stitched Cream Title Sticker */}
          <div className="relative z-10 mr-4 rounded-xl bg-[#FDFBF7] border-2 border-[#BFA98A] px-4 py-3 shadow-[0_5px_14px_rgba(62,39,35,0.15)] -rotate-[0.5deg] group-hover:rotate-0 transition-transform duration-300">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-1.5 rounded-lg border border-dashed border-[#D4C2A8]"
            />
            <div className="relative">
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A7254]">
                Spiral English Notebook
              </span>
              <h2 className="mt-0.5 font-serif text-2xl sm:text-[30px] font-bold tracking-tight text-[#26231F] leading-none">
                LexiLog
              </h2>
              <p className="mt-1 font-hand text-[16px] text-[#5C4033] leading-tight">
                Daily English Diary &amp; Progress Tracker
              </p>
            </div>
          </div>

          {/* Stamped Purpose Mode Selector (cleanly padded left of the elastic strap, zero text truncation) */}
          <div
            className="relative z-10 pr-2 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.15em] text-[#4E3629]">
              <span>Notebook Purpose Stamp</span>
              <span className="font-medium normal-case tracking-normal text-[#5C4033]">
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
                      isSelected
                        ? "bg-[#FDFBF7] border-[#3E2723] shadow-sm"
                        : "bg-[#FDFBF7]/65 border-[#9E8668]/65 hover:bg-[#FDFBF7]/90"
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
                        <div className="text-[11px] leading-snug text-[#5E5240] mt-0.5">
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

          {/* Prominent Primary "Open Notebook →" CTA directly on the cover */}
          <div className="relative z-10 pr-2 pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenNotebook();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#3E2723] hover:bg-[#26231F] text-[#FDFBF7] px-4 py-2.5 text-sm font-semibold shadow-md transition active:scale-[0.99] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#FEF08A]" />
              <span>Open Notebook</span>
              <ArrowRight className="w-4 h-4 text-[#FEF08A] transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
