"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { saveCompanyProfileAction } from "@/features/account/actions/save-company-profile-action";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import type { TrainerCompanyRow } from "@/features/account/repositories/trainer-profile-repository";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_FORM_BAR_CLASS,
  TRAINER_HUB_FORM_BAR_INNER_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_QUIET_FIELDS_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type CompanyProfileFormProps = {
  initial: TrainerCompanyRow;
};

export function CompanyProfileForm({ initial }: CompanyProfileFormProps) {
  const router = useRouter();
  const {
    setLeaveDirty,
    clearPendingLeave,
    beginConfirmedNavigation,
    resetLeaveSuppress,
  } = useCompanyLeave();
  const [saved, setSaved] = useState(initial);
  const [companyName, setCompanyName] = useState(initial.companyName ?? "");
  const [companyTaxId, setCompanyTaxId] = useState(initial.companyTaxId ?? "");
  const [companyAddress, setCompanyAddress] = useState(initial.companyAddress ?? "");
  const [companyPhone, setCompanyPhone] = useState(initial.companyPhone ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isDirty =
    companyName !== (saved.companyName ?? "") ||
    companyTaxId !== (saved.companyTaxId ?? "") ||
    companyAddress !== (saved.companyAddress ?? "") ||
    companyPhone !== (saved.companyPhone ?? "");

  useEffect(() => {
    resetLeaveSuppress();
  }, [resetLeaveSuppress]);

  useEffect(() => {
    setLeaveDirty(isDirty);
  }, [isDirty, setLeaveDirty]);

  useEffect(() => {
    return () => setLeaveDirty(false);
  }, [setLeaveDirty]);

  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (isDirty) {
        event.preventDefault();
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(null);

    const formData = new FormData(event.currentTarget);
    const submitInput = {
      companyName: String(formData.get("companyName") ?? companyName),
      companyTaxId: String(formData.get("companyTaxId") ?? companyTaxId),
      companyAddress: String(formData.get("companyAddress") ?? companyAddress),
      companyPhone: String(formData.get("companyPhone") ?? companyPhone),
    };

    try {
      const clientValidated = validateCompanyProfileInput(submitInput);
      if (!clientValidated.ok) {
        setFieldErrors(clientValidated.fieldErrors);
        return;
      }
    } catch {
      setFormError("Nie udało się zapisać.");
      return;
    }

    setPending(true);
    setFieldErrors({});

    try {
      const result = await saveCompanyProfileAction(submitInput);

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        return;
      }

      setSuccess("Profil zapisany.");
      setSaved({
        companyName: companyName || null,
        companyTaxId: companyTaxId || null,
        companyAddress: companyAddress || null,
        companyPhone: companyPhone || null,
      });
      beginConfirmedNavigation();
      setLeaveDirty(false);
      clearPendingLeave();
      router.push(result.redirectTo);
    } catch {
      setFormError("Nie udało się zapisać.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className={cx("flex max-w-[992px] flex-col gap-6 pb-20", TRAINER_HUB_QUIET_FIELDS_CLASS)}
    >
      <header>
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>Profil firmy</h1>
      </header>
      {success && <p role="status">{success}</p>}
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
      <section id="company-fields" className="grid gap-4 md:grid-cols-[224px_minmax(0,1fr)] md:items-start md:gap-8">
        <h2 className="text-sm font-medium leading-5 text-primary">Dane firmy</h2>
        <div className="flex flex-col gap-5">
      <Input
        label="Nazwa firmy"
        name="companyName"
        value={companyName}
        onChange={setCompanyName}
        isInvalid={Boolean(fieldErrors.companyName)}
        hint={fieldErrors.companyName}
      />
      <Input
        label="NIP"
        name="companyTaxId"
        value={companyTaxId}
        onChange={setCompanyTaxId}
        isInvalid={Boolean(fieldErrors.companyTaxId)}
        hint={fieldErrors.companyTaxId}
      />
      <Input
        label="Adres"
        name="companyAddress"
        value={companyAddress}
        onChange={setCompanyAddress}
        isInvalid={Boolean(fieldErrors.companyAddress)}
        hint={fieldErrors.companyAddress}
      />
      <Input
        label="Telefon kontaktowy"
        name="companyPhone"
        value={companyPhone}
        onChange={setCompanyPhone}
        isInvalid={Boolean(fieldErrors.companyPhone)}
        hint={fieldErrors.companyPhone}
      />
        </div>
      </section>
      <div className={TRAINER_HUB_FORM_BAR_CLASS}>
        <div className={TRAINER_HUB_FORM_BAR_INNER_CLASS}>
        <Link
          href="/pulpit"
          className={cx(
            focusRingClassName,
            TRAINER_HUB_BUTTON_SECONDARY_CLASS,
            "inline-flex items-center justify-center text-center no-underline",
          )}
        >
          Anuluj
        </Link>
        <Button type="submit" isDisabled={pending} className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}>
          Zapisz
        </Button>
        </div>
      </div>
    </form>
  );
}