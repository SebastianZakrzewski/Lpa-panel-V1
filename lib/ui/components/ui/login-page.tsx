"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { resendConfirmationAction } from "@/features/account/actions/resend-confirmation-action";
import { signInAction } from "@/features/account/actions/sign-in-action";
import { CheckMailPanel } from "@/features/account/components/check-mail-panel";
import { useAuthViewSwitch } from "@/components/ui/auth-view";
import {
  AUTH_GATE_NAV_LINK_CLASS,
  AUTH_GATE_NAV_LINK_SM_CLASS,
} from "@/components/ui/auth-gate-nav-link";
import { resolveLoginReasonAlertMessage } from "@/lib/auth/login-reason-banner";
import { GoogleOAuthButton } from "@/components/ui/google-oauth-button";

export function LoginPage() {
  const router = useRouter();
  const showAuthView = useAuthViewSwitch();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const deadLink = reason === "otp_expired";
  const reasonAlert = resolveLoginReasonAlertMessage(reason);
  const returnPath = searchParams.get("returnPath") ?? undefined;

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [checkMailEmail, setCheckMailEmail] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const result = await signInAction({ email, password, returnPath });
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        return;
      }
      window.location.assign(result.redirectTo);
    } catch {
      setFormError("E-mail lub hasło jest niepoprawne.");
    } finally {
      setPending(false);
    }
  }

  async function onResendLink() {
    if (!email.trim()) {
      setFieldErrors({ email: "Uzupełnij e-mail." });
      return;
    }
    setPending(true);
    try {
      const result = await resendConfirmationAction(email);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        return;
      }
      setCheckMailEmail(result.email);
    } catch {
      setFormError("Nie udało się wysłać linku.");
    } finally {
      setPending(false);
    }
  }

  if (checkMailEmail) {
    return (
      <CheckMailPanel
        email={checkMailEmail}
        onUseAnotherAddress={() => {
          setCheckMailEmail(null);
          router.replace("/signup");
        }}
      />
    );
  }

  return (
    <>
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold text-gray-900">Witaj ponownie</h1>
            <p className="text-gray-600">
              Nie masz konta?{" "}
              <a
                href="/signup"
                className={AUTH_GATE_NAV_LINK_CLASS}
                onClick={(event) => {
                  event.preventDefault();
                  showAuthView("signup");
                }}
              >
                Załóż konto trenera
              </a>
            </p>
          </div>

          {deadLink && (
            <p role="status" className="mb-4 text-sm text-gray-700">
              Ten link nie działa.
            </p>
          )}
          {reasonAlert && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {reasonAlert}
            </p>
          )}
          {formError && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {formError}
            </p>
          )}

          <form onSubmit={onSubmit} className="space-y-6" noValidate>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="email">
                Adres e-mail
              </label>
              <input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Adres e-mail"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
              />
              {fieldErrors.email && (
                <p id="email-error" className="mt-1 text-sm text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="password">
                Hasło
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Hasło"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "password-error" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 hover:bg-gray-100"
                  aria-label={showPassword ? "Ukryj hasło" : "Pokaż hasło"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-500" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-500" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="mt-1 text-sm text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600"
                />
                <span>Zapamiętaj mnie</span>
              </label>
              <a
                href="/forgot-password"
                className={AUTH_GATE_NAV_LINK_SM_CLASS}
                onClick={(event) => {
                  event.preventDefault();
                  showAuthView("forgot-password");
                }}
              >
                Nie pamiętam hasła
              </a>
            </div>

            {deadLink && (
              <button
                type="button"
                onClick={onResendLink}
                disabled={pending}
                className="w-full rounded-xl border border-gray-300 py-3 font-medium text-gray-800 transition-colors hover:bg-gray-50 disabled:opacity-60"
              >
                Wyślij nowy link
              </button>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-black px-4 py-3 font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
            >
              Zaloguj
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">lub</span>
              </div>
            </div>

            <GoogleOAuthButton label="Kontynuuj z Google" returnPath={returnPath} />
          </form>
    </>
  );
}