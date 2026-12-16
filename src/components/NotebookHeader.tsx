"use client";

import {
  Book,
  BookMarked,
  BookOpen,
  Cloud,
  CloudOff,
  Flame,
  KeyRound,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  PURPOSE_CONFIGS,
  type PurposeMode,
  type SyncState,
  type UserSession,
} from "@/types/journal";

interface NotebookHeaderProps {
  purposeMode: PurposeMode;
  streak: number;
  wordBankCount: number;
  hasCustomKey: boolean;
  isNotebookClosed: boolean;
  session: UserSession;
  syncState: SyncState;
  onToggleNotebookClosed: () => void;
  onOpenPurposeModal: () => void;
  onOpenWordBank: () => void;
  onOpenAuthModal: () => void;
  onOpenSettings: () => void;
}

export function NotebookHeader({
  purposeMode,
  streak,
  wordBankCount,
  hasCustomKey,
  isNotebookClosed,
  session,
  syncState,
  onToggleNotebookClosed,
  onOpenPurposeModal,
  onOpenWordBank,
  onOpenAuthModal,
  onOpenSettings,
}: NotebookHeaderProps) {
  const purpose = PURPOSE_CONFIGS[purposeMode];

  return (
    <header className="max-w-6xl mx-auto w-full px-3 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
      {/* Brand Title & Clickable Purpose Label Sticker */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#26231F] text-[#FDFBF7] flex items-center justify-center shadow-md ring-2 ring-[#FDFBF7]/60">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-[#26231F] leading-none">
              LexiLog
            </h1>
            <button
              type="button"
              onClick={onOpenPurposeModal}
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shadow-2xs transition hover:brightness-95 cursor-pointer ${purpose.badgeColor}`}
              title="Click to switch notebook purpose mode"
            >
              <span>{purpose.shortLabel}</span>
              <RefreshCw className="w-2.5 h-2.5 opacity-75" />
            </button>
          </div>
          <p className="text-xs text-[#6B5E4B] mt-0.5">{purpose.tagline}</p>
        </div>
      </div>

      {/* Right Desk Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Streak Pill */}
        <div
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FDFBF7] border border-[#D4C7B0] px-3 py-1.5 text-xs font-medium text-[#26231F] shadow-xs"
          title="Consecutive days written"
        >
          <Flame className="w-3.5 h-3.5 text-[#E07A5F] fill-[#E07A5F]/20" />
          <span>
            <strong className="font-semibold">{streak}</strong>-day streak
          </span>
        </div>

        {/* Open / Close Notebook Cover Button */}
        <button
          type="button"
          onClick={onToggleNotebookClosed}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border shadow-xs transition cursor-pointer ${
            isNotebookClosed
              ? "bg-[#26231F] text-[#FDFBF7] border-[#26231F] hover:bg-[#3A352F]"
              : "bg-[#FDFBF7] text-[#26231F] border-[#D4C7B0] hover:bg-[#F3EBDA]"
          }`}
          title={isNotebookClosed ? "Open notebook" : "Close notebook cover"}
        >
          {isNotebookClosed ? (
            <>
              <BookOpen className="w-3.5 h-3.5 text-[#FEF08A]" />
              <span>Open Notebook</span>
            </>
          ) : (
            <>
              <Book className="w-3.5 h-3.5 text-[#7A6A53]" />
              <span>Close Notebook</span>
            </>
          )}
        </button>

        {/* My Word Bank Drawer Toggle */}
        <button
          type="button"
          onClick={onOpenWordBank}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF08A] hover:bg-[#FCE86A] border border-[#DFC957] px-3 py-1.5 text-xs font-semibold text-[#4A3808] shadow-xs transition cursor-pointer"
          title="Open Quick Revision flashcards for your saved sticky-note words"
        >
          <BookMarked className="w-3.5 h-3.5 text-[#7C5E10]" />
          <span>My Word Bank ({wordBankCount})</span>
        </button>

        {/* Sign In / Cloud Sync Badge */}
        <button
          type="button"
          onClick={onOpenAuthModal}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs transition cursor-pointer ${
            !session.isGuest && syncState === "synced"
              ? "bg-[#2E6F40]/10 border-[#2E6F40]/35 text-[#2E6F40] hover:bg-[#2E6F40]/15"
              : "bg-[#FDFBF7] border-[#D4C7B0] text-[#26231F] hover:bg-[#FAF4E8]"
          }`}
          title={
            session.isGuest
              ? "Sign in to sync your notebook to the cloud"
              : `Signed in as ${session.email ?? "User"}`
          }
        >
          {!session.isGuest ? (
            <>
              <Cloud className="w-3.5 h-3.5 text-[#2E6F40]" />
              <span className="hidden md:inline font-semibold">
                {syncState === "syncing" ? "Syncing..." : "Cloud Synced"}
              </span>
            </>
          ) : (
            <>
              <CloudOff className="w-3.5 h-3.5 text-[#7A6A53]" />
              <span className="hidden md:inline">Sign In / Sync</span>
            </>
          )}
        </button>

        {/* Gemini API Key Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#FDFBF7] hover:bg-[#FAF4E8] border border-[#D4C7B0] px-3 py-1.5 text-xs font-medium text-[#26231F] shadow-xs transition cursor-pointer"
          title="Configure Gemini API key"
        >
          {hasCustomKey ? (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#2E6F40]" />
              <span className="hidden sm:inline text-[#2E6F40] font-semibold">
                Gemini Active
              </span>
            </>
          ) : (
            <>
              <KeyRound className="w-3.5 h-3.5 text-[#7A6A53]" />
              <span className="hidden sm:inline">API Key</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
