"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { saveFacilityAction } from "@/features/facilities/actions/save-facility-action";
import { isActiveLaunchFacilityKindCode } from "@/features/facilities/domain/facility-kind";
import {
  assessFacility,
  formatFacilityGapList,
  type FacilityGapLabel,
} from "@/features/facilities/domain/facility-profile";
import {
  firstFacilityFieldErrorMessage,
  facilityShapeAriaInvalid,
} from "@/features/facilities/domain/facility-field-errors";
import type { FacilityFormState } from "@/features/facilities/domain/facility-form-state";
import {
  FACILITY_COUNTY_PLACEHOLDER,
  FACILITY_COUNTY_PLACEHOLDER_NO_VOIVODESHIP,
  FACILITY_LAUNCH_COMPLETENESS_HINT,
  FACILITY_OFFLINE_MESSAGE,
  FACILITY_SAVE_FAILED,
  FACILITY_SAVED_MESSAGE,
  FACILITY_VOIVODESHIP_PLACEHOLDER,
  INCOMPLETE_CHIP_LABEL,
} from "@/features/facilities/domain/facility-messages";
import {
  countiesForVoivodeship,
  groupCountiesByVoivodeship,
} from "@/features/facilities/domain/facility-county-options";
import type {
  CountyOption,
  FacilityKindOption,
  VoivodeshipOption,
} from "@/features/facilities/repositories/facility-dictionaries-repository";
import { PanelBreadcrumb } from "@/features/account/components/panel-breadcrumb";
import { primaryActionPillClassName } from "@/lib/ui/focus-ring";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";
import { TextArea } from "@/components/base/textarea/textarea";
import { cx } from "@/utils/cx";

export type { FacilityFormState };

const focusRingClassName =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-solid";

const facilitySectionCardClassName =
  "rounded-xl border border-secondary bg-primary p-5 shadow-xs sm:p-6";

const facilityFieldGridClassName = "grid gap-4 sm:grid-cols-2";

type FacilityFormProps = {
  initial: FacilityFormState;
  title?: string;
  kinds: FacilityKindOption[];
  voivodeships: VoivodeshipOption[];
  counties: CountyOption[];
  workshopsSlot?: ReactNode;
};

