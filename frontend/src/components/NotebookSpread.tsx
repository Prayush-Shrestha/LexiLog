"use client";

import { Book } from "lucide-react";
import { LeftWritingPage } from "@/components/LeftWritingPage";
import { RightFeedbackPage } from "@/components/RightFeedbackPage";
import { SpiralSpine } from "@/components/SpiralSpine";
import type {
  JournalEntry,
  PurposeMode,
  VocabUpgrade,
  WordBankItem,
} from "@/types/journal";

interface NotebookSpreadProps {
  purposeMode: PurposeMode;
  selectedDate: string;
  flipKey: number;
  isClosing: boolean;
  draftText: string;
  wordCount: number;
  sentenceCount: number;
  isDirty: boolean;
  isAnalyzing: boolean;
  errorMessage: string | null;
  currentEntry: JournalEntry | null;
  previousEntry: JournalEntry | null;
  allEntries: JournalEntry[];
  wordBank: WordBankItem[];
  onSelectDate: (dateKey: string) => void;
  onChangeText: (value: string) => void;
  onCheckAndSave: () => void;
  onLoadSample: () => void;
  onPinWord: (upgrade: VocabUpgrade) => void;
  onCloseNotebook: () => void;
}

export function NotebookSpread({
  purposeMode,
  selectedDate,
  flipKey,
  isClosing,
  draftText,
  wordCount,
  sentenceCount,
  isDirty,
  isAnalyzing,
  errorMessage,
  currentEntry,
  previousEntry,
  allEntries,
  wordBank,
  onSelectDate,
  onChangeText,
  onCheckAndSave,
  onLoadSample,
  onPinWord,
  onCloseNotebook,
}: NotebookSpreadProps) {
  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-7 book-stage">
      {/* Kraft Hardcover Outer Backing */}
      <div
        className={`relative rounded-[24px] bg-[#A99272] p-2 sm:p-2.5 notebook-cover-shadow book-open-3d ${
          isClosing ? "spread-closing-out" : ""
        }`}
      >
        {/* Outer Corner Quick-Close Bookmark Tab */}
        <button
          type="button"
          onClick={onCloseNotebook}
          className="hidden sm:inline-flex items-center gap-1.5 absolute -top-3.5 right-6 z-30 rounded-t-lg bg-[#3E2723] hover:bg-[#26231F] text-[#FDFBF7] px-3 py-1 text-[11px] font-semibold shadow-md border border-[#5C4033] transition cursor-pointer"
          title="Fold notebook shut"
        >
          <Book className="w-3 h-3 text-[#FEF08A]" />
          Close Cover
        </button>

        {/* Layered Paper-Stack Edges + Open Two-Page Spread */}
        <div
          key={flipKey}
          className="page-flip-animate paper-stack-edges flex flex-col lg:flex-row rounded-[14px] overflow-hidden bg-[#FDFBF7] border border-[#D4C7B0]"
        >
          <LeftWritingPage
            purposeMode={purposeMode}
            selectedDate={selectedDate}
            draftText={draftText}
            wordCount={wordCount}
            sentenceCount={sentenceCount}
            isDirty={isDirty}
            isAnalyzing={isAnalyzing}
            hasSavedEntry={Boolean(currentEntry)}
            errorMessage={errorMessage}
            onSelectDate={onSelectDate}
            onChangeText={onChangeText}
            onCheckAndSave={onCheckAndSave}
            onLoadSample={onLoadSample}
          />

          <SpiralSpine />

          <RightFeedbackPage
            purposeMode={purposeMode}
            selectedDate={selectedDate}
            currentEntry={currentEntry}
            previousEntry={previousEntry}
            allEntries={allEntries}
            wordBank={wordBank}
            isAnalyzing={isAnalyzing}
            onSelectDate={onSelectDate}
            onPinWord={onPinWord}
          />
        </div>
      </div>
    </main>
  );
}
