"use client";

import { useMemo, useState } from "react";
import {
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  PURPOSE_CONFIGS,
  type PurposeMode,
  type WordBankItem,
} from "@/types/journal";

interface WordBankDrawerProps {
  isOpen: boolean;
  words: WordBankItem[];
  onClose: () => void;
  onToggleMastered: (id: string) => void;
  onDeleteWord: (id: string) => void;
}

type PurposeFilter = "all" | PurposeMode;
type StatusFilter = "all" | "practicing" | "mastered";

export function WordBankDrawer({
  isOpen,
  words,
  onClose,
  onToggleMastered,
  onDeleteWord,
}: WordBankDrawerProps) {
  const [purposeFilter, setPurposeFilter] = useState<PurposeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  const filteredWords = useMemo(() => {
    return words.filter((item) => {
      if (purposeFilter !== "all" && item.purposeMode !== purposeFilter) {
        return false;
      }
      if (statusFilter === "mastered" && !item.mastered) return false;
      if (statusFilter === "practicing" && item.mastered) return false;
      return true;
    });
  }, [words, purposeFilter, statusFilter]);

  if (!isOpen) return null;

  const safeIndex =
    filteredWords.length > 0 ? Math.min(cardIndex, filteredWords.length - 1) : 0;
  const activeCard = filteredWords[safeIndex] ?? null;

  const handleSelectFilter = (nextPurpose: PurposeFilter, nextStatus: StatusFilter) => {
    setPurposeFilter(nextPurpose);
    setStatusFilter(nextStatus);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handlePrev = () => {
    if (filteredWords.length <= 1) return;
    setCardIndex((prev) => (prev - 1 + filteredWords.length) % filteredWords.length);
    setIsFlipped(false);
  };

  const handleNext = () => {
    if (filteredWords.length <= 1) return;
    setCardIndex((prev) => (prev + 1) % filteredWords.length);
    setIsFlipped(false);
  };

  const masteredCount = words.filter((w) => w.mastered).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#26231F]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="word-bank-drawer-title"
    >
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Slide-over Notebook Revision Panel */}
      <aside className="w-full max-w-md bg-[#FDFBF7] border-l-2 border-[#D4C7B0] shadow-2xl flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#F6EFE0] border-b border-[#E0D4BE] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#FEF08A] border border-[#DFC957] text-[#5C4912] flex items-center justify-center shadow-xs">
              <BookMarked className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="word-bank-drawer-title"
                className="font-serif text-lg font-bold text-[#26231F] leading-tight"
              >
                My Word Bank
              </h2>
              <p className="text-[11px] text-[#6B5E4B]">
                {words.length} saved • {masteredCount} mastered • Reuse them for a bonus!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B5E4B] hover:text-[#26231F] hover:bg-[#E5DEC9]/70 transition cursor-pointer"
            aria-label="Close Word Bank drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-[#EAE0CC] bg-[#FAF6EC] space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "journal", "business", "study"] as PurposeFilter[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleSelectFilter(mode, statusFilter)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                  purposeFilter === mode
                    ? "bg-[#26231F] text-[#FDFBF7] border-[#26231F]"
                    : "bg-[#FDFBF7] text-[#5E5240] border-[#D4C7B0] hover:bg-[#F3EBDA]"
                }`}
              >
                {mode === "all" ? "All Modes" : PURPOSE_CONFIGS[mode].shortLabel}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "practicing", "mastered"] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleSelectFilter(purposeFilter, status)}
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                  statusFilter === status
                    ? "bg-[#FEF08A] text-[#4A3808] border border-[#DFC957]"
                    : "text-[#7A6A53] hover:text-[#26231F]"
                }`}
              >
                {status === "all"
                  ? "All Status"
                  : status === "practicing"
                    ? "Keep Practicing"
                    : "Mastered"}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto notebook-scroll p-5 space-y-5">
          {!activeCard ? (
            <div className="rounded-2xl border-2 border-dashed border-[#D4C7B0] bg-[#FAF6EC] p-6 text-center space-y-2">
              <Sparkles className="w-6 h-6 text-[#C4A84E] mx-auto" />
              <p className="font-serif text-sm font-semibold text-[#26231F]">
                No flashcards match this filter
              </p>
              <p className="text-xs text-[#6B5E4B]">
                Pin words from the yellow Sticky Note on your right notebook page
                to build your personal revision deck.
              </p>
            </div>
          ) : (
            <>
              {/* Interactive Sticky-Note Flashcard Flipper */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#7A6A53]">
                  <span className="font-semibold uppercase tracking-wider">
                    Quick Revision Flashcard
                  </span>
                  <span>
                    Card {safeIndex + 1} of {filteredWords.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  className="w-full text-left rounded-xl bg-[#FEF08A] border border-[#E2CE5F] p-5 min-h-[210px] sticky-note-shadow flex flex-col justify-between transition hover:-translate-y-0.5 cursor-pointer relative"
                >
                  {/* Tape Accent */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 bg-[#FDFBF7]/80 border border-[#DDD3B8]/60"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        PURPOSE_CONFIGS[activeCard.purposeMode].badgeColor
                      }`}
                    >
                      {PURPOSE_CONFIGS[activeCard.purposeMode].shortLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B5416]">
                      <RotateCw className="w-3 h-3" />
                      {isFlipped ? "Tap for front" : "Tap to flip"}
                    </span>
                  </div>

                  {!isFlipped ? (
                    <div className="py-5 text-center space-y-2">
                      <div className="font-hand text-4xl text-[#26231F] tracking-wide">
                        {activeCard.term}
                      </div>
                      <p className="text-xs text-[#6B5416]">
                        Upgraded from{" "}
                        <span className="line-through font-medium">
                          {activeCard.basicOrigin}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="py-3 space-y-2.5">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C5E10]">
                          Meaning
                        </span>
                        <p className="text-sm font-medium text-[#26231F] leading-snug mt-0.5">
                          {activeCard.meaning}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C5E10]">
                          Example in Context
                        </span>
                        <p className="font-serif italic text-xs text-[#3F3109] leading-relaxed mt-0.5">
                          &ldquo;{activeCard.example}&rdquo;
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-[#6B5416] pt-2 border-t border-[#DEC95C]/70">
                    <span>
                      Reused{" "}
                      <strong className="text-[#26231F]">
                        {activeCard.timesReused}×
                      </strong>{" "}
                      in diary
                    </span>
                    <span
                      className={`font-semibold ${
                        activeCard.mastered ? "text-[#2E6F40]" : "text-[#8A6213]"
                      }`}
                    >
                      {activeCard.mastered ? "Mastered ✓" : "Practicing"}
                    </span>
                  </div>
                </button>

                {/* Deck Navigation & Mastery Controls */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      disabled={filteredWords.length <= 1}
                      className="p-2 rounded-lg border border-[#D4C7B0] bg-[#FDFBF7] hover:bg-[#F3EBDA] disabled:opacity-40 cursor-pointer"
                      aria-label="Previous flashcard"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={filteredWords.length <= 1}
                      className="p-2 rounded-lg border border-[#D4C7B0] bg-[#FDFBF7] hover:bg-[#F3EBDA] disabled:opacity-40 cursor-pointer"
                      aria-label="Next flashcard"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleMastered(activeCard.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        activeCard.mastered
                          ? "bg-[#FDFBF7] text-[#5E5240] border-[#D4C7B0] hover:bg-[#F3EBDA]"
                          : "bg-[#2E6F40] text-[#FDFBF7] border-[#2E6F40] hover:bg-[#245933]"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {activeCard.mastered ? "Keep Practicing" : "Mark Mastered"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteWord(activeCard.id)}
                      className="p-1.5 rounded-lg border border-[#E5D3CE] text-[#C83E3B] hover:bg-[#C83E3B]/10 transition cursor-pointer"
                      title="Remove from Word Bank"
                      aria-label="Remove word from Word Bank"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Index of All Filtered Words */}
              <div className="space-y-2 pt-2 border-t border-[#E5DEC9]">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#7A6A53]">
                  All Words in Deck ({filteredWords.length})
                </h3>
                <div className="space-y-1.5">
                  {filteredWords.map((item, idx) => {
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCardIndex(idx);
                          setIsFlipped(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition cursor-pointer ${
                          isCurrent
                            ? "bg-[#FAF4E4] border-[#26231F]"
                            : "bg-[#FDFBF7] border-[#E5DEC9] hover:bg-[#FAF6EC]"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="font-hand text-lg text-[#26231F] leading-none">
                            {item.term}
                          </span>
                          <span className="ml-2 text-[11px] text-[#8B7D68]">
                            ({item.basicOrigin})
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-[11px]">
                          {item.timesReused > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-[#2E6F40]/12 text-[#2E6F40] font-semibold">
                              {item.timesReused}×
                            </span>
                          )}
                          {item.mastered && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6F40]" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
