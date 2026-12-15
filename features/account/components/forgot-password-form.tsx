"use client";

import Link from "next/link";
import { useState } from "react";

import { requestPasswordRecoveryAction } from "@/features/account/actions/request-password-recovery-action";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";

export function ForgotPasswordForm() {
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
    <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-display-xs font-semibold text-primary">Nie pamiętam hasła</h1>
      <Input
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
        isInvalid={Boolean(fieldErrors.email)}
        hint={fieldErrors.email}
      />
      {message && (
        <p role="status" className="text-sm text-secondary">
          {message}
        </p>
      )}
      <Button type="submit" isDisabled={pending}>
        Wyślij link
      </Button>
      <p className="text-sm text-secondary">
        <Link href="/login" className="underline">
          Wróć do logowania
        </Link>
      </p>
    </form>
  );
}