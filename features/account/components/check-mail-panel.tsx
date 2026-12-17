"use client";

import Link from "next/link";
import { useState } from "react";

import { resendConfirmationAction } from "@/features/account/actions/resend-confirmation-action";
import { Button } from "@/components/base/buttons/button";
import { AUTH_GATE_NAV_LINK_CLASS } from "@/components/ui/auth-gate-nav-link";

type CheckMailPanelProps = {
  email: string;
  onUseAnotherAddress: () => void;
};

export function CheckMailPanel({ email, onUseAnotherAddress }: CheckMailPanelProps) {
  const [resendOk, setResendOk] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onResend() {
    setPending(true);
    setFormError(null);
    setResendOk(false);
    try {
      const result = await resendConfirmationAction(email);
      if (!result.ok) {
        setFormError(result.formError ?? "Nie udało się wysłać linku.");
        return;
      }
      setResendOk(true);
    } catch {
      setFormError("Nie udało się wysłać linku.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-display-xs font-semibold text-primary">Sprawdź skrzynkę</h1>
      <p>
        Wysłaliśmy link na {email}.
      </p>
      <p className="text-secondary">Link działa przez 1 godzinę.</p>
      {resendOk && <p role="status">Wysłaliśmy link ponownie.</p>}
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
      <Button type="button" onClick={onResend} isDisabled={pending}>
        Wyślij link ponownie
      </Button>
      <Button type="button" color="secondary" onClick={onUseAnotherAddress}>
        Użyj innego adresu
      </Button>
      <p className="text-sm text-secondary">
        <Link href="/login" className={AUTH_GATE_NAV_LINK_CLASS}>
          Zaloguj się
        </Link>
        {" · "}
        <Link href="/forgot-password" className={AUTH_GATE_NAV_LINK_CLASS}>
          Nie pamiętam hasła
        </Link>
      </p>
    </div>
  );
}