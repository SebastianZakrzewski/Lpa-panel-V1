"use client";

import { FileTrigger } from "@/components/base/file-upload-trigger/file-upload-trigger";
import { Button } from "@/components/base/buttons/button";
import { FILE_TYPE_MESSAGE } from "@/features/report/domain/report-messages";

const ACCEPT = "application/pdf,image/jpeg,image/png";

type Props = {
  uploading: boolean;
  disabled: boolean;
  attachedName: string | null;
  typeError: boolean;
  onPick: (file: File) => void;
};

export function WorkshopFileUploadField({
  uploading,
  disabled,
  attachedName,
  typeError,
  onPick,
}: Props) {
  const statusLabel = uploading
    ? "Wgrywanie"
    : attachedName
      ? "Wgrany"
      : typeError
        ? "Błąd typu lub rozmiaru"
        : "Brak pliku";

  return (
    <div className="space-y-2 rounded-xl border border-secondary p-4">
      <p className="text-sm font-medium text-primary" id="workshop-file-status">
        {statusLabel}
      </p>
      {attachedName && !uploading && (
        <p className="text-sm text-secondary">{attachedName}</p>
      )}
      {typeError && (
        <p className="text-sm text-error-primary" role="alert">
          {FILE_TYPE_MESSAGE}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {attachedName && !uploading ? (
          <>
            <Button type="button" color="link-gray" size="sm" isDisabled={disabled}>
              Podgląd
            </Button>
            <FileTrigger
              acceptedFileTypes={ACCEPT.split(",")}
              onSelect={(files) => {
                const file = files?.[0];
                if (file) {
                  onPick(file);
                }
              }}
            >
              <Button type="button" color="secondary" size="sm" isDisabled={disabled}>
                Zamień
              </Button>
            </FileTrigger>
          </>
        ) : (
          <FileTrigger
            acceptedFileTypes={ACCEPT.split(",")}
            onSelect={(files) => {
              const file = files?.[0];
              if (file) {
                onPick(file);
              }
            }}
          >
            <Button type="button" color="secondary" size="sm" isDisabled={disabled || uploading}>
              {uploading ? "Wgrywanie…" : "Wybierz plik"}
            </Button>
          </FileTrigger>
        )}
      </div>
    </div>
  );
}