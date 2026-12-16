"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  FileText,
  Lightbulb,
  Loader2,
  PenLine,
  Sparkles,
  Type,
  Wand2,
} from "lucide-react";
import {
  formatDisplayDate,
  formatShortDate,
  getRelativeDayLabel,
  getTodayKey,
  getTomorrowKey,
  getYesterdayKey,
} from "@/lib/dateUtils";
import { WRITING_PROMPTS } from "@/lib/seedData";
import { PURPOSE_CONFIGS, type PurposeMode } from "@/types/journal";

interface LeftWritingPageProps {
  purposeMode: PurposeMode;
  selectedDate: string;
  draftText: string;
  wordCount: number;
  sentenceCount: number;
  isDirty: boolean;
  isAnalyzing: boolean;
  hasSavedEntry: boolean;
  errorMessage: string | null;
  onSelectDate: (dateKey: string) => void;
  onChangeText: (value: string) => void;
  onCheckAndSave: () => void;
  onLoadSample: () => void;
}

export function LeftWritingPage({
  purposeMode,
  selectedDate,
  draftText,
  wordCount,
  sentenceCount,
  isDirty,
  isAnalyzing,
  hasSavedEntry,
  errorMessage,
  onSelectDate,
  onChangeText,
  onCheckAndSave,
  onLoadSample,
}: LeftWritingPageProps) {
  const [inkStyle, setInkStyle] = useState<"handwritten" | "serif">("handwritten");
  const [promptIndex, setPromptIndex] = useState<number | null>(null);

  const yesterdayKey = getYesterdayKey();
  const todayKey = getTodayKey();
  const tomorrowKey = getTomorrowKey();

  const tabs = [
    { key: yesterdayKey, label: "Yesterday", sub: formatShortDate(yesterdayKey), accent: "bg-[#F3E5AB]" },
    { key: todayKey, label: "Today", sub: formatShortDate(todayKey), accent: "bg-[#F8D7CE]" },
    { key: tomorrowKey, label: "Tomorrow", sub: formatShortDate(tomorrowKey), accent: "bg-[#D9ECDF]" },
  ];

  const relativeLabel = getRelativeDayLabel(selectedDate);
  const prompts = WRITING_PROMPTS[purposeMode];
  const activePrompt =
    promptIndex !== null ? prompts[promptIndex % prompts.length] : null;

  const handleCyclePrompt = () => {
    setPromptIndex((prev) => (prev === null ? 0 : (prev + 1) % prompts.length));
  };

  return (
    <section
      aria-label="Handwritten Diary Writing Page"
      className="relative flex-1 min-w-0 bg-[#FDFBF7] left-page-crease flex flex-col min-h-[680px] lg:min-h-[800px]"
    >
      {/* Top Physical Paper Bookmark Tabs (Hijo / Aaja / Bholi) */}
      <div className="flex items-end justify-between gap-2 px-4 sm:px-6 pt-4 pb-0 border-b border-[#E5DEC9] bg-[#FAF6EC]/85">
        <div className="flex items-end gap-1.5 overflow-x-auto notebook-scroll">
          {tabs.map((tab) => {
            const isActive = selectedDate === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectDate(tab.key)}
                className={`group relative px-3 sm:px-3.5 py-2 rounded-t-xl border border-b-0 text-left transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-[#FDFBF7] border-[#D4C7B0] text-[#26231F] -mb-[1px] pb-2.5 shadow-[0_-2px_6px_rgba(38,35,31,0.06)]"
                    : "bg-[#EFE8D8]/80 border-transparent hover:bg-[#F5EFE1] text-[#6B5E4B]"
                }`}
              >
                <span
                  className={`block h-1 w-8 rounded-full mb-1.5 transition-opacity ${tab.accent} ${
                    isActive ? "opacity-100" : "opacity-60 group-hover:opacity-90"
                  }`}
                />
                <span className="block text-xs font-semibold leading-none">
                  {tab.label}
                </span>
                <span className="block text-[11px] text-[#7A6A53] leading-tight mt-0.5">
                  {tab.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Date Picker */}
        <label className="hidden sm:inline-flex items-center gap-1.5 mb-2 px-2.5 py-1.5 rounded-lg bg-[#FDFBF7] border border-[#D4C7B0] text-xs text-[#5E5240] hover:border-[#B8AA93] transition cursor-pointer">
          <Calendar className="w-3.5 h-3.5 text-[#E07A5F]" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
            aria-label="Choose diary date"
            className="bg-transparent text-xs font-medium text-[#26231F] focus:outline-none cursor-pointer"
          />
        </label>
      </div>

      {/* Page Date Heading + Ink Font Toggle + Prompt / Sample Tools */}
      <div className="relative pl-[70px] pr-5 sm:pr-7 pt-4 pb-3 border-b border-[#D8E2DC]/85 space-y-2.5">
        {/* Continuous Vertical Red Margin Line (56px from left) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[56px] w-[1.5px] bg-[#E07A5F]/70"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#26231F]">
              {formatDisplayDate(selectedDate)}
            </h2>
            {relativeLabel && (
              <span className="font-hand text-sm px-2 py-0.5 rounded-md bg-[#FEF08A]/75 text-[#5C4912] border border-[#E7D36C]">
                {relativeLabel}
              </span>
            )}
          </div>

          {/* Handwritten Pen Ink vs. Neat Serif Toggle */}
          <button
            type="button"
            onClick={() =>
              setInkStyle((prev) =>
                prev === "handwritten" ? "serif" : "handwritten"
              )
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#D4C7B0] bg-[#FAF6EC] hover:bg-[#F3EBDA] text-[11px] font-medium text-[#4E4436] transition cursor-pointer"
            title="Switch between Handwritten Pen Ink and Neat Serif font"
          >
            {inkStyle === "handwritten" ? (
              <>
                <PenLine className="w-3.5 h-3.5 text-[#C83E3B]" />
                <span>Handwritten Ink</span>
              </>
            ) : (
              <>
                <Type className="w-3.5 h-3.5 text-[#3D5A80]" />
                <span>Neat Serif</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile date input + Prompt & Sample helpers */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) onSelectDate(e.target.value);
            }}
            aria-label="Choose diary date"
            className="sm:hidden rounded-md border border-[#D4C7B0] bg-white px-2 py-1 text-xs text-[#26231F]"
          />

          <button
            type="button"
            onClick={handleCyclePrompt}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#DFC957] bg-[#FEF08A]/65 hover:bg-[#FEF08A] text-[11px] font-semibold text-[#5C4912] transition cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-[#9C7411]" />
            Need an idea?
          </button>

          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-[#CBBFA8] bg-[#FAF6EC] hover:bg-[#F3EBDA] text-[11px] font-medium text-[#5E5240] transition cursor-pointer"
            title={`Fill a realistic ${PURPOSE_CONFIGS[purposeMode].shortLabel} sample`}
          >
            <Wand2 className="w-3.5 h-3.5 text-[#E07A5F]" />
            Fill Sample Entry
          </button>
        </div>

        {/* Active Writing Prompt Callout */}
        {activePrompt && (
          <div className="rounded-xl bg-[#FEF08A]/45 border border-[#E5D376] px-3 py-2 text-xs text-[#4A3808] flex items-start justify-between gap-2">
            <p className="leading-relaxed">
              <strong className="font-semibold">Prompt:</strong> {activePrompt}
            </p>
            <button
              type="button"
              onClick={() => setPromptIndex(null)}
              className="text-[11px] text-[#7C5E10] hover:text-[#26231F] shrink-0 cursor-pointer"
            >
              Hide
            </button>
          </div>
        )}
      </div>

      {/* Ruled Paper Writing Area (exact 34px rhythm + 56px red margin) */}
      <div className="relative flex-1 flex flex-col">
        {/* Vertical Red Margin Rule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[56px] w-[1.5px] bg-[#E07A5F]/70 z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[52px] w-[1px] bg-[#E07A5F]/20 z-10"
        />

        <textarea
          value={draftText}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder={
            purposeMode === "business"
              ? "Draft your standup update, client email, or project note on the lines..."
              : purposeMode === "study"
                ? "Write your essay paragraph, argument, or reading reflection on the lines..."
                : "Dear Diary, write about your day in English right on the ruled lines..."
          }
          spellCheck={false}
          aria-label="English notebook writing area"
          className={`notebook-ruled-textarea flex-1 w-full min-h-[408px] lg:min-h-[510px] pl-[70px] pr-5 sm:pr-7 pt-[1px] pb-9 resize-none text-[#26231F] placeholder:text-[#A39682] focus:outline-none ${
            inkStyle === "handwritten"
              ? "font-hand text-[21px] leading-[34px] tracking-[0.01em]"
              : "font-serif text-[17px] leading-[34px]"
          }`}
        />
      </div>

      {/* Inline Error Banner */}
      {errorMessage && (
        <div className="mx-5 mb-2 rounded-lg border border-[#C83E3B]/35 bg-[#C83E3B]/10 px-3 py-2 text-xs text-[#C83E3B]">
          {errorMessage}
        </div>
      )}

      {/* Bottom Status & Check/Save CTA */}
      <div className="relative pl-[70px] pr-5 sm:pr-7 py-4 border-t border-[#E5DEC9] bg-[#FAF6EC]/80 flex flex-wrap items-center justify-between gap-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[56px] w-[1.5px] bg-[#E07A5F]/40"
        />

        <div className="flex items-center gap-3 text-xs text-[#6B5E4B]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#26231F]">
            <FileText className="w-3.5 h-3.5 text-[#7A6A53]" />
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
          <span className="text-[#C7B9A1]">•</span>
          <span>
            {sentenceCount} {sentenceCount === 1 ? "sentence" : "sentences"}
          </span>
          {hasSavedEntry && !isDirty && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[#2E6F40] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
          {isDirty && draftText.trim().length > 0 && (
            <span className="hidden sm:inline-block text-[11px] font-medium text-[#B86B27]">
              Unsaved edits
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onCheckAndSave}
          disabled={isAnalyzing || draftText.trim().length < 3}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E6F40] hover:bg-[#245933] disabled:bg-[#A69B8A] disabled:cursor-not-allowed text-[#FDFBF7] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-md transition active:scale-[0.99] cursor-pointer"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Checking Page...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-[#FEF08A]" />
              Check &amp; Save Page
            </>
          )}
        </button>
      </div>
    </section>
  );
}