export function FacilityForm({
  initial,
  title,
  kinds,
  voivodeships,
  counties,
  workshopsSlot,
}: FacilityFormProps) {
  const router = useRouter();
  const {
    setLeaveDirty,
    clearPendingLeave,
    beginConfirmedNavigation,
    resetLeaveSuppress,
    releaseBackGuard,
  } = useCompanyLeave();

  const pendingReplaceFacilityIdRef = useRef<string | null>(null);

  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState<FacilityFormState>(initial);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [gapMessage, setGapMessage] = useState<string | null>(null);
  const [shapeBanner, setShapeBanner] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const postalRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const contactPersonRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement | null>(null);

  const countiesByVoivodeship = useMemo(() => groupCountiesByVoivodeship(counties), [counties]);

  const countyOptions = countiesForVoivodeship(countiesByVoivodeship, form.voivodeshipCode);

  const isDirty =
    form.name !== saved.name ||
    form.kind !== saved.kind ||
    form.city !== saved.city ||
    form.postalCode !== saved.postalCode ||
    form.street !== saved.street ||
    form.voivodeshipCode !== saved.voivodeshipCode ||
    form.countyCode !== saved.countyCode ||
    form.rspo !== saved.rspo ||
    form.website !== saved.website ||
    form.contactPerson !== saved.contactPerson ||
    form.contactPosition !== saved.contactPosition ||
    form.phone !== saved.phone ||
    form.email !== saved.email ||
    form.note !== saved.note;

  useEffect(() => {
    resetLeaveSuppress();
  }, [resetLeaveSuppress]);

  useEffect(() => {
    setLeaveDirty(isDirty);
  }, [isDirty, setLeaveDirty]);

  useEffect(() => {
    const facilityId = pendingReplaceFacilityIdRef.current;
    if (!facilityId || saved.id !== facilityId) {
      return;
    }
    pendingReplaceFacilityIdRef.current = null;
    releaseBackGuard("beforeReplace");
    router.replace(`/facilities/${facilityId}`);
  }, [saved.id, router, releaseBackGuard]);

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

  function onVoivodeshipChange(code: string) {
    setForm((prev) => {
      const nextCountyOptions =
        code !== "" ? (countiesByVoivodeship.get(code) ?? []) : [];
      const countyStillValid = nextCountyOptions.some((c) => c.code === prev.countyCode);
      return {
        ...prev,
        voivodeshipCode: code,
        countyCode: countyStillValid ? prev.countyCode : "",
      };
    });
  }

  function focusFirstFieldError(errors: Record<string, string>) {
    const order = [
      "postalCode",
      "email",
      "name",
      "contactPerson",
      "phone",
      "note",
      "kind",
    ] as const;
    for (const key of order) {
      if (!errors[key]) {
        continue;
      }
      const refMap = {
        postalCode: postalRef,
        email: emailRef,
        name: nameRef,
        contactPerson: contactPersonRef,
        phone: phoneRef,
        note: noteRef,
      } as const;
      if (key in refMap) {
        refMap[key as keyof typeof refMap].current?.focus();
        return;
      }
      if (key === "kind") {
        document.querySelector<HTMLSelectElement>('select[name="kind"]')?.focus();
      }
    }
    if (errors.voivodeshipCode) {
      document.querySelector<HTMLSelectElement>('select[name="voivodeshipCode"]')?.focus();
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccess(null);
    setShapeBanner(null);
    setGapMessage(null);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setFormError(FACILITY_OFFLINE_MESSAGE);
      return;
    }

    const payload = {
      ...form,
      id: form.id,
    };

    const clientAssessment = assessFacility(payload);
    if (!clientAssessment.ok) {
      setFieldErrors(clientAssessment.fieldErrors);
      setShapeBanner(firstFacilityFieldErrorMessage(clientAssessment.fieldErrors));
      focusFirstFieldError(clientAssessment.fieldErrors);
      return;
    }

    setPending(true);
    setFieldErrors({});

    try {
      const result = await saveFacilityAction(payload);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.formError ?? null);
        if (result.fieldErrors) {
          setShapeBanner(firstFacilityFieldErrorMessage(result.fieldErrors));
        }
        focusFirstFieldError(result.fieldErrors ?? {});
        return;
      }

      setSuccess(FACILITY_SAVED_MESSAGE);
      const nextSaved = { ...form };
      if (!form.id) {
        nextSaved.id = result.facilityId;
      }
      setSaved(nextSaved);
      setForm(nextSaved);
      if (!result.isComplete) {
        setGapMessage(
          formatFacilityGapList(result.missingRequired as FacilityGapLabel[]),
        );
      } else {
        setGapMessage(null);
      }
      beginConfirmedNavigation();
      setLeaveDirty(false);
      clearPendingLeave();
      if (!form.id) {
        pendingReplaceFacilityIdRef.current = result.facilityId;
      }
    } catch {
      setFormError(FACILITY_SAVE_FAILED);
    } finally {
      setPending(false);
    }
  }

  const heading = title ?? (form.id ? "Placówka" : "Nowa placówka");
  const assessed = assessFacility(form);
  const showIncomplete = assessed.ok && !assessed.isComplete;

  const kindSelectOptions = [
    { label: "Wybierz…", value: "" },
    ...kinds.map((row) => ({ label: row.label, value: row.code })),
  ];

  const voivodeshipSelectOptions = [
    { label: FACILITY_VOIVODESHIP_PLACEHOLDER, value: "" },
    ...voivodeships.map((row) => ({ label: row.label, value: row.code })),
  ];

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="mx-auto flex w-full max-w-2xl flex-col gap-6 lg:max-w-3xl"
    >
      <PanelBreadcrumb
        items={[
          { label: "Placówki", href: "/facilities" },
          { label: heading },
        ]}
      />
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-display-xs font-semibold text-primary">{heading}</h1>
          {showIncomplete && (
            <span className="rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
              {INCOMPLETE_CHIP_LABEL}
            </span>
          )}
        </div>
        <p className="text-sm text-secondary">{FACILITY_LAUNCH_COMPLETENESS_HINT}</p>
      </header>

      {success && <p role="status">{success}</p>}
      {formError && (
        <p role="alert" className="text-sm text-error-primary">
          {formError}
        </p>
      )}
      {shapeBanner && (
        <p role="alert" className="text-sm text-error-primary">
          {shapeBanner}
        </p>
      )}
      {gapMessage && (
        <p
          role="status"
          className="rounded-lg border border-warning-secondary bg-warning-primary px-4 py-3 text-sm text-warning-primary"
        >
          {gapMessage}
        </p>
      )}

      {workshopsSlot ? <div className="w-full">{workshopsSlot}</div> : null}

      <section className={facilitySectionCardClassName} aria-labelledby="facility-data-heading">
        <h2 id="facility-data-heading" className="text-lg font-semibold text-primary">
          Dane placówki
        </h2>
        <div className={cx(facilityFieldGridClassName, "mt-4")}>
          <div className="sm:col-span-2">
            <Input
              ref={nameRef}
              label="Nazwa"
              name="name"
              value={form.name}
              onChange={(value) => setForm((f) => ({ ...f, name: value }))}
              isInvalid={facilityShapeAriaInvalid("name") && Boolean(fieldErrors.name)}
              hint={fieldErrors.name}
              inputClassName={focusRingClassName}
            />
          </div>
          <div className="sm:col-span-2">
            <NativeSelect
              label="Rodzaj"
              name="kind"
              value={isActiveLaunchFacilityKindCode(form.kind) ? form.kind : ""}
              onChange={(event) => setForm((f) => ({ ...f, kind: event.target.value }))}
              hint={fieldErrors.kind}
              options={kindSelectOptions}
              selectClassName={focusRingClassName}
            />
          </div>
          <Input
            label="Miejscowość"
            name="city"
            value={form.city}
            onChange={(value) => setForm((f) => ({ ...f, city: value }))}
            inputClassName={focusRingClassName}
          />
          <Input
            ref={postalRef}
            label="Kod pocztowy"
            name="postalCode"
            value={form.postalCode}
            onChange={(value) => setForm((f) => ({ ...f, postalCode: value }))}
            isInvalid={Boolean(fieldErrors.postalCode)}
            hint={fieldErrors.postalCode}
            inputClassName={focusRingClassName}
          />
          <div className="sm:col-span-2">
            <Input
              label="Ulica i numer (nieobowiązkowe)"
              name="street"
              value={form.street}
              onChange={(value) => setForm((f) => ({ ...f, street: value }))}
              inputClassName={focusRingClassName}
            />
          </div>
          <NativeSelect
            label="Województwo"
            name="voivodeshipCode"
            value={form.voivodeshipCode}
            onChange={(event) => onVoivodeshipChange(event.target.value)}
            hint={fieldErrors.voivodeshipCode}
            options={voivodeshipSelectOptions}
            selectClassName={focusRingClassName}
          />
          <NativeSelect
            label="Powiat (nieobowiązkowe)"
            name="countyCode"
            value={form.countyCode}
            disabled={form.voivodeshipCode === ""}
            onChange={(event) => setForm((f) => ({ ...f, countyCode: event.target.value }))}
            options={[
              {
                label:
                  form.voivodeshipCode === ""
                    ? FACILITY_COUNTY_PLACEHOLDER_NO_VOIVODESHIP
                    : FACILITY_COUNTY_PLACEHOLDER,
                value: "",
              },
              ...countyOptions.map((row) => ({ label: row.label, value: row.code })),
            ]}
            selectClassName={focusRingClassName}
          />
          <Input
            label="Numer RSPO (nieobowiązkowe)"
            name="rspo"
            value={form.rspo}
            onChange={(value) => setForm((f) => ({ ...f, rspo: value }))}
            inputClassName={focusRingClassName}
          />
          <Input
            label="Strona internetowa (nieobowiązkowe)"
            name="website"
            type="url"
            placeholder="https://example.com"
            value={form.website}
            onChange={(value) => setForm((f) => ({ ...f, website: value }))}
            inputClassName={focusRingClassName}
          />
          <div className="sm:col-span-2">
            <TextArea
              label="Notatka (nieobowiązkowe)"
              name="note"
              value={form.note}
              onChange={(value) => setForm((f) => ({ ...f, note: value }))}
              textAreaRef={noteRef}
              isInvalid={facilityShapeAriaInvalid("note") && Boolean(fieldErrors.note)}
              hint={fieldErrors.note}
            />
          </div>
        </div>
      </section>

      <section className={facilitySectionCardClassName} aria-labelledby="facility-contact-heading">
        <h2 id="facility-contact-heading" className="text-lg font-semibold text-primary">
          Kontakt
        </h2>
        <div className={cx(facilityFieldGridClassName, "mt-4")}>
          <Input
            label="Osoba kontaktowa (nieobowiązkowe)"
            name="contactPerson"
            value={form.contactPerson}
            onChange={(value) => setForm((f) => ({ ...f, contactPerson: value }))}
            ref={contactPersonRef}
            isInvalid={
              facilityShapeAriaInvalid("contactPerson") &&
              Boolean(fieldErrors.contactPerson)
            }
            hint={fieldErrors.contactPerson}
            inputClassName={focusRingClassName}
          />
          <Input
            label="Stanowisko (nieobowiązkowe)"
            name="contactPosition"
            value={form.contactPosition}
            onChange={(value) => setForm((f) => ({ ...f, contactPosition: value }))}
            inputClassName={focusRingClassName}
          />
          <Input
            label="Telefon (nieobowiązkowe)"
            name="phone"
            value={form.phone}
            onChange={(value) => setForm((f) => ({ ...f, phone: value }))}
            ref={phoneRef}
            isInvalid={facilityShapeAriaInvalid("phone") && Boolean(fieldErrors.phone)}
            hint={fieldErrors.phone}
            inputClassName={focusRingClassName}
          />
          <Input
            ref={emailRef}
            label="E-mail (nieobowiązkowe)"
            name="email"
            type="email"
            placeholder="kontakt@example.com"
            value={form.email}
            onChange={(value) => setForm((f) => ({ ...f, email: value }))}
            isInvalid={Boolean(fieldErrors.email)}
            hint={fieldErrors.email}
            inputClassName={focusRingClassName}
          />
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Link
          href="/facilities"
          className={cx(
            focusRingClassName,
            "inline-flex min-h-11 items-center justify-center rounded-full px-4 text-center text-sm font-semibold text-secondary",
          )}
        >
          Anuluj
        </Link>
        <Button
          type="submit"
          isDisabled={pending}
          color="primary"
          size="lg"
          className={cx(primaryActionPillClassName, "sm:min-w-[12rem]")}
        >
          Zapisz placówkę
        </Button>
      </div>
    </form>
  );
}