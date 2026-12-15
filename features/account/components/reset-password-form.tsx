"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { updatePasswordAction } from "@/features/account/actions/update-password-action";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";

type ResetPasswordFormProps = {
  deadLink: boolean;
};

export function ResetPasswordForm({ deadLink }: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (deadLink) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
        <h1 className="text-display-xs font-semibold text-primary">Nowe hasło</h1>
        <p role="alert" className="rounded-2xl bg-error-primary/10 p-4 text-sm text-error-primary">
          Ten link nie działa. Poproś o nowy.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex h-max min-h-11 w-full items-center justify-center rounded-full bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary ring-1 ring-secondary"
        >
          Wyślij nowy link
        </Link>
        <p className="text-sm text-secondary">
          <Link href="/login" className="underline">
            Wróć do logowania
          </Link>
        </p>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const result = await updatePasswordAction({ password, passwordConfirm });
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        return;
      }
      router.push(result.redirectTo);
    } catch {
      setFormError("Nie udało się zapisać hasła.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-display-xs font-semibold text-primary">Nowe hasło</h1>
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
      <Input
        label="Nowe hasło (co najmniej 8 znaków)"
        name="password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        isInvalid={Boolean(fieldErrors.password)}
        hint={fieldErrors.password}
      />
      <Input
        label="Powtórz hasło"
        name="passwordConfirm"
        type="password"
        autoComplete="new-password"
        value={passwordConfirm}
        onChange={setPasswordConfirm}
        isInvalid={Boolean(fieldErrors.passwordConfirm)}
        hint={fieldErrors.passwordConfirm}
      />
      <Button type="submit" isDisabled={pending}>
        Zapisz hasło
      </Button>
    </form>
  );
}