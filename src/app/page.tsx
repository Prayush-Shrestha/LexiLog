"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiKeyModal } from "@/components/ApiKeyModal";
import { AuthModal } from "@/components/AuthModal";
import { ClosedNotebookCover } from "@/components/ClosedNotebookCover";
import { NotebookHeader } from "@/components/NotebookHeader";
import { NotebookSpread } from "@/components/NotebookSpread";
import { PurposeOnboardingModal } from "@/components/PurposeOnboardingModal";
import { SavedPagesStrip } from "@/components/SavedPagesStrip";
import { WordBankDrawer } from "@/components/WordBankDrawer";
import {
  calculateStreak,
  countSentences,
  countWords,
  findNearestPreviousEntry,
  getTodayKey,
} from "@/lib/dateUtils";
import { analyzeOffline } from "@/lib/offlineAnalyzer";
import {
  createSeedEntriesForMode,
  createSeedWordBank,
  SAMPLE_DRAFTS,
} from "@/lib/seedData";
import {
  GUEST_SESSION,
  loadApiKey,
  loadWorkspaceData,
  persistJournalEntry,
  persistPurpose,
  persistWordBankDelete,
  persistWordBankUpsert,
  saveApiKey,
} from "@/lib/storageService";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  AnalyzeResponsePayload,
  JournalEntry,
  PurposeMode,
  SyncState,
  UserSession,
  VocabUpgrade,
  WordBankItem,
} from "@/types/journal";

