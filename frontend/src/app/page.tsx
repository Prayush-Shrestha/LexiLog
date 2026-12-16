"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiKeyModal } from "@/components/ApiKeyModal";
import { ClosedNotebookCover } from "@/components/ClosedNotebookCover";
import { NotebookHeader } from "@/components/NotebookHeader";
import { NotebookSpread } from "@/components/NotebookSpread";
import { PurposeOnboardingModal } from "@/components/PurposeOnboardingModal";
import { SavedPagesStrip } from "@/components/SavedPagesStrip";
import { WordBankDrawer } from "@/components/WordBankDrawer";
import {
  addWordBankRequest,
  analyzeEntryRequest,
  deleteWordBankRequest,
  fetchInitialWorkspace,
  loadLocalApiKey,
  loadLocalTheme,
  patchWordBankRequest,
  saveEntryRequest,
  saveLocalApiKey,
  saveLocalPurpose,
  saveLocalTheme,
} from "@/lib/apiClient";
import {
  calculateStreak,
  countSentences,
  countWords,
  findNearestPreviousEntry,
  getTodayKey,
} from "@/lib/dateUtils";
import {
  createSeedEntriesForMode,
  createSeedWordBank,
  SAMPLE_DRAFTS,
} from "@/lib/seedData";
import type {
  BackendStatus,
  JournalEntry,
  PurposeMode,
  ThemeMode,
  VocabUpgrade,
  WordBankItem,
} from "@/types/journal";

