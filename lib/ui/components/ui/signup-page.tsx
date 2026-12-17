"use client";

import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { signupAction } from "@/features/account/actions/signup-action";
import { CheckMailPanel } from "@/features/account/components/check-mail-panel";
import { useAuthViewSwitch } from "@/components/ui/auth-view";
import { GoogleOAuthButton } from "@/components/ui/google-oauth-button";
import {
  TurnstileField,
  type TurnstileFieldHandle,
} from "@/features/account/components/turnstile-field";
import { AUTH_GATE_NAV_LINK_CLASS } from "@/components/ui/auth-gate-nav-link";
export function SignupPage() {
  const router = useRouter();
  const showAuthView = useAuthViewSwitch();
  const turnstileRef = useRef<TurnstileFieldHandle>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [checkMailEmail, setCheckMailEmail] = useState<string | null>(null);

  function resetCaptcha() {
    turnstileRef.current?.resetAfterFailure();
    setCaptchaToken(
      process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setFieldErrors({});
    setFormError(null);

    if (!captchaToken) {
      setFieldErrors({ captcha: "Potwierdź, że nie jesteś automatem." });
      setPending(false);
      return;
    }

    if (password !== passwordConfirm) {
      setFieldErrors({ passwordConfirm: "Hasła nie są takie same." });
      setPending(false);
      return;
    }

    try {
      const result = await signupAction({ email, password, captchaToken });
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        resetCaptcha();
        return;
      }
      setCheckMailEmail(result.email);
    } catch {
      setFormError("Nie udało się wysłać linku.");
      resetCaptcha();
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
          setEmail("");
          setPassword("");
          setPasswordConfirm("");
          setCaptchaToken(
            process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
          );
          router.replace("/signup");
        }}
      />
    );
  }

  return (
    <>
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold text-gray-900">Rejestracja</h1>
            <p className="text-gray-600">
              Masz już konto?{" "}
              <a
                href="/login"
                className={AUTH_GATE_NAV_LINK_CLASS}
                onClick={(event) => {
                  event.preventDefault();
                  showAuthView("login");
                }}
              >
                Zaloguj się
              </a>
            </p>
          </div>

          {formError && (
            <p role="alert" className="mb-4 text-sm text-red-600">
              {formError}
            </p>
          )}

          <form onSubmit={onSubmit} className="space-y-6" noValidate>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="signup-email">
                Adres e-mail
              </label>
              <input
                id="signup-email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Adres e-mail"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
              />
              {fieldErrors.email && (
                <p id="signup-email-error" className="mt-1 text-sm text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-medium text-gray-700"
                htmlFor="signup-password"
              >
                Hasło (co najmniej 8 znaków)
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Hasło"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "signup-password-error" : undefined}
                />
                <button
                  type="button"
                  tabIndex={-1}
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
                <p id="signup-password-error" className="mt-1 text-sm text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-medium text-gray-700"
                htmlFor="signup-password-confirm"
              >
                Potwierdź hasło
              </label>
              <div className="relative">
                <input
                  id="signup-password-confirm"
                  type={showPassword ? "text" : "password"}
                  name="passwordConfirm"
                  autoComplete="new-password"
                  value={passwordConfirm}
                  onChange={(event) => setPasswordConfirm(event.target.value)}
                  placeholder="Potwierdź hasło"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  aria-invalid={Boolean(fieldErrors.passwordConfirm)}
                  aria-describedby={
                    fieldErrors.passwordConfirm ? "signup-password-confirm-error" : undefined
                  }
                />
                <button
                  type="button"
                  tabIndex={-1}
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
              {fieldErrors.passwordConfirm && (
                <p id="signup-password-confirm-error" className="mt-1 text-sm text-red-600">
                  {fieldErrors.passwordConfirm}
                </p>
              )}
            </div>

            <TurnstileField
              ref={turnstileRef}
              tabIndex={0}
              onToken={setCaptchaToken}
              invalid={Boolean(fieldErrors.captcha)}
            />
            {fieldErrors.captcha && (
              <p className="text-sm text-red-600">{fieldErrors.captcha}</p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-xl bg-black px-4 py-3 font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
            >
              Załóż konto
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">lub</span>
              </div>
            </div>

            <GoogleOAuthButton label="Zarejestruj się przez Google" />
          </form>
    </>
  );
}