"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { signupAction } from "@/features/account/actions/signup-action";
import {
  TurnstileField,
  type TurnstileFieldHandle,
} from "@/features/account/components/turnstile-field";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";

import { CheckMailPanel } from "./check-mail-panel";

export function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [checkMailEmail, setCheckMailEmail] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const turnstileRef = useRef<TurnstileFieldHandle>(null);

  if (checkMailEmail) {
    return (
      <CheckMailPanel
        email={checkMailEmail}
        onUseAnotherAddress={() => {
          setCheckMailEmail(null);
          setEmail("");
          setPassword("");
          setCaptchaToken(
            process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
          );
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

    if (!captchaToken) {
      setFieldErrors({ captcha: "Potwierdź, że nie jesteś automatem." });
      setPending(false);
      return;
    }

    try {
      const result = await signupAction({ email, password, captchaToken });

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        turnstileRef.current?.resetAfterFailure();
        setCaptchaToken(
          process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
        );
        return;
      }

      setCheckMailEmail(result.email);
    } catch {
      setFormError("Nie udało się wysłać linku.");
      turnstileRef.current?.resetAfterFailure();
      setCaptchaToken(
        process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true" ? "local-bypass" : null,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-display-xs font-semibold text-primary">Rejestracja</h1>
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
        label="Hasło (co najmniej 8 znaków)"
        name="password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        isInvalid={Boolean(fieldErrors.password)}
        hint={fieldErrors.password}
      />
      <TurnstileField
        ref={turnstileRef}
        tabIndex={0}
        onToken={setCaptchaToken}
        invalid={Boolean(fieldErrors.captcha)}
      />
      {fieldErrors.captcha && (
        <p className="text-sm text-error-primary">{fieldErrors.captcha}</p>
      )}
      <Button type="submit" isDisabled={pending}>
        Załóż konto
      </Button>
      <p className="text-sm text-secondary">
        <Link href="/login" className="underline">
          Masz konto? Zaloguj
        </Link>
      </p>
    </form>
  );
}