export default function LexiLogPage() {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<UserSession>(GUEST_SESSION);
  const [syncState, setSyncState] = useState<SyncState>("guest");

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
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Hydrate auth session + workspace data (Supabase Cloud Sync or Guest LocalStorage)
  useEffect(() => {
    let active = true;
    const today = getTodayKey();
    setCustomApiKey(loadApiKey());

    const bootstrap = async (targetSession: UserSession) => {
      const loaded = await loadWorkspaceData(targetSession);
      if (!active) return;
      setSession(targetSession);
      setPurposeMode(loaded.purposeMode);
      setEntries(loaded.entries);
      setWordBank(loaded.wordBank);
      setSyncState(loaded.syncState);
      setSelectedDate((prev) => prev || today);
      setDraftText((prevDraft) => {
        const dateKey = today;
        return prevDraft || loaded.entries[dateKey]?.rawText || "";
      });
      setHydrated(true);
    };

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      void bootstrap(GUEST_SESSION);
      return () => {
        active = false;
      };
    }

    const resolveUser = async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const user = data.user;
        if (user) {
          await bootstrap({
            id: user.id,
            email: user.email ?? null,
            fullName:
              (typeof user.user_metadata?.full_name === "string"
                ? user.user_metadata.full_name
                : null) ?? user.email?.split("@")[0] ?? null,
            avatarUrl:
              typeof user.user_metadata?.avatar_url === "string"
                ? user.user_metadata.avatar_url
                : null,
            isGuest: false,
          });
        } else {
          await bootstrap(GUEST_SESSION);
        }
      } catch {
        await bootstrap(GUEST_SESSION);
      }
    };

    void resolveUser();

    const { data: authSub } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        const user = nextSession?.user;
        if (user) {
          void bootstrap({
            id: user.id,
            email: user.email ?? null,
            fullName:
              (typeof user.user_metadata?.full_name === "string"
                ? user.user_metadata.full_name
                : null) ?? user.email?.split("@")[0] ?? null,
            avatarUrl:
              typeof user.user_metadata?.avatar_url === "string"
                ? user.user_metadata.avatar_url
                : null,
            isGuest: false,
          });
        } else {
          void bootstrap(GUEST_SESSION);
        }
      }
    );

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(GUEST_SESSION);
    setSyncState("guest");
  }, []);

  const handleOpenNotebook = useCallback(() => {
    if (isNotebookOpen || isFlippingOpen) return;
    void persistPurpose(purposeMode, session);
    setIsFlippingOpen(true);
    window.setTimeout(() => {
      setIsNotebookOpen(true);
      setIsFlippingOpen(false);
      setFlipKey((prev) => prev + 1);
    }, 280);
  }, [isFlippingOpen, isNotebookOpen, purposeMode, session]);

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
      void persistPurpose(nextMode, session).then(setSyncState);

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
          void persistJournalEntry(todayEntry, merged, session);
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
            void persistWordBankUpsert(firstAdded, nextBank, session);
          }
        }
      }
    },
    [entries, session, wordBank]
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
    saveApiKey(key);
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
      void persistWordBankUpsert(newItem, nextBank, session).then(setSyncState);
    },
    [purposeMode, selectedDate, session, wordBank]
  );

  const handleToggleMastered = useCallback(
    (id: string) => {
      const target = wordBank.find((w) => w.id === id);
      if (!target) return;
      const updated: WordBankItem = { ...target, mastered: !target.mastered };
      const nextBank = wordBank.map((item) =>
        item.id === id ? updated : item
      );
      setWordBank(nextBank);
      void persistWordBankUpsert(updated, nextBank, session).then(setSyncState);
    },
    [session, wordBank]
  );

  const handleDeleteWord = useCallback(
    (id: string) => {
      const target = wordBank.find((w) => w.id === id);
      if (!target) return;
      const nextBank = wordBank.filter((item) => item.id !== id);
      setWordBank(nextBank);
      void persistWordBankDelete(target.term, nextBank, session).then(
        setSyncState
      );
    },
    [session, wordBank]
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
    if (!session.isGuest) setSyncState("syncing");

    const prevPayload = previousEntry
      ? {
          date: previousEntry.date,
          rawText: previousEntry.rawText,
          scores: previousEntry.scores,
        }
      : null;

    const savedTerms = wordBank.map((w) => w.term);

    let analysis: AnalyzeResponsePayload;

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (customApiKey.trim()) {
        headers["x-gemini-api-key"] = customApiKey.trim();
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify({
          date: selectedDate,
          rawText: trimmed,
          purposeMode,
          previousEntry: prevPayload,
          savedWords: savedTerms,
        }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errBody.error || `Request failed (${response.status})`);
      }

      analysis = (await response.json()) as AnalyzeResponsePayload;
    } catch {
      analysis = analyzeOffline(trimmed, purposeMode, prevPayload, savedTerms);
    }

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

    const nextSync = await persistJournalEntry(
      updatedEntry,
      nextEntries,
      session
    );
    setSyncState(nextSync);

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
          void persistWordBankUpsert(item, nextBank, session);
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
    session,
    wordBank,
  ]);

  const allEntriesList = useMemo(() => Object.values(entries), [entries]);
  const latestScore = useMemo(() => {
    const sorted = [...allEntriesList].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return sorted[0]?.scores.overall ?? null;
  }, [allEntriesList]);
  const streak = useMemo(() => calculateStreak(entries), [entries]);
  const wordCount = useMemo(() => countWords(draftText), [draftText]);
  const sentenceCount = useMemo(() => countSentences(draftText), [draftText]);
  const isDirty = (currentEntry?.rawText ?? "") !== draftText;

  if (!hydrated || !selectedDate) {
    return (
      <div className="min-h-screen desk-surface flex items-center justify-center p-6">
        <div className="rounded-2xl bg-[#FDFBF7] border border-[#D4C7B0] px-6 py-4 shadow-md text-sm font-serif text-[#5E5240]">
          Preparing your LexiLog spiral notebook...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen desk-surface flex flex-col">
      <NotebookHeader
        purposeMode={purposeMode}
        streak={streak}
        wordBankCount={wordBank.length}
        hasCustomKey={Boolean(customApiKey.trim())}
        isNotebookClosed={!isNotebookOpen}
        session={session}
        syncState={syncState}
        onToggleNotebookClosed={
          isNotebookOpen ? handleCloseNotebook : handleOpenNotebook
        }
        onOpenPurposeModal={() => setIsPurposeModalOpen(true)}
        onOpenWordBank={() => setIsWordBankOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {!isNotebookOpen ? (
        <ClosedNotebookCover
          purposeMode={purposeMode}
          streak={streak}
          totalPages={allEntriesList.length}
          wordBankCount={wordBank.length}
          latestScore={latestScore}
          isFlippingOpen={isFlippingOpen}
          onSelectPurpose={handleSelectPurposeMode}
          onOpenNotebook={handleOpenNotebook}
        />
      ) : (
        <>
          <NotebookSpread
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

      <AuthModal
        isOpen={isAuthModalOpen}
        session={session}
        onClose={() => setIsAuthModalOpen(false)}
        onSignOut={handleSignOut}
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
