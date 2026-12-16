"use client";

import { useState } from "react";
import {
  Cloud,
  CloudOff,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  UserCheck,
  X,
} from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { UserSession } from "@/types/journal";

interface AuthModalProps {
  isOpen: boolean;
  session: UserSession;
  onClose: () => void;
  onSignOut: () => Promise<void>;
}

export function AuthModal({
  isOpen,
  session,
  onClose,
  onSignOut,
}: AuthModalProps) {
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const supabaseReady = isSupabaseConfigured();

  const handleGoogleSignIn = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    setErrorMessage(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined" ? window.location.origin : undefined,
      },
    });
    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);

    if (authTab === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMessage(error.message);
      } else {
        onClose();
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMessage(error.message);
      } else {
        setStatusMessage(
          "Account created! Check your inbox to confirm your email, or sign in right away if email confirmation is disabled."
        );
      }
    }

    setLoading(false);
  };

  const handleSignOutClick = async () => {
    setLoading(true);
    await onSignOut();
    setLoading(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#26231F]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FDFBF7] border border-[#D4C7B0] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5DEC9] bg-[#F7F1E3]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#2E6F40] text-[#FDFBF7] flex items-center justify-center">
              {session.isGuest ? (
                <Cloud className="w-4 h-4" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2
                id="auth-modal-title"
                className="font-serif text-lg font-bold text-[#26231F] leading-tight"
              >
                {session.isGuest ? "Cloud Sync & Sign In" : "Your LexiLog Account"}
              </h2>
              <p className="text-[11px] text-[#6B5E4B]">
                {session.isGuest
                  ? "Sync your diary pages & Word Bank across devices"
                  : "Synced with Supabase PostgreSQL"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B5E4B] hover:text-[#26231F] hover:bg-[#E5DEC9]/60 transition cursor-pointer"
            aria-label="Close sign-in modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!session.isGuest ? (
            /* Signed-in Account View */
            <div className="space-y-4">
              <div className="rounded-xl border border-[#2E6F40]/30 bg-[#F4FAF6] p-4 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#2E6F40]">
                  Cloud Sync Active
                </div>
                <div className="font-serif text-base font-semibold text-[#26231F]">
                  {session.fullName || "LexiLog Writer"}
                </div>
                {session.email && (
                  <div className="text-xs text-[#5E5240]">{session.email}</div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSignOutClick}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C83E3B]/40 bg-[#FDFBF7] hover:bg-[#C83E3B]/10 text-[#C83E3B] px-4 py-2.5 text-xs font-semibold transition cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                Sign Out &amp; Return to Guest Mode
              </button>
            </div>
          ) : !supabaseReady ? (
            /* Graceful Guest Mode notice when Supabase env vars aren't configured */
            <div className="space-y-4">
              <div className="rounded-xl border border-[#DFC957] bg-[#FEF08A]/45 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#5C4912]">
                  <CloudOff className="w-4 h-4" />
                  Running in Local Guest Mode
                </div>
                <p className="text-xs leading-relaxed text-[#4A3808]">
                  All your diary pages, scores, and Word Bank flashcards are
                  saved automatically in this browser&apos;s{" "}
                  <code className="px-1 py-0.5 rounded bg-[#FDFBF7] text-[11px]">
                    localStorage
                  </code>
                  . To enable Google OAuth &amp; PostgreSQL cloud sync, add{" "}
                  <code className="px-1 py-0.5 rounded bg-[#FDFBF7] text-[11px]">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{" "}
                  and{" "}
                  <code className="px-1 py-0.5 rounded bg-[#FDFBF7] text-[11px]">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>{" "}
                  in{" "}
                  <code className="px-1 py-0.5 rounded bg-[#FDFBF7] text-[11px]">
                    .env.local
                  </code>{" "}
                  and run{" "}
                  <code className="px-1 py-0.5 rounded bg-[#FDFBF7] text-[11px]">
                    supabase/schema.sql
                  </code>
                  .
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl bg-[#26231F] hover:bg-[#3A352F] text-[#FDFBF7] px-4 py-2.5 text-xs font-semibold shadow-sm transition cursor-pointer"
              >
                Continue as Guest
              </button>
            </div>
          ) : (
            /* Full Supabase Sign In / Sign Up Form */
            <div className="space-y-4">
              {/* Google OAuth Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#CFC2AA] bg-white hover:bg-[#FAF6EC] text-[#26231F] px-4 py-2.5 text-xs font-semibold shadow-2xs transition cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-[#2E6F40]" />
                Continue with Google
              </button>

              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-[#E5DEC9]" />
                <span className="bg-[#FDFBF7] px-2.5 text-[11px] text-[#8B7D68] shrink-0">
                  or with email
                </span>
                <div className="w-full border-t border-[#E5DEC9]" />
              </div>

              {/* Sign In / Sign Up Tabs */}
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#EFE8D8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("signin");
                    setErrorMessage(null);
                    setStatusMessage(null);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    authTab === "signin"
                      ? "bg-[#FDFBF7] text-[#26231F] shadow-2xs"
                      : "text-[#6B5E4B]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("signup");
                    setErrorMessage(null);
                    setStatusMessage(null);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    authTab === "signup"
                      ? "bg-[#FDFBF7] text-[#26231F] shadow-2xs"
                      : "text-[#6B5E4B]"
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                <div>
                  <label
                    htmlFor="lexilog-auth-email"
                    className="block text-xs font-semibold text-[#26231F] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="lexilog-auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#CFC2AA] bg-white px-3.5 py-2 text-sm text-[#26231F] focus:outline-none focus:ring-2 focus:ring-[#2E6F40]/40 focus:border-[#2E6F40]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lexilog-auth-password"
                    className="block text-xs font-semibold text-[#26231F] mb-1"
                  >
                    Password
                  </label>
                  <input
                    id="lexilog-auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#CFC2AA] bg-white px-3.5 py-2 text-sm text-[#26231F] focus:outline-none focus:ring-2 focus:ring-[#2E6F40]/40 focus:border-[#2E6F40]"
                  />
                </div>

                {errorMessage && (
                  <p className="text-xs text-[#C83E3B] bg-[#C83E3B]/10 border border-[#C83E3B]/30 rounded-lg px-3 py-2">
                    {errorMessage}
                  </p>
                )}

                {statusMessage && (
                  <p className="text-xs text-[#2E6F40] bg-[#2E6F40]/10 border border-[#2E6F40]/30 rounded-lg px-3 py-2">
                    {statusMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E6F40] hover:bg-[#245933] text-[#FDFBF7] px-4 py-2.5 text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                  {authTab === "signin" ? "Sign In with Email" : "Sign Up"}
                </button>
              </form>

              <button
                type="button"
                onClick={onClose}
                className="w-full text-center text-xs font-medium text-[#6B5E4B] hover:text-[#26231F] py-1 cursor-pointer"
              >
                Continue as Guest (Local Only)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
