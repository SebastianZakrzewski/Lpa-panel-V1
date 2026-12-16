"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useCompanyLeave } from "@/features/account/components/company-leave-context";
import { saveFacilityAction } from "@/features/facilities/actions/save-facility-action";
import { FACILITY_KIND_LABELS, FACILITY_KINDS } from "@/features/facilities/domain/facility-kind";
import {
  assessFacility,
  formatFacilityGapList,
  type FacilityGapLabel,
} from "@/features/facilities/domain/facility-profile";
import {
  firstFacilityFieldErrorMessage,
  facilityShapeAriaInvalid,
} from "@/features/facilities/domain/facility-field-errors";
import {
  FACILITY_OFFLINE_MESSAGE,
  FACILITY_SAVE_FAILED,
  FACILITY_SAVED_MESSAGE,
  INCOMPLETE_CHIP_LABEL,
} from "@/features/facilities/domain/facility-messages";
import { PanelBreadcrumb } from "@/features/account/components/panel-breadcrumb";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NativeSelect } from "@/components/base/select/select-native";
import type { FacilityFormState } from "@/features/facilities/domain/facility-form-state";
import { TextArea } from "@/components/base/textarea/textarea";

export type { FacilityFormState };

type FacilityFormProps = {
  initial: FacilityFormState;
  title?: string;
};

export function FacilityForm({ initial, title }: FacilityFormProps) {
  const router = useRouter();
  const {
    setLeaveDirty,
    clearPendingLeave,
    beginConfirmedNavigation,
    resetLeaveSuppress,
    releaseBackGuard,
    attemptNavigate,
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

  const isDirty =
    form.name !== saved.name ||
    form.kind !== saved.kind ||
    form.city !== saved.city ||
    form.postalCode !== saved.postalCode ||
    form.street !== saved.street ||
    form.contactPerson !== saved.contactPerson ||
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

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <PanelBreadcrumb
        items={[
          { label: "Placówki", href: "/facilities" },
          { label: heading },
        ]}
      />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-display-xs font-semibold text-primary">{heading}</h1>
        {showIncomplete && (
          <span className="rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
            {INCOMPLETE_CHIP_LABEL}
          </span>
        )}
      </div>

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
        <p role="status" className="text-sm text-warning-700">
          {gapMessage}
        </p>
      )}

      <Input
        ref={nameRef}
        label="Nazwa"
        name="name"
        value={form.name}
        onChange={(value) => setForm((f) => ({ ...f, name: value }))}
        isInvalid={facilityShapeAriaInvalid("name") && Boolean(fieldErrors.name)}
        hint={fieldErrors.name}
      />
      <NativeSelect
        label="Rodzaj"
        name="kind"
        value={form.kind}
        onChange={(event) => setForm((f) => ({ ...f, kind: event.target.value }))}
        hint={fieldErrors.kind}
        options={[
          { label: "Wybierz…", value: "" },
          ...FACILITY_KINDS.map((code) => ({
            label: FACILITY_KIND_LABELS[code],
            value: code,
          })),
        ]}
      />
      <Input
        label="Miejscowość"
        name="city"
        value={form.city}
        onChange={(value) => setForm((f) => ({ ...f, city: value }))}
      />
      <Input
        ref={postalRef}
        label="Kod pocztowy"
        name="postalCode"
        value={form.postalCode}
        onChange={(value) => setForm((f) => ({ ...f, postalCode: value }))}
        isInvalid={Boolean(fieldErrors.postalCode)}
        hint={fieldErrors.postalCode}
      />
      <Input
        label="Ulica i numer (nieobowiązkowe)"
        name="street"
        value={form.street}
        onChange={(value) => setForm((f) => ({ ...f, street: value }))}
      />
      <Input
        label="Osoba kontaktu (nieobowiązkowe)"
        name="contactPerson"
        value={form.contactPerson}
        onChange={(value) => setForm((f) => ({ ...f, contactPerson: value }))}
        ref={contactPersonRef}
        isInvalid={
          facilityShapeAriaInvalid("contactPerson") &&
          Boolean(fieldErrors.contactPerson)
        }
        hint={fieldErrors.contactPerson}
      />
      <Input
        label="Telefon (nieobowiązkowe)"
        name="phone"
        value={form.phone}
        onChange={(value) => setForm((f) => ({ ...f, phone: value }))}
        ref={phoneRef}
        isInvalid={facilityShapeAriaInvalid("phone") && Boolean(fieldErrors.phone)}
        hint={fieldErrors.phone}
      />
      <Input
        ref={emailRef}
        label="E-mail (nieobowiązkowe)"
        name="email"
        value={form.email}
        onChange={(value) => setForm((f) => ({ ...f, email: value }))}
        isInvalid={Boolean(fieldErrors.email)}
        hint={fieldErrors.email}
      />
      <TextArea
        label="Notatka (nieobowiązkowe)"
        name="note"
        value={form.note}
        onChange={(value) => setForm((f) => ({ ...f, note: value }))}
        textAreaRef={noteRef}
        isInvalid={facilityShapeAriaInvalid("note") && Boolean(fieldErrors.note)}
        hint={fieldErrors.note}
      />
      <Button type="submit" isDisabled={pending}>
        Zapisz placówkę
      </Button>
    </form>
  );
}