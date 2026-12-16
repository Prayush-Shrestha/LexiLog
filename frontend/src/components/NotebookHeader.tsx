"use client";

import {
  Book,
  BookMarked,
  BookOpen,
  Flame,
  KeyRound,
  RefreshCw,
  Server,
  ServerOff,
  Sparkles,
} from "lucide-react";
import {
  PURPOSE_CONFIGS,
  type BackendStatus,
  type PurposeMode,
  type ThemeMode,
} from "@/types/journal";

interface NotebookHeaderProps {
  themeMode: ThemeMode;
  purposeMode: PurposeMode;
  streak: number;
  wordBankCount: number;
  hasCustomKey: boolean;
  isNotebookClosed: boolean;
  backendStatus: BackendStatus;
  onToggleTheme: () => void;
  onToggleNotebookClosed: () => void;
  onOpenPurposeModal: () => void;
  onOpenWordBank: () => void;
  onOpenSettings: () => void;
}

export function NotebookHeader({
  themeMode,
  purposeMode,
  streak,
  wordBankCount,
  hasCustomKey,
  isNotebookClosed,
  backendStatus,
  onToggleTheme,
  onToggleNotebookClosed,
  onOpenPurposeModal,
  onOpenWordBank,
  onOpenSettings,
}: NotebookHeaderProps) {
  const purpose = PURPOSE_CONFIGS[purposeMode];
  const isMidnight = themeMode === "midnight";

  const pillSurface = isMidnight
    ? "bg-[#241F1B] border-[#4A3B23] text-[#F6EFE0] hover:bg-[#2F2823]"
    : "bg-[#FAF8F5] border-[#CFD7D1] text-[#2B2B28] hover:bg-[#F0EFEA]";

  return (
    <header
      className={`max-w-6xl mx-auto w-full px-3 sm:px-6 flex flex-wrap items-center justify-between gap-2.5 ${
        isNotebookClosed ? "pt-3 pb-1.5" : "pt-5 pb-3"
      }`}
    >
      {/* Brand Title */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div
          className={`h-9 w-9 rounded-xl flex items-center justify-center shadow-sm ring-2 ${
            isMidnight
              ? "bg-[#D4AF37] text-[#1C1917] ring-[#4A3B23]"
              : "bg-[#4D6252] text-[#FAF8F5] ring-[#FAF8F5]/70"
          }`}
        >
          <BookOpen className="w-4 h-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className={`font-serif text-xl sm:text-2xl font-bold tracking-tight leading-none ${
                isMidnight ? "text-[#FAF8F5]" : "text-[#2B2B28]"
              }`}
            >
              LexiLog
            </h1>
            {!isNotebookClosed && (
              <button
                type="button"
                onClick={onOpenPurposeModal}
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shadow-2xs transition hover:brightness-95 cursor-pointer ${purpose.badgeColor}`}
                title="Click to switch notebook purpose mode"
              >
                <span>{purpose.shortLabel}</span>
                <RefreshCw className="w-2.5 h-2.5 opacity-75" />
              </button>
            )}
          </div>
          {!isNotebookClosed && (
            <p
              className={`text-xs mt-0.5 ${
                isMidnight ? "text-[#C9BDA6]" : "text-[#58635B]"
              }`}
            >
              {purpose.tagline}
            </p>
          )}
        </div>
      </div>

      {/* Right Desk Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {!isNotebookClosed && (
          <>
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs ${
                isMidnight
                  ? "bg-[#241F1B] border-[#4A3B23] text-[#F6EFE0]"
                  : "bg-[#FAF8F5] border-[#CFD7D1] text-[#2B2B28]"
              }`}
              title="Consecutive days written"
            >
              <Flame className="w-3.5 h-3.5 text-[#D96B55] fill-[#D96B55]/20" />
              <span>
                <strong className="font-semibold">{streak}</strong>-day streak
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleNotebookClosed}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border shadow-xs transition cursor-pointer ${pillSurface}`}
              title="Close notebook cover"
            >
              <Book
                className={`w-3.5 h-3.5 ${
                  isMidnight ? "text-[#D4AF37]" : "text-[#4D6252]"
                }`}
              />
              <span>Close Notebook</span>
            </button>
          </>
        )}

        {/* Discrete Theme Toggle: Botanical Sage Linen vs Midnight Leather & Gold */}
        <button
          type="button"
          onClick={onToggleTheme}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-xs transition cursor-pointer ${
            isMidnight
              ? "bg-[#241F1B] border-[#D4AF37]/60 text-[#F3D578] hover:bg-[#2F2823]"
              : "bg-[#FAF8F5] border-[#B8C4BC] text-[#384A3C] hover:bg-[#EEF2EF]"
          }`}
          title="Switch notebook cover & desk theme"
        >
          <span>{isMidnight ? "Midnight Leather 🌙" : "Sage Linen 🌿"}</span>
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

        {/* FastAPI Backend Status Indicator */}
        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium shadow-xs ${
            backendStatus === "online"
              ? isMidnight
                ? "bg-[#1E2E23] border-[#3C6E4C] text-[#9EE0B2]"
                : "bg-[#2E6F40]/10 border-[#2E6F40]/35 text-[#2E6F40]"
              : isMidnight
                ? "bg-[#241F1B] border-[#4A3B23] text-[#C9BDA6]"
                : "bg-[#FAF8F5] border-[#CFD7D1] text-[#667069]"
          }`}
          title={
            backendStatus === "online"
              ? "Connected to FastAPI backend (http://localhost:8000)"
              : "FastAPI backend offline — saving safely to localStorage"
          }
        >
          {backendStatus === "online" ? (
            <>
              <Server className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-semibold">API Online</span>
            </>
          ) : (
            <>
              <ServerOff className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Local Fallback</span>
            </>
          )}
        </div>

        {/* Gemini API Key Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs transition cursor-pointer ${pillSurface}`}
          title="Configure custom Gemini API key"
        >
          {hasCustomKey ? (
            <>
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  isMidnight ? "text-[#D4AF37]" : "text-[#2E6F40]"
                }`}
              />
              <span
                className={`hidden sm:inline font-semibold ${
                  isMidnight ? "text-[#F3D578]" : "text-[#2E6F40]"
                }`}
              >
                Gemini Active
              </span>
            </>
          ) : (
            <>
              <KeyRound
                className={`w-3.5 h-3.5 ${
                  isMidnight ? "text-[#C9BDA6]" : "text-[#5E6A62]"
                }`}
              />
              <span className="hidden sm:inline">API Key</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
