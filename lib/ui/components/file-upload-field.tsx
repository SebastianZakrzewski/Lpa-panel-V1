"use client";

import { useId, useRef, useState } from "react";

import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type FileUploadFieldProps = {
  id?: string;
  name?: string;
  accept: string;
  ariaLabel: string;
  isDisabled?: boolean;
  isUploading?: boolean;
  selectedFileName?: string | null;
  onFileSelect: (file: File) => void;
  onClear?: () => void;
  variant: "dropzone" | "button";
  chooseLabel: string;
  changeLabel?: string;
  /** When true, show {@link changeLabel} even before a new file is picked (e.g. existing avatar). */
  preferChangeLabel?: boolean;
  dropzoneHint?: string;
  className?: string;
  "data-testid"?: string;
};

export function FileUploadField({
  id: idProp,
  name,
  accept,
  ariaLabel,
  isDisabled,
  isUploading,
  selectedFileName,
  onFileSelect,
  onClear,
  variant,
  chooseLabel,
  changeLabel,
  preferChangeLabel,
  dropzoneHint,
  className,
  "data-testid": dataTestId = "file-upload-field",
}: FileUploadFieldProps) {
  const generatedId = useId();
  const inputId = idProp ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const disabled = Boolean(isDisabled || isUploading);
  const hasSelection = Boolean(selectedFileName);

  function openPicker() {
    if (disabled) {
      return;
    }
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.click();
    }
  }

  function pickFile(file: File | undefined) {
    if (!file || disabled) {
      return;
    }
    onFileSelect(file);
  }

  function onInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    pickFile(event.target.files?.[0]);
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    if (disabled || variant !== "dropzone") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingOver(false);
    pickFile(event.dataTransfer.files?.[0]);
  }

  const input = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      name={name}
      accept={accept}
      className="sr-only"
      aria-label={ariaLabel}
      disabled={disabled}
      onChange={onInputChange}
    />
  );

  if (variant === "button") {
    const ctaLabel =
      changeLabel && (hasSelection || preferChangeLabel) ? changeLabel : chooseLabel;
    return (
      <div className={cx("flex flex-col gap-2", className)} data-testid={dataTestId}>
        {input}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={cx(
              focusRingClassName,
              "cursor-pointer rounded-lg border border-black/10 bg-[#f7f7f7] px-3 py-1.5 text-[13px] font-medium text-primary",
              disabled && "cursor-not-allowed opacity-50",
            )}
            disabled={disabled}
            onClick={openPicker}
          >
            {ctaLabel}
          </button>
          {selectedFileName ? (
            <span className="text-[13px] text-tertiary">{selectedFileName}</span>
          ) : null}
          {selectedFileName && onClear && !isUploading ? (
            <button
              type="button"
              className={cx(
                focusRingClassName,
                "cursor-pointer text-[13px] font-medium text-secondary underline-offset-2 hover:underline",
              )}
              onClick={onClear}
            >
              Usuń
            </button>
          ) : null}
        </div>
        {isUploading ? (
          <p className="text-[13px] text-secondary" role="status">
            Wgrywanie…
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cx("flex flex-col gap-3", className)} data-testid={dataTestId}>
      {input}
      <div
        onDragEnter={(event) => {
          if (disabled) {
            return;
          }
          event.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDraggingOver(false);
        }}
        onDragOver={(event) => {
          if (disabled) {
            return;
          }
          event.preventDefault();
        }}
        onDrop={onDrop}
        className={cx(
          "rounded-xl border border-dashed border-black/15 bg-[#f7f7f7] p-4 transition-colors",
          isDraggingOver && "border-brand-solid bg-brand-primary/5",
          disabled && "opacity-60",
        )}
      >
        <label
          htmlFor={inputId}
          className={cx(
            focusRingClassName,
            "flex cursor-pointer flex-col gap-2 rounded-lg outline-none",
            disabled && "cursor-not-allowed",
          )}
        >
          <span className="text-[13px] font-medium text-primary">{chooseLabel}</span>
          {dropzoneHint ? (
            <span className="text-[13px] text-tertiary">{dropzoneHint}</span>
          ) : null}
        </label>
        {isUploading ? (
          <p className="text-sm text-secondary" role="status">
            Wgrywanie…
          </p>
        ) : null}
        {selectedFileName && !isUploading ? (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span className="text-sm text-primary">{selectedFileName}</span>
            <button
              type="button"
              className={cx(
                focusRingClassName,
                "cursor-pointer text-sm font-medium text-secondary underline-offset-2 hover:underline",
              )}
              disabled={disabled}
              onClick={openPicker}
            >
              Zmień
            </button>
            {onClear ? (
              <button
                type="button"
                className={cx(
                  focusRingClassName,
                  "cursor-pointer text-sm font-medium text-secondary underline-offset-2 hover:underline",
                )}
                disabled={disabled}
                onClick={onClear}
              >
                Usuń
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}