"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { saveCompanyProfileAction } from "@/features/account/actions/save-company-profile-action";
import { uploadTrainerAvatarAction } from "@/features/account/actions/upload-trainer-avatar-action";
import {
  SETTLEMENT_CONTRACT,
  SETTLEMENT_INVOICE,
  validateTrainerProfileInput,
  type SettlementKind,
} from "@/features/account/domain/company-profile";
import type { TrainerCompanyRow } from "@/features/account/repositories/trainer-profile-repository";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_FORM_BAR_CLASS,
  TRAINER_HUB_FORM_BAR_INNER_CLASS,
  TRAINER_HUB_QUIET_FIELDS_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { FileUploadField } from "@/lib/ui/components/file-upload-field";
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
  const [firstName, setFirstName] = useState(initial.firstName ?? "");
  const [lastName, setLastName] = useState(initial.lastName ?? "");
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [billingEmail, setBillingEmail] = useState(initial.billingEmail ?? "");
  const [settlementKind, setSettlementKind] = useState<SettlementKind | "">(
    initial.settlementKind ?? "",
  );
  const [companyName, setCompanyName] = useState(initial.companyName ?? "");
  const [companyTaxId, setCompanyTaxId] = useState(initial.companyTaxId ?? "");
  const [companyAddress, setCompanyAddress] = useState(initial.companyAddress ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isDirty =
    firstName !== (saved.firstName ?? "") ||
    lastName !== (saved.lastName ?? "") ||
    phone !== (saved.phone ?? "") ||
    billingEmail !== (saved.billingEmail ?? "") ||
    settlementKind !== (saved.settlementKind ?? "") ||
    companyName !== (saved.companyName ?? "") ||
    companyTaxId !== (saved.companyTaxId ?? "") ||
    companyAddress !== (saved.companyAddress ?? "") ||
    avatarFile !== null;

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
      firstName: String(formData.get("firstName") ?? firstName),
      lastName: String(formData.get("lastName") ?? lastName),
      phone: String(formData.get("phone") ?? phone),
      billingEmail: String(formData.get("billingEmail") ?? billingEmail),
      settlementKind,
      companyName: String(formData.get("companyName") ?? companyName),
      companyTaxId: String(formData.get("companyTaxId") ?? companyTaxId),
      companyAddress: String(formData.get("companyAddress") ?? companyAddress),
    };

    try {
      const clientValidated = validateTrainerProfileInput(submitInput);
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

    let nextAvatarUrl = avatarUrl;
    try {
      if (avatarFile) {
        const photoData = new FormData();
        photoData.set("avatar", avatarFile);
        const uploaded = await uploadTrainerAvatarAction(photoData);
        if (!uploaded.ok) {
          setFormError(uploaded.formError ?? "Nie udało się zapisać zdjęcia.");
          return;
        }
        nextAvatarUrl = uploaded.avatarUrl;
        setAvatarUrl(uploaded.avatarUrl);
        setAvatarFile(null);
      }

      const result = await saveCompanyProfileAction(submitInput);

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        return;
      }

      setSuccess("Profil zapisany.");
      setSaved({
        email: saved.email,
        firstName,
        lastName,
        phone: phone || null,
        billingEmail: billingEmail || null,
        settlementKind: settlementKind === "" ? null : settlementKind,
        companyName: companyName || null,
        companyTaxId: companyTaxId || null,
        companyAddress: companyAddress || null,
        companyPhone: phone || null,
        avatarUrl: nextAvatarUrl,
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
      className={cx(
        "company-settings flex max-w-[992px] flex-col pb-28 [&_[data-label=true]]:text-[13px] [&_[data-label=true]]:font-normal [&_[data-label=true]]:text-primary",
        TRAINER_HUB_QUIET_FIELDS_CLASS,
      )}
    >
      <header className="pb-8">
        <h1 className="text-[28px] font-medium leading-none tracking-[-0.02em] text-primary">
          Profil firmy
        </h1>
      </header>
      {success && <p role="status">{success}</p>}
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
      <section className="grid gap-4 border-t border-black/10 py-8 md:grid-cols-[200px_minmax(0,1fr)] md:items-start md:gap-8">
        <h2 className="text-sm font-normal leading-5 text-primary">Zdjęcie</h2>
        <div className="flex items-center gap-4">
          {avatarPreview || avatarUrl ? (
            <img
              src={avatarPreview ?? avatarUrl ?? ""}
              alt=""
              className="size-16 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-full bg-[#f7f7f7] text-sm text-tertiary">
              {`${firstName.slice(0, 1)}${lastName.slice(0, 1)}`.toLocaleUpperCase("pl-PL") || "—"}
            </span>
          )}
          <FileUploadField
            name="avatar"
            variant="button"
            accept="image/jpeg,image/png,image/webp"
            ariaLabel="Zdjęcie profilowe"
            chooseLabel="Wybierz zdjęcie"
            changeLabel="Zmień zdjęcie"
            isDisabled={pending}
            preferChangeLabel={Boolean(avatarPreview || avatarUrl)}
            selectedFileName={avatarFile?.name ?? null}
            onFileSelect={(file) => {
              setAvatarFile(file);
              setAvatarPreview((current) => {
                if (current) {
                  URL.revokeObjectURL(current);
                }
                return URL.createObjectURL(file);
              });
            }}
            onClear={() => {
              setAvatarFile(null);
              setAvatarPreview((current) => {
                if (current) {
                  URL.revokeObjectURL(current);
                }
                return null;
              });
            }}
          />
        </div>
      </section>
      <section
        id="company-fields"
        className="grid gap-4 border-t border-black/10 py-8 md:grid-cols-[200px_minmax(0,1fr)] md:items-start md:gap-8"
      >
        <h2 className="text-sm font-normal leading-5 text-primary">Dane osobowe</h2>
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-[13px] text-primary">E-mail (logowanie)</p>
            <p className="mt-1 text-[13px] text-tertiary">{initial.email || "—"}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Imię"
              name="firstName"
              value={firstName}
              onChange={setFirstName}
              isInvalid={Boolean(fieldErrors.firstName)}
              hint={fieldErrors.firstName}
              isRequired
            />
            <Input
              label="Nazwisko"
              name="lastName"
              value={lastName}
              onChange={setLastName}
              isInvalid={Boolean(fieldErrors.lastName)}
              hint={fieldErrors.lastName}
              isRequired
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Telefon"
              name="phone"
              value={phone}
              onChange={setPhone}
              isInvalid={Boolean(fieldErrors.phone)}
              hint={fieldErrors.phone}
            />
            <Input
              label="E-mail rozliczeniowy"
              name="billingEmail"
              type="email"
              value={billingEmail}
              onChange={setBillingEmail}
              isInvalid={Boolean(fieldErrors.billingEmail)}
              hint={fieldErrors.billingEmail}
            />
          </div>
        </div>
      </section>
      <section className="grid gap-4 border-t border-black/10 py-8 md:grid-cols-[200px_minmax(0,1fr)] md:items-start md:gap-8">
        <h2 className="text-sm font-normal leading-5 text-primary">Rozliczenie</h2>
        <div>
          <RadioGroup
            aria-label="Forma rozliczenia"
            value={settlementKind}
            onChange={(value) => setSettlementKind(value as SettlementKind)}
            isInvalid={Boolean(fieldErrors.settlementKind)}
          >
            <RadioButton
              value={SETTLEMENT_INVOICE}
              label="Prowadzę działalność gospodarczą i rozliczam się na podstawie faktury"
            />
            <RadioButton
              value={SETTLEMENT_CONTRACT}
              label="Nie mam działalności gospodarczej, rozliczam się umową zlecenia"
            />
          </RadioGroup>
          {fieldErrors.settlementKind ? (
            <p className="mt-2 text-sm text-error-primary">{fieldErrors.settlementKind}</p>
          ) : null}
        </div>
      </section>
      {settlementKind === SETTLEMENT_INVOICE ? (
        <section className="grid gap-4 border-t border-black/10 py-8 md:grid-cols-[200px_minmax(0,1fr)] md:items-start md:gap-8">
          <h2 className="text-sm font-normal leading-5 text-primary">Firma</h2>
          <div className="flex flex-col gap-5">
            <Input
              label="Nazwa firmy"
              name="companyName"
              value={companyName}
              onChange={setCompanyName}
              isInvalid={Boolean(fieldErrors.companyName)}
              hint={fieldErrors.companyName}
              isRequired
            />
            <Input
              label="NIP"
              name="companyTaxId"
              value={companyTaxId}
              onChange={setCompanyTaxId}
              isInvalid={Boolean(fieldErrors.companyTaxId)}
              hint={fieldErrors.companyTaxId}
              isRequired
            />
            <Input
              label="Adres"
              name="companyAddress"
              value={companyAddress}
              onChange={setCompanyAddress}
              isInvalid={Boolean(fieldErrors.companyAddress)}
              hint={fieldErrors.companyAddress}
              isRequired
            />
          </div>
        </section>
      ) : null}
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