"use client";

import { useRef } from "react";

import { Button } from "@/components/base/buttons/button";
import { FILE_TYPE_MESSAGE } from "@/features/report/domain/report-messages";

const ACCEPT = "application/pdf,image/jpeg,image/png";

type Props = {
  uploading: boolean;
  disabled: boolean;
  attachedName: string | null;
  typeError: boolean;
  onFileChange: (file: File) => void;
};

export function WorkshopFileUploadField({
  uploading,
  disabled,
  attachedName,
  typeError,
  onFileChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const statusLabel = uploading
    ? "Wgrywanie"
    : attachedName
      ? "Wgrany"
      : typeError
        ? "Błąd typu lub rozmiaru"
        : "Brak pliku";

  function openPicker() {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    if (input.value) {
      input.value = "";
    }
    input.click();
  }

  function handleInputChange(files: FileList | null) {
    const file = files?.[0];
    if (file) {
      onFileChange(file);
    }
  }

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
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        aria-labelledby="workshop-file-status"
        disabled={disabled || uploading}
        onChange={(e) => handleInputChange(e.target.files)}
      />
      <div className="flex flex-wrap gap-2">
        {attachedName && !uploading ? (
          <>
            <Button type="button" color="link-gray" size="sm" isDisabled={disabled}>
              Podgląd
            </Button>
            <Button
              type="button"
              color="secondary"
              size="sm"
              isDisabled={disabled}
              onClick={openPicker}
            >
              Zamień
            </Button>
          </>
        ) : (
          <Button
            type="button"
            color="secondary"
            size="sm"
            isDisabled={disabled || uploading}
            onClick={openPicker}
          >
            {uploading ? "Wgrywanie…" : "Wybierz plik"}
          </Button>
        )}
      </div>
    </div>
  );
}