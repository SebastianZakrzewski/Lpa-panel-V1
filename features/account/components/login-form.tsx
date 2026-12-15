"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { signInAction } from "@/features/account/actions/sign-in-action";
import { resendConfirmationAction } from "@/features/account/actions/resend-confirmation-action";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";

import { CheckMailPanel } from "./check-mail-panel";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deadLink = searchParams.get("reason") === "otp_expired";
  const returnPath = searchParams.get("returnPath") ?? undefined;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [checkMailEmail, setCheckMailEmail] = useState<string | null>(null);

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
      router.push(result.redirectTo);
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

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex w-full flex-col gap-4 rounded-2xl bg-primary p-4 shadow-sm ring-1 ring-secondary"
    >
      <h1 className="text-display-xs font-semibold text-primary">Logowanie</h1>
      {deadLink && (
        <p role="status">
          Ten link nie działa.
        </p>
      )}
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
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
      <Input
        label="Hasło"
        name="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
        isInvalid={Boolean(fieldErrors.password)}
        hint={fieldErrors.password}
      />
      {deadLink && (
        <Button type="button" onClick={onResendLink} isDisabled={pending}>
          Wyślij nowy link
        </Button>
      )}
      <Button type="submit" isDisabled={pending}>
        Zaloguj
      </Button>
      <p className="text-sm text-secondary">
        <Link href="/forgot-password" className="text-link underline">
          Nie pamiętam hasła
        </Link>
        {" · "}
        <Link href="/signup" className="text-link underline">
          Załóż konto trenera
        </Link>
      </p>
    </form>
  );
}