"use client";

import {
  BookHeart,
  Briefcase,
  Check,
  GraduationCap,
  NotebookPen,
  X,
} from "lucide-react";
import { PURPOSE_CONFIGS, type PurposeMode } from "@/types/journal";

interface PurposeOnboardingModalProps {
  isOpen: boolean;
  currentMode: PurposeMode | null;
  canDismiss: boolean;
  onSelectMode: (mode: PurposeMode) => void;
  onClose: () => void;
}

const MODE_ORDER: PurposeMode[] = ["journal", "business", "study"];

const MODE_EXAMPLES: Record<PurposeMode, string> = {
  journal: 'e.g. "very good" → rewarding • "walked" → strolled',
  business: 'e.g. "fix" → resolve • "talk about" → address • "send soon" → expedite',
  study: 'e.g. "show" → demonstrate • "big" → substantial • "important" → pivotal',
};

function ModeIcon({ mode }: { mode: PurposeMode }) {
  if (mode === "business") return <Briefcase className="w-5 h-5" />;
  if (mode === "study") return <GraduationCap className="w-5 h-5" />;
  return <BookHeart className="w-5 h-5" />;
}

export function PurposeOnboardingModal({
  isOpen,
  currentMode,
  canDismiss,
  onSelectMode,
  onClose,
}: PurposeOnboardingModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26231F]/55 backdrop-blur-[3px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="purpose-onboarding-title"
    >
      {/* Physical Notebook Cover Frame */}
      <div className="relative w-full max-w-2xl rounded-[22px] bg-[#5C4E3C] p-2 shadow-2xl my-auto">
        <div className="rounded-[16px] bg-[#FDFBF7] border border-[#D4C7B0] overflow-hidden">
          {/* Notebook Cover Header */}
          <div className="relative px-6 pt-6 pb-5 bg-[#F6EFE0] border-b border-[#E0D4BE]">
            {canDismiss && (
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 p-1.5 rounded-lg text-[#6B5E4B] hover:text-[#26231F] hover:bg-[#E5DEC9]/70 transition cursor-pointer"
                aria-label="Close notebook label selector"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-[#26231F] text-[#FDFBF7] flex items-center justify-center shadow-sm">
                <NotebookPen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A7557]">
                  LexiLog Cover Label
                </span>
                <h2
                  id="purpose-onboarding-title"
                  className="font-serif text-xl sm:text-2xl font-bold text-[#26231F] leading-tight"
                >
                  What is this English notebook for?
                </h2>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#5E5240] leading-relaxed">
              Choose a cover sticker to tailor your writing prompts, vocabulary
              upgrades, and teacher feedback. You can switch notebook labels
              anytime from the top bar.
            </p>
          </div>

          {/* 3 Label Sticker Choices */}
          <div className="p-5 sm:p-6 space-y-3 bg-[#FDFBF7]">
            {MODE_ORDER.map((mode) => {
              const cfg = PURPOSE_CONFIGS[mode];
              const isSelected = currentMode === mode;

              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onSelectMode(mode)}
                  className={`group w-full text-left rounded-2xl border-2 p-4 transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? "border-[#26231F] bg-[#FAF5E8] shadow-md"
                      : "border-[#DFD4BE] bg-[#FDFBF7] hover:border-[#B6A58A] hover:bg-[#FAF6EC] shadow-xs"
                  }`}
                >
                  {/* Colored Notebook Spine Strip */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 bottom-0 w-2"
                    style={{ backgroundColor: cfg.coverAccent }}
                  />

                  <div className="pl-3 flex items-start gap-3.5">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-[#FDFBF7] shrink-0 mt-0.5 shadow-xs"
                      style={{ backgroundColor: cfg.coverAccent }}
                    >
                      <ModeIcon mode={mode} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-base font-bold text-[#26231F]">
                          {cfg.label}
                        </h3>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#26231F] text-[#FDFBF7] px-2.5 py-0.5 text-[11px] font-semibold">
                            <Check className="w-3 h-3" />
                            Active
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#7A6A53] group-hover:text-[#26231F] transition">
                            Select →
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5E5240] mt-1 leading-relaxed">
                        {cfg.description}
                      </p>
                      <p className="mt-2 font-hand text-[15px] text-[#7A6241] bg-[#FEF08A]/45 inline-block px-2 py-0.5 rounded-md border border-[#E7D88A]/70">
                        {MODE_EXAMPLES[mode]}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