export default function LexiLogPage() {
  const [hydrated, setHydrated] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");

  const [themeMode, setThemeMode] = useState<ThemeMode>("sage");
  const [purposeMode, setPurposeMode] = useState<PurposeMode>("journal");
  const [isPurposeModalOpen, setIsPurposeModalOpen] = useState(false);

  // Closed Kraft Cover vs. Open Two-Page Spread + 3D transitions
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isFlippingOpen, setIsFlippingOpen] = useState(false);
  const [isClosingSpread, setIsClosingSpread] = useState(false);

  const [entries, setEntries] = useState<Record<string, JournalEntry>>({});
  const [wordBank, setWordBank] = useState<WordBankItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [draftText, setDraftText] = useState<string>("");
  const [flipKey, setFlipKey] = useState<number>(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sampleCursor, setSampleCursor] = useState(0);

  const [isWordBankOpen, setIsWordBankOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Hydration-safe initial fetch from FastAPI backend (with localStorage fallback)
  useEffect(() => {
    let active = true;
    const today = getTodayKey();
    setCustomApiKey(loadLocalApiKey());
    setThemeMode(loadLocalTheme());

    void fetchInitialWorkspace().then((data) => {
      if (!active) return;
      setPurposeMode(data.purposeMode);
      setEntries(data.entries);
      setWordBank(data.wordBank);
      setBackendStatus(data.backendStatus);
      setSelectedDate(today);
      setDraftText(data.entries[today]?.rawText ?? "");
      setIsNotebookOpen(false);
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setThemeMode((prev) => {
      const next: ThemeMode = prev === "sage" ? "midnight" : "sage";
      saveLocalTheme(next);
      return next;
    });
  }, []);

  const handleOpenNotebook = useCallback(() => {
    if (isNotebookOpen || isFlippingOpen) return;
    saveLocalPurpose(purposeMode);
    setIsFlippingOpen(true);
    window.setTimeout(() => {
      setIsNotebookOpen(true);
      setIsFlippingOpen(false);
      setFlipKey((prev) => prev + 1);
    }, 280);
  }, [isFlippingOpen, isNotebookOpen, purposeMode]);

  const handleCloseNotebook = useCallback(() => {
    if (!isNotebookOpen || isClosingSpread) return;
    setIsClosingSpread(true);
    window.setTimeout(() => {
      setIsNotebookOpen(false);
      setIsClosingSpread(false);
    }, 260);
  }, [isClosingSpread, isNotebookOpen]);

  const handleSelectPurposeMode = useCallback(
    (nextMode: PurposeMode) => {
      setPurposeMode(nextMode);
      setIsPurposeModalOpen(false);
      setErrorMessage(null);
      saveLocalPurpose(nextMode);

      const hasEntriesForMode = Object.values(entries).some(
        (e) => e.purposeMode === nextMode
      );
      if (!hasEntriesForMode) {
        const seeded = createSeedEntriesForMode(nextMode);
        const today = getTodayKey();
        const merged = { ...entries, ...seeded };
        setEntries(merged);
        setSelectedDate(today);
        setDraftText(seeded[today]?.rawText ?? "");
        setFlipKey((prev) => prev + 1);
        const todayEntry = seeded[today];
        if (todayEntry) {
          void saveEntryRequest(todayEntry, merged).then(setBackendStatus);
        }
      }

      const hasWordsForMode = wordBank.some((w) => w.purposeMode === nextMode);
      if (!hasWordsForMode) {
        const seededWords = createSeedWordBank(nextMode);
        const existingTerms = new Set(
          wordBank.map((w) => w.term.toLowerCase())
        );
        const additions = seededWords.filter(
          (w) => !existingTerms.has(w.term.toLowerCase())
        );
        if (additions.length > 0) {
          const nextBank = [...additions, ...wordBank];
          setWordBank(nextBank);
          const firstAdded = additions[0];
          if (firstAdded) {
            void addWordBankRequest(firstAdded, nextBank).then(setBackendStatus);
          }
        }
      }
    },
    [entries, wordBank]
  );

  const handleSelectDate = useCallback(
    (dateKey: string) => {
      if (dateKey === selectedDate) return;
      setSelectedDate(dateKey);
      setDraftText(entries[dateKey]?.rawText ?? "");
      setErrorMessage(null);
      setFlipKey((prev) => prev + 1);
    },
    [entries, selectedDate]
  );

  const handleSaveApiKey = useCallback((key: string) => {
    setCustomApiKey(key);
    saveLocalApiKey(key);
  }, []);

  const handleLoadSample = useCallback(() => {
    const modeSamples = SAMPLE_DRAFTS[purposeMode];
    const sample = modeSamples[sampleCursor % modeSamples.length];
    if (sample) {
      setDraftText(sample);
      setErrorMessage(null);
      setSampleCursor((prev) => prev + 1);
    }
  }, [purposeMode, sampleCursor]);

  const handlePinWord = useCallback(
    (upgrade: VocabUpgrade) => {
      const normalizedTerm = upgrade.advanced.trim().toLowerCase();
      if (wordBank.some((w) => w.term.toLowerCase() === normalizedTerm)) {
        return;
      }
      const newItem: WordBankItem = {
        id: `wb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        term: upgrade.advanced.trim(),
        basicOrigin: upgrade.basic.trim(),
        meaning: upgrade.meaning.trim(),
        example: upgrade.example.trim(),
        purposeMode,
        savedDate: selectedDate || getTodayKey(),
        mastered: false,
        timesReused: 0,
      };
      const nextBank = [newItem, ...wordBank];
      setWordBank(nextBank);
      void addWordBankRequest(newItem, nextBank).then(setBackendStatus);
    },
    [purposeMode, selectedDate, wordBank]
  );

  const handleToggleMastered = useCallback(
    (id: string) => {
      const target = wordBank.find((w) => w.id === id);
      if (!target) return;
      const nextMastered = !target.mastered;
      const nextBank = wordBank.map((item) =>
        item.id === id ? { ...item, mastered: nextMastered } : item
      );
      setWordBank(nextBank);
      void patchWordBankRequest(id, { mastered: nextMastered }, nextBank).then(
        setBackendStatus
      );
    },
    [wordBank]
  );

  const handleDeleteWord = useCallback(
    (id: string) => {
      const nextBank = wordBank.filter((item) => item.id !== id);
      setWordBank(nextBank);
      void deleteWordBankRequest(id, nextBank).then(setBackendStatus);
    },
    [wordBank]
  );

  const currentEntry = selectedDate ? entries[selectedDate] ?? null : null;
  const previousEntry = useMemo(
    () =>
      selectedDate
        ? findNearestPreviousEntry(entries, selectedDate, purposeMode)
        : null,
    [entries, purposeMode, selectedDate]
  );

  const handleCheckAndSave = useCallback(async () => {
    const trimmed = draftText.trim();
    if (trimmed.length < 3) {
      setErrorMessage(
        "Please write at least a short sentence before checking your page."
      );
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    const prevPayload = previousEntry
      ? {
          date: previousEntry.date,
          rawText: previousEntry.rawText,
          scores: previousEntry.scores,
        }
      : null;

    const savedTerms = wordBank.map((w) => w.term);

    const { result: analysis, backendStatus: analyzeStatus } =
      await analyzeEntryRequest(
        {
          date: selectedDate,
          rawText: trimmed,
          purposeMode,
          previousEntry: prevPayload,
          savedWords: savedTerms,
        },
        customApiKey
      );

    const updatedEntry: JournalEntry = {
      date: selectedDate,
      purposeMode,
      rawText: draftText,
      ...analysis,
      updatedAt: new Date().toISOString(),
    };

    const nextEntries = {
      ...entries,
      [selectedDate]: updatedEntry,
    };
    setEntries(nextEntries);

    const saveStatus = await saveEntryRequest(updatedEntry, nextEntries);
    setBackendStatus(
      analyzeStatus === "online" || saveStatus === "online"
        ? "online"
        : "offline"
    );

    // Increment timesReused for any saved Word Bank terms used in today's entry
    if (analysis.reusedWords.length > 0) {
      const reusedLower = new Set(
        analysis.reusedWords.map((w) => w.toLowerCase())
      );
      const nextBank = wordBank.map((item) =>
        reusedLower.has(item.term.toLowerCase())
          ? { ...item, timesReused: item.timesReused + 1 }
          : item
      );
      setWordBank(nextBank);
      for (const item of nextBank) {
        if (reusedLower.has(item.term.toLowerCase())) {
          void patchWordBankRequest(
            item.id,
            { timesReused: item.timesReused },
            nextBank
          );
        }
      }
    }

    setIsAnalyzing(false);
  }, [
    customApiKey,
    draftText,
    entries,
    previousEntry,
    purposeMode,
    selectedDate,
    wordBank,
  ]);

  const allEntriesList = useMemo(() => Object.values(entries), [entries]);
  const averageScore = useMemo(() => {
    if (allEntriesList.length === 0) return null;
    const sum = allEntriesList.reduce((acc, e) => acc + e.scores.overall, 0);
    return Math.round(sum / allEntriesList.length);
  }, [allEntriesList]);
  const streak = useMemo(() => calculateStreak(entries), [entries]);
  const wordCount = useMemo(() => countWords(draftText), [draftText]);
  const sentenceCount = useMemo(() => countSentences(draftText), [draftText]);
  const isDirty = (currentEntry?.rawText ?? "") !== draftText;

  if (!hydrated || !selectedDate) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-6 ${
          themeMode === "midnight" ? "desk-midnight" : "desk-sage"
        }`}
      >
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#CFD7D1] px-6 py-4 shadow-md text-sm font-serif text-[#4D6252]">
          Preparing your LexiLog spiral notebook...
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        themeMode === "midnight" ? "desk-midnight" : "desk-sage"
      }`}
    >
      <NotebookHeader
        themeMode={themeMode}
        purposeMode={purposeMode}
        streak={streak}
        wordBankCount={wordBank.length}
        hasCustomKey={Boolean(customApiKey.trim())}
        isNotebookClosed={!isNotebookOpen}
        backendStatus={backendStatus}
        onToggleTheme={handleToggleTheme}
        onToggleNotebookClosed={
          isNotebookOpen ? handleCloseNotebook : handleOpenNotebook
        }
        onOpenPurposeModal={() => setIsPurposeModalOpen(true)}
        onOpenWordBank={() => setIsWordBankOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {!isNotebookOpen ? (
        <ClosedNotebookCover
          themeMode={themeMode}
          purposeMode={purposeMode}
          streak={streak}
          totalPages={allEntriesList.length}
          wordBankCount={wordBank.length}
          averageScore={averageScore}
          isFlippingOpen={isFlippingOpen}
          onSelectPurpose={handleSelectPurposeMode}
          onOpenNotebook={handleOpenNotebook}
        />
      ) : (
        <>
          <NotebookSpread
            themeMode={themeMode}
            purposeMode={purposeMode}
            selectedDate={selectedDate}
            flipKey={flipKey}
            isClosing={isClosingSpread}
            draftText={draftText}
            wordCount={wordCount}
            sentenceCount={sentenceCount}
            isDirty={isDirty}
            isAnalyzing={isAnalyzing}
            errorMessage={errorMessage}
            currentEntry={currentEntry}
            previousEntry={previousEntry}
            allEntries={allEntriesList}
            wordBank={wordBank}
            onSelectDate={handleSelectDate}
            onChangeText={setDraftText}
            onCheckAndSave={handleCheckAndSave}
            onLoadSample={handleLoadSample}
            onPinWord={handlePinWord}
            onCloseNotebook={handleCloseNotebook}
          />

          <SavedPagesStrip
            entries={allEntriesList}
            activeDate={selectedDate}
            onSelectDate={handleSelectDate}
          />
        </>
      )}

      <PurposeOnboardingModal
        isOpen={isPurposeModalOpen}
        currentMode={purposeMode}
        canDismiss={true}
        onSelectMode={handleSelectPurposeMode}
        onClose={() => setIsPurposeModalOpen(false)}
      />

      <WordBankDrawer
        isOpen={isWordBankOpen}
        words={wordBank}
        onClose={() => setIsWordBankOpen(false)}
        onToggleMastered={handleToggleMastered}
        onDeleteWord={handleDeleteWord}
      />

      <ApiKeyModal
        isOpen={isSettingsOpen}
        currentKey={customApiKey}
        onSave={handleSaveApiKey}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
