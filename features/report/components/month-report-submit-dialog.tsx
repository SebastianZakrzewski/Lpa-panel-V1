"use client";

import { useState } from "react";

import { submitMonthlyReportAction } from "@/features/report/actions/submit-monthly-report-action";
import {
  REPORT_SAVE_FAILED,
  SUBMIT_DIALOG_CANCEL_LABEL,
  SUBMIT_DIALOG_PRIMARY_LABEL,
  SUBMIT_DIALOG_TITLE,
  TRUTH_CHECKBOX_HELP,
  TRUTH_CHECKBOX_LABEL,
  WORKSHOPS_REPORT_CHIP,
  ZERO_REPORT_CHIP,
} from "@/features/report/domain/report-messages";
import { formatPolishMonthTitle } from "@/lib/mail/polish-month-copy";
import { Button } from "@/components/base/buttons/button";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { Checkbox } from "@/lib/ui/components/base/checkbox/checkbox";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  reportId: string;
  reportVersion: number;
  month: string;
  reportKind: "workshops" | "zero";
  onSubmitted: () => void;
};

export function MonthReportSubmitDialog({
  isOpen,
  onOpenChange,
  reportId,
  reportVersion,
  month,
  reportKind,
  onSubmitted,
}: Props) {
  const [declared, setDeclared] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const kindLabel = reportKind === "zero" ? ZERO_REPORT_CHIP : WORKSHOPS_REPORT_CHIP;
  const lead = `${formatPolishMonthTitle(month)} — raport ${reportKind === "zero" ? "zerowy" : "z warsztatami"}.`;

  async function handleSubmit() {
    if (!declared) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await submitMonthlyReportAction({
      reportId,
      version: reportVersion,
      declared: true,
    });
    setPending(false);
    if (!result.ok) {
      setError(result.formError ?? REPORT_SAVE_FAILED);
      return;
    }
    setDeclared(false);
    onOpenChange(false);
    onSubmitted();
  }

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!pending) {
          onOpenChange(open);
          if (!open) {
            setDeclared(false);
            setError(null);
          }
        }
      }}
      isDismissable={!pending}
    >
      <Modal className="max-w-md">
        <Dialog
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-report-dialog-title"
          className="p-6"
        >
          <h2 id="submit-report-dialog-title" className="text-lg font-semibold text-primary">
            {SUBMIT_DIALOG_TITLE}
          </h2>
          <p className="mt-2 text-sm text-secondary">{lead}</p>
          <p className="mt-1 text-xs text-tertiary">{kindLabel}</p>

          <Checkbox
            className="mt-4"
            label={TRUTH_CHECKBOX_LABEL}
            isSelected={declared}
            onChange={setDeclared}
            isDisabled={pending}
          />
          {!declared && (
            <p className="mt-2 text-sm text-secondary" id="truth-checkbox-help">
              {TRUTH_CHECKBOX_HELP}
            </p>
          )}

          {error && (
            <p className="mt-3 text-sm text-error-primary" role="alert">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              color="secondary"
              className={TRAINER_HUB_BUTTON_SECONDARY_CLASS}
              isDisabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {SUBMIT_DIALOG_CANCEL_LABEL}
            </Button>
            <Button
              type="button"
              className={TRAINER_HUB_BUTTON_PRIMARY_CLASS}
              isDisabled={!declared || pending}
              onClick={() => void handleSubmit()}
            >
              {SUBMIT_DIALOG_PRIMARY_LABEL}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}