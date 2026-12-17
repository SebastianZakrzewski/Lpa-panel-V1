"use client";

import { useState } from "react";

import {
  FACILITY_ARCHIVE_DIALOG_BODY,
  FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL,
  FACILITY_ARCHIVE_DIALOG_TITLE,
} from "@/features/facilities/domain/facility-messages";
import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_DIALOG_OVERLAY_CLASS,
  TRAINER_HUB_DIALOG_PANEL_CLASS,
  TRAINER_HUB_DIALOG_TITLE_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { SUBMIT_DIALOG_CANCEL_LABEL } from "@/features/report/domain/report-messages";
import { Button } from "@/components/base/buttons/button";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";
import { cx } from "@/utils/cx";

export type FacilityArchiveConfirmTarget = {
  id: string;
  name: string;
};

type Props = {
  target: FacilityArchiveConfirmTarget | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
};

export function FacilityArchiveConfirmDialog({ target, onOpenChange, onConfirm }: Props) {
  const [pending, setPending] = useState(false);
  const isOpen = target !== null;
  const titleId = "facility-archive-dialog-title";

  async function handleConfirm() {
    setPending(true);
    try {
      await onConfirm();
    } finally {
      setPending(false);
    }
  }

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!pending) {
          onOpenChange(open);
        }
      }}
      isDismissable={!pending}
      className={TRAINER_HUB_DIALOG_OVERLAY_CLASS}
    >
      <Modal className={TRAINER_HUB_DIALOG_PANEL_CLASS}>
        <Dialog aria-labelledby={titleId} className="p-5">
          {target ? (
            <>
              <h2 id={titleId} className={TRAINER_HUB_DIALOG_TITLE_CLASS}>
                {FACILITY_ARCHIVE_DIALOG_TITLE}
              </h2>
              <p className="mt-2 text-sm text-secondary">
                {FACILITY_ARCHIVE_DIALOG_BODY.replace("{name}", target.name)}
              </p>
              <div className="mt-4 flex flex-col-reverse gap-2 border-t border-black/10 pt-4 sm:flex-row sm:flex-wrap sm:justify-end">
                <Button
                  type="button"
                  color="secondary"
                  className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
                  isDisabled={pending}
                  onClick={() => {
                    onOpenChange(false);
                  }}
                >
                  {SUBMIT_DIALOG_CANCEL_LABEL}
                </Button>
                <Button
                  type="button"
                  color="primary"
                  className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_PRIMARY_CLASS)}
                  isDisabled={pending}
                  onClick={() => {
                    void handleConfirm();
                  }}
                >
                  {FACILITY_ARCHIVE_DIALOG_CONFIRM_LABEL}
                </Button>
              </div>
            </>
          ) : null}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}