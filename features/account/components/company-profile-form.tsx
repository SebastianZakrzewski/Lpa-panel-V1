"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { saveCompanyProfileAction } from "@/features/account/actions/save-company-profile-action";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import type { TrainerCompanyRow } from "@/features/account/repositories/trainer-profile-repository";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";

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
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <h1 className="text-display-xs font-semibold text-primary">Profil firmy</h1>
      {success && <p role="status">{success}</p>}
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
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
      <Button type="submit" isDisabled={pending}>
        Zapisz
      </Button>
    </form>
  );
}