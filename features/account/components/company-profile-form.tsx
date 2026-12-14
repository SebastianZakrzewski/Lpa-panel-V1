"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react"; // pendingNav uses ref

import { saveCompanyProfileAction } from "@/features/account/actions/save-company-profile-action";
import type { TrainerCompanyRow } from "@/features/account/repositories/trainer-profile-repository";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";

type CompanyProfileFormProps = {
  initial: TrainerCompanyRow;
};

export function CompanyProfileForm({ initial }: CompanyProfileFormProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [companyName, setCompanyName] = useState(initial.companyName ?? "");
  const [companyTaxId, setCompanyTaxId] = useState(initial.companyTaxId ?? "");
  const [companyAddress, setCompanyAddress] = useState(initial.companyAddress ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const pendingNav = useRef<string | null>(null);

  const isDirty =
    companyName !== (saved.companyName ?? "") ||
    companyTaxId !== (saved.companyTaxId ?? "") ||
    companyAddress !== (saved.companyAddress ?? "");

  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (isDirty) {
        event.preventDefault();
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  function tryNavigate(href: string) {
    if (!isDirty) {
      router.push(href);
      return;
    }
    pendingNav.current = href;
    setLeaveOpen(true);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setFieldErrors({});
    setFormError(null);
    setSuccess(null);

    const result = await saveCompanyProfileAction({
      companyName,
      companyTaxId,
      companyAddress,
    });
    setPending(false);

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
    });
    router.push(result.redirectTo);
  }

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
        <Button type="submit" isDisabled={pending}>
          Zapisz
        </Button>
        <p>
          <button
            type="button"
            className="text-sm underline"
            onClick={() => tryNavigate("/months")}
          >
            Miesiące
          </button>
        </p>
      </form>

      {leaveOpen && (
        <div
          role="dialog"
          aria-modal
          aria-labelledby="leave-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-primary p-6 shadow-lg">
            <h2 id="leave-title" className="text-lg font-semibold">
              Masz niezapisane zmiany.
            </h2>
            <div className="mt-4 flex gap-3">
              <Button type="button" color="secondary" onClick={() => setLeaveOpen(false)}>
                Zostań
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setLeaveOpen(false);
                  if (pendingNav.current) {
                    router.push(pendingNav.current);
                  }
                }}
              >
                Wyjdź
              </Button>
            </div>
          </div>
        </div>
      )}

      <p className="mt-6 text-sm text-secondary">
        <Link href="/months" onClick={(e) => { e.preventDefault(); tryNavigate("/months"); }}>
          Miesiące (link)
        </Link>
      </p>
    </>
  );
}