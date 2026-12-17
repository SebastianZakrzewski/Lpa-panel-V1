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
import {
  buildMonthEditorHref,
  type MonthEditorReturnTo,
} from "@/features/report/domain/moje-warsztaty-routing";
import {
  EDIT_WORKSHOP_LABEL,
  MOJE_WARSZTATY_DETAIL_CONFIRMATION,
  MOJE_WARSZTATY_DETAIL_FACILITY,
  MOJE_WARSZTATY_DETAIL_PARTICIPANTS,
  MOJE_WARSZTATY_DETAIL_STATUS,
  MOJE_WARSZTATY_DETAIL_TERMIN,
  MOJE_WARSZTATY_DETAIL_TITLE,
  MODEL_LABEL,
  SUBMIT_DIALOG_CANCEL_LABEL,
} from "@/features/report/domain/report-messages";
import type { WorkshopDetailView } from "@/features/report/domain/moje-warsztaty-workshop-detail";
import { Button } from "@/components/base/buttons/button";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";
import { cx } from "@/utils/cx";

type Props = {
  detail: WorkshopDetailView | null;
  onOpenChange: (open: boolean) => void;
  /** When set, Edytuj stays on this page instead of opening the month route. */
  onEdit?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
  /** After save, return to Moje warsztaty instead of staying on the month page. */
  editReturnTo?: MonthEditorReturnTo;
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 border-b border-black/10 py-2.5 last:border-b-0">
      <dt className={TRAINER_HUB_DIALOG_LABEL_CLASS}>{label}</dt>
      <dd className={TRAINER_HUB_DIALOG_VALUE_CLASS}>{value}</dd>
    </div>
  );
}

export function WorkshopDetailDialog({
  detail,
  onOpenChange,
  onEdit,
  onDelete,
  deleteLabel = "Usuń warsztat",
  editReturnTo,
}: Props) {
  const isOpen = detail !== null;

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onOpenChange(false);
        }
      }}
      isDismissable
      className={TRAINER_HUB_DIALOG_OVERLAY_CLASS}
    >
      <Modal className={TRAINER_HUB_DIALOG_PANEL_CLASS}>
        <Dialog aria-labelledby="workshop-detail-dialog-title" className="p-5">
          {detail ? (
            <>
              <h2 id="workshop-detail-dialog-title" className={TRAINER_HUB_DIALOG_TITLE_CLASS}>
                {MOJE_WARSZTATY_DETAIL_TITLE}
              </h2>
              <dl className="mt-3">
                <DetailRow label={MOJE_WARSZTATY_DETAIL_TERMIN} value={detail.terminLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_FACILITY} value={detail.facilityName} />
                <DetailRow label={MODEL_LABEL} value={detail.modelLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_PARTICIPANTS} value={detail.participantsLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_CONFIRMATION} value={detail.confirmationLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_STATUS} value={detail.statusLabel} />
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
                {onDelete ? (
                  <Button
                    type="button"
                    color="secondary"
                    className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
                    onClick={onDelete}
                  >
                    {deleteLabel}
                  </Button>
                ) : null}
                {onEdit ? (
                  <Button
                    type="button"
                    color="secondary"
                    className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
                    onClick={onEdit}
                  >
                    {EDIT_WORKSHOP_LABEL}
                  </Button>
                ) : (
                  <Button
                    href={buildMonthEditorHref(detail.reportMonthYm, {
                      editWorkshop: detail.id,
                      returnTo: editReturnTo,
                    })}
                    color="secondary"
                    className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_SECONDARY_CLASS)}
                  >
                    {EDIT_WORKSHOP_LABEL}
                  </Button>
                )}
                <Button
                  href={buildMonthEditorHref(detail.reportMonthYm)}
                  className={cx("w-full sm:w-auto", TRAINER_HUB_BUTTON_PRIMARY_CLASS)}
                >
                  {detail.openReportLabel}
                </Button>
              </div>
            </>
          ) : null}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}