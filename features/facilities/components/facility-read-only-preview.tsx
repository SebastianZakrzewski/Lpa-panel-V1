import { assessFacility } from "@/features/facilities/domain/facility-profile";
import { formatOwnerCompanyName } from "@/features/facilities/domain/format-company-name";
import {
  INCOMPLETE_CHIP_LABEL,
  STREET_FALLBACK,
} from "@/features/facilities/domain/facility-messages";
import type { FacilityFormState } from "@/features/facilities/domain/facility-form-state";

type FacilityReadOnlyPreviewProps = {
  form: FacilityFormState;
  companyName: string | null;
  kindLabel?: string;
  voivodeshipLabel?: string;
};

function displayValue(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "—";
}

export function FacilityReadOnlyPreview({
  form,
  companyName,
  kindLabel,
  voivodeshipLabel,
}: FacilityReadOnlyPreviewProps) {
  const assessed = assessFacility(form);
  const incomplete = assessed.ok && !assessed.isComplete;
  const streetLine = form.street.trim() ? form.street : STREET_FALLBACK;
  const companyLine = formatOwnerCompanyName(companyName);

  return (
    <div className="flex flex-col gap-4 text-primary">
      <div>
        <h2 className="text-lg font-semibold">{form.name}</h2>
        {incomplete && (
          <p className="mt-2">
            <span className="inline-block rounded-full bg-warning-50 px-2 py-0.5 text-xs font-medium text-warning-700">
              {INCOMPLETE_CHIP_LABEL}
            </span>
          </p>
        )}
        <p className="mt-2 text-sm text-secondary">{companyLine}</p>
      </div>
      <dl className="grid gap-3 text-sm">
        <PreviewField label="Nazwa" value={displayValue(form.name)} />
        <PreviewField label="Rodzaj" value={kindLabel ?? displayValue(form.kind)} />
        <PreviewField label="Miejscowość" value={displayValue(form.city)} />
        <PreviewField label="Kod pocztowy" value={displayValue(form.postalCode)} />
        <PreviewField label="Ulica i numer" value={streetLine} />
        <PreviewField
          label="Województwo"
          value={voivodeshipLabel ?? displayValue(form.voivodeshipCode)}
        />
        <PreviewField label="Powiat" value={displayValue(form.countyCode)} />
        <PreviewField label="Numer RSPO" value={displayValue(form.rspo)} />
        <PreviewField label="Strona internetowa" value={displayValue(form.website)} />
        <PreviewField label="Osoba kontaktu" value={displayValue(form.contactPerson)} />
        <PreviewField label="Stanowisko" value={displayValue(form.contactPosition)} />
        <PreviewField label="Telefon" value={displayValue(form.phone)} />
        <PreviewField label="E-mail" value={displayValue(form.email)} />
        <PreviewField label="Notatka" value={displayValue(form.note)} />
      </dl>
    </div>
  );
}

function PreviewField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-tertiary">{label}</dt>
      <dd className="mt-0.5">{value}</dd>
    </div>
  );
}