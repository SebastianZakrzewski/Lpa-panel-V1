"use client";

import { useState } from "react";

import { requestPasswordRecoveryAction } from "@/features/account/actions/request-password-recovery-action";
import { useAuthViewSwitch } from "@/components/ui/auth-view";
import { AUTH_GATE_NAV_LINK_CLASS } from "@/components/ui/auth-gate-nav-link";

export function ForgotPasswordPage() {
  const showAuthView = useAuthViewSwitch();
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setFieldErrors({});
    setMessage(null);
    try {
      const result = await requestPasswordRecoveryAction({ email });
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      setMessage(result.message);
    } catch {
      setMessage("Jeśli konto istnieje, wysłaliśmy link do ustawienia hasła.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">Nie pamiętam hasła</h1>
        <p className="text-gray-600">
          Podaj e-mail powiązany z kontem. Wyślemy link do ustawienia nowego hasła.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="recovery-email">
            Adres e-mail
          </label>
          <input
            id="recovery-email"
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Adres e-mail"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "recovery-email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="recovery-email-error" className="mt-1 text-sm text-red-600">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {message && (
          <p role="status" className="text-sm text-gray-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-black px-4 py-3 font-medium text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
        >
          Wyślij link
        </button>

        <p className="text-center text-sm text-gray-600">
          <a
            href="/login"
            className={AUTH_GATE_NAV_LINK_CLASS}
            onClick={(event) => {
              event.preventDefault();
              showAuthView("login");
            }}
          >
            Wróć do logowania
          </a>
        </p>
      </form>
    </>
  );
}