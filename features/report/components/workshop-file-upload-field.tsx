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
  onPick: (file: File) => void;
  onUpload: (file: File) => void;
};

export function WorkshopFileUploadField({
  uploading,
  disabled,
  attachedName,
  typeError,
  onPick,
  onUpload,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const autoUploadNextPick = useRef(false);

  const statusLabel = uploading
    ? "Wgrywanie"
    : attachedName
      ? "Wgrany"
      : typeError
        ? "Błąd typu lub rozmiaru"
        : "Brak pliku";

  function clearAndOpenPicker(target: React.RefObject<HTMLInputElement | null>) {
    const el = target.current;
    if (el?.value) {
      el.value = "";
    }
    el?.click();
  }

  function handleChooseClick() {
    const staged = inputRef.current?.files?.[0];
    if (staged && !attachedName && !uploading) {
      onUpload(staged);
      return;
    }
    autoUploadNextPick.current = true;
    clearAndOpenPicker(inputRef);
  }

  function handlePrimaryChange(files: FileList | null) {
    const file = files?.[0];
    if (!file) {
      return;
    }
    onPick(file);
    if (autoUploadNextPick.current) {
      autoUploadNextPick.current = false;
      onUpload(file);
    }
  }

  function handleReplaceChange(files: FileList | null) {
    const file = files?.[0];
    if (file) {
      onPick(file);
      onUpload(file);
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
        onChange={(e) => handlePrimaryChange(e.target.files)}
      />
      <div className="flex flex-wrap gap-2">
        {attachedName && !uploading ? (
          <>
            <Button type="button" color="link-gray" size="sm" isDisabled={disabled}>
              Podgląd
            </Button>
            <input
              ref={replaceInputRef}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              tabIndex={-1}
              disabled={disabled || uploading}
              onChange={(e) => handleReplaceChange(e.target.files)}
            />
            <Button
              type="button"
              color="secondary"
              size="sm"
              isDisabled={disabled}
              onClick={() => clearAndOpenPicker(replaceInputRef)}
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
            onClick={handleChooseClick}
          >
            {uploading ? "Wgrywanie…" : "Wybierz plik"}
          </Button>
        )}
      </div>
    </div>
  );
}