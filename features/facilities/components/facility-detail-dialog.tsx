"use client";

import {
  TRAINER_HUB_BUTTON_PRIMARY_CLASS,
  TRAINER_HUB_BUTTON_SECONDARY_CLASS,
  TRAINER_HUB_DIALOG_LABEL_CLASS,
  TRAINER_HUB_DIALOG_OVERLAY_CLASS,
  TRAINER_HUB_DIALOG_PANEL_CLASS,
  TRAINER_HUB_DIALOG_TITLE_CLASS,
  TRAINER_HUB_DIALOG_VALUE_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { EDIT_WORKSHOP_LABEL, SUBMIT_DIALOG_CANCEL_LABEL } from "@/features/report/domain/report-messages";
import { INCOMPLETE_CHIP_LABEL } from "@/features/facilities/domain/facility-messages";
import { Button } from "@/components/base/buttons/button";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";
import { cx } from "@/utils/cx";

export type FacilityDetailDialogModel = {
  id: string;
  name: string;
  city: string;
  voivodeshipLabel: string;
  incomplete: boolean;
};

const COMPLETE_LABEL = "Kompletna";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 border-b border-black/10 py-2.5 last:border-b-0">
      <dt className={TRAINER_HUB_DIALOG_LABEL_CLASS}>{label}</dt>
      <dd className={TRAINER_HUB_DIALOG_VALUE_CLASS}>{value}</dd>
    </div>
  );
}

export function FacilityDetailDialog({
  detail,
  onOpenChange,
}: {
  detail: FacilityDetailDialogModel | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <ModalOverlay
      isOpen={detail !== null}
      onOpenChange={(open) => {
        if (!open) {
          onOpenChange(false);
        }
      }}
      isDismissable
      className={TRAINER_HUB_DIALOG_OVERLAY_CLASS}
    >
      <Modal className={TRAINER_HUB_DIALOG_PANEL_CLASS}>
        <Dialog aria-labelledby="facility-detail-dialog-title" className="p-5">
          {detail ? (
            <>
              <h2 id="facility-detail-dialog-title" className={TRAINER_HUB_DIALOG_TITLE_CLASS}>
                {detail.name}
              </h2>
              <dl className="mt-3">
                <DetailRow label="Miejscowość" value={detail.city} />
                <DetailRow label="Województwo" value={detail.voivodeshipLabel} />
                <DetailRow
                  label="Status"
                  value={detail.incomplete ? INCOMPLETE_CHIP_LABEL : COMPLETE_LABEL}
                />
              </dl>
              <div className="mt-4 flex flex-col-reverse gap-2 border-t border-black/10 pt-4 sm:flex-row sm:flex-wrap sm:justify-end">
                <Button
                  color="secondary"
                  className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
                  onClick={() => {
                    onOpenChange(false);
                  }}
                >
                  {SUBMIT_DIALOG_CANCEL_LABEL}
                </Button>
                <Button
                  href={`/facilities/${detail.id}`}
                  className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_PRIMARY_CLASS)}
                >
                  {EDIT_WORKSHOP_LABEL}
                </Button>
              </div>
            </>
          ) : null}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}