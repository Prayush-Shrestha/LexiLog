"use client";

import { BookMarked, CalendarDays } from "lucide-react";
import {
  countWords,
  formatShortDate,
  formatWeekdayShort,
  getRelativeDayLabel,
} from "@/lib/dateUtils";
import { PURPOSE_CONFIGS, type JournalEntry } from "@/types/journal";

interface SavedPagesStripProps {
  entries: JournalEntry[];
  activeDate: string;
  onSelectDate: (dateKey: string) => void;
}

export function SavedPagesStrip({
  entries,
  activeDate,
  onSelectDate,
}: SavedPagesStripProps) {
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section
      aria-label="Saved Notebook Pages Index"
      className="max-w-6xl mx-auto w-full px-4 sm:px-7 pt-5 pb-8"
    >
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <BookMarked className="w-4 h-4 text-[#7A6A53]" />
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5E5240]">
            Saved Notebook Pages ({sorted.length})
          </h2>
        </div>
        <span className="text-[11px] text-[#7A6A53] hidden sm:inline">
          Click any page card to flip back in time
        </span>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBBFA8] bg-[#FDFBF7]/60 px-4 py-5 text-center text-xs text-[#6B5E4B]">
          Your saved diary pages will appear here.
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 notebook-scroll">
          {sorted.map((entry) => {
            const isSelected = entry.date === activeDate;
            const relLabel = getRelativeDayLabel(entry.date);
            const score = entry.scores.overall;
            const purposeCfg = PURPOSE_CONFIGS[entry.purposeMode];

            return (
              <button
                key={entry.date}
                type="button"
                onClick={() => onSelectDate(entry.date)}
                className={`group shrink-0 w-52 text-left rounded-xl border p-3 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#FDFBF7] border-[#26231F] ring-2 ring-[#26231F]/15 shadow-md -translate-y-0.5"
                    : "bg-[#FDFBF7]/85 border-[#D4C7B0] hover:bg-[#FDFBF7] hover:border-[#B6A58A] shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-[#7A6A53] font-medium">
                      <CalendarDays className="w-3 h-3 text-[#E07A5F]" />
                      <span>{formatWeekdayShort(entry.date)}</span>
                      <span>•</span>
                      <span className="text-[#26231F] font-semibold">
                        {formatShortDate(entry.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      {relLabel && (
                        <span className="font-hand text-[12px] px-1.5 rounded bg-[#FEF08A]/75 text-[#5C4912]">
                          {relLabel}
                        </span>
                      )}
                      <span
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ${purposeCfg.badgeColor}`}
                      >
                        {purposeCfg.shortLabel}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 font-hand text-base leading-none border ${
                      score >= 78
                        ? "bg-[#2E6F40]/10 text-[#2E6F40] border-[#2E6F40]/30"
                        : score >= 68
                          ? "bg-[#FEF08A]/70 text-[#5C4912] border-[#DFC957]"
                          : "bg-[#C83E3B]/10 text-[#C83E3B] border-[#C83E3B]/30"
                    }`}
                  >
                    {score}
                  </span>
                </div>

                <p className="mt-2 font-serif text-xs text-[#574D3E] line-clamp-2 leading-relaxed">
                  {entry.rawText.trim() || "Empty draft page"}
                </p>

                <div className="mt-2 pt-1.5 border-t border-[#ECE4D3] flex items-center justify-between text-[10px] text-[#8B7D68]">
                  <span>{countWords(entry.rawText)} words</span>
                  <span className="font-medium group-hover:text-[#26231F] transition">
                    {isSelected ? "Open now" : "Flip page →"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
