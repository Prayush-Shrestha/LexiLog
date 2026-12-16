"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck, Trash2, X } from "lucide-react";

interface ApiKeyModalProps {
  isOpen: boolean;
  currentKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export function ApiKeyModal({
  isOpen,
  currentKey,
  onSave,
  onClose,
}: ApiKeyModalProps) {
  const [draftKey, setDraftKey] = useState(currentKey);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftKey(currentKey);
      setShowKey(false);
    }
  }, [isOpen, currentKey]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draftKey.trim());
    onClose();
  };

  const handleClear = () => {
    setDraftKey("");
    onSave("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26231F]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FDFBF7] border border-[#D4C7B0] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DEC9] bg-[#F7F1E3]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#26231F] text-[#FDFBF7] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="api-key-modal-title"
                className="font-serif text-lg font-semibold text-[#26231F] leading-tight"
              >
                Gemini API Settings
              </h2>
              <p className="text-[11px] text-[#6B5E4B]">
                Optional — powers deep AI teacher feedback
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B5E4B] hover:text-[#26231F] hover:bg-[#E5DEC9]/60 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs leading-relaxed text-[#574D3E]">
            LexiLog works right out of the box with its built-in{" "}
            <strong className="text-[#26231F]">Offline Coach</strong>. Paste a
            Google Gemini API key below (or configure{" "}
            <code className="px-1 py-0.5 rounded bg-[#EFE8D8] text-[#26231F] text-[11px]">
              GEMINI_API_KEY
            </code>{" "}
            in <code className="px-1 py-0.5 rounded bg-[#EFE8D8] text-[#26231F] text-[11px]">.env.local</code>) to enable{" "}
            <strong className="text-[#26231F]">gemini-2.5-flash</strong> deep
            reviews.
          </p>

          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="block text-xs font-semibold text-[#26231F] mb-1.5"
            >
              Gemini API Key
            </label>
            <div className="relative">
              <input
                id="gemini-api-key-input"
                type={showKey ? "text" : "password"}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-[#CFC2AA] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#26231F] placeholder:text-[#A59882] focus:outline-none focus:ring-2 focus:ring-[#2E6F40]/40 focus:border-[#2E6F40]"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7A6A53] hover:text-[#26231F] cursor-pointer"
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#F4EFE2] border border-[#E2D8C3] p-3 text-[11px] text-[#5E5240]">
            <ShieldCheck className="w-4 h-4 text-[#2E6F40] shrink-0 mt-0.5" />
            <span>
              Saved locally in your browser&apos;s <code>localStorage</code> and
              forwarded only to your local <code>/api/analyze</code> route.
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            {currentKey ? (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#C83E3B] hover:bg-[#C83E3B]/10 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Key
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#5E5240] hover:bg-[#EFE8D8] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#26231F] text-[#FDFBF7] hover:bg-[#3B3630] transition shadow-sm cursor-pointer"
              >
                Save Key
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
