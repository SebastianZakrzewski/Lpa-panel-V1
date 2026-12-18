"use client";

import { useState } from "react";

import { OAUTH_RETURN_PATH_COOKIE } from "@/lib/auth/oauth-return-path-cookie";
import { isSafeRelativeReturnPath } from "@/lib/auth/is-safe-relative-return-path";
import { createUserSupabaseClient } from "@/lib/supabase/client";

import { cx } from "@/utils/cx";

type GoogleOAuthButtonProps = {
  label: string;
  className?: string;
  returnPath?: string;
};

function secureCookieSuffix(protocol: string): string {
  return protocol === "https:" ? "; Secure" : "";
}

export function clearOAuthReturnPathCookie(protocol: string): void {
  const secure = secureCookieSuffix(protocol);
  document.cookie = `${OAUTH_RETURN_PATH_COOKIE}=; path=/; max-age=0; SameSite=Lax${secure}`;
}

export function setOAuthReturnPathCookie(returnPath: string, protocol: string): void {
  const secure = secureCookieSuffix(protocol);
  document.cookie = `${OAUTH_RETURN_PATH_COOKIE}=${encodeURIComponent(returnPath)}; path=/; max-age=600; SameSite=Lax${secure}`;
}

export function syncOAuthReturnPathCookie(returnPath: string | undefined, protocol: string): void {
  if (returnPath !== undefined && isSafeRelativeReturnPath(returnPath)) {
    setOAuthReturnPathCookie(returnPath, protocol);
    return;
  }
  clearOAuthReturnPathCookie(protocol);
}

export function buildGoogleOAuthCallbackRedirectTo(origin: string): string {
  return `${origin}/auth/callback`;
}

export function GoogleOAuthButton({ label, className, returnPath }: GoogleOAuthButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setPending(true);
    setError(null);
    const protocol = window.location.protocol;
    try {
      syncOAuthReturnPathCookie(returnPath, protocol);
      const supabase = createUserSupabaseClient();
      const redirectTo = buildGoogleOAuthCallbackRedirectTo(window.location.origin);
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });
      if (oauthError) {
        clearOAuthReturnPathCookie(protocol);
        setError("Nie udało się przejść do logowania Google.");
        setPending(false);
      }
    } catch {
      clearOAuthReturnPathCookie(protocol);
      setError("Nie udało się przejść do logowania Google.");
      setPending(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        disabled={pending}
        aria-busy={pending}
        onClick={onClick}
        className={cx(
          "flex w-full items-center justify-center rounded-xl border border-gray-300 px-4 py-3",
          "transition-colors hover:bg-gray-50 disabled:opacity-60",
        )}
      >
        <GoogleMark className="mr-2 h-5 w-5 shrink-0" />
        <span className="text-sm font-medium text-gray-700">{label}</span>
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}