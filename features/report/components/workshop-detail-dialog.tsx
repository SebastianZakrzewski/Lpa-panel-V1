"use client";

import Link from "next/link";

import { WorkshopListStatusChip } from "@/features/report/components/moje-warsztaty-chips";
import {
  buildMonthEditorHref,
  buildRaportyHubHref,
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
import { focusRingClassName, primaryActionPillClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  detail: WorkshopDetailView | null;
  onOpenChange: (open: boolean) => void;
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-b border-secondary py-3 text-sm last:border-b-0">
      <dt className="font-semibold text-secondary">{label}</dt>
      <dd className="text-md text-primary">{value}</dd>
    </div>
  );
}

export function WorkshopDetailDialog({ detail, onOpenChange }: Props) {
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
    >
      <Modal className="max-w-lg">
        <Dialog className="p-6">
          {detail ? (
            <>
              <h2 className="text-display-xs font-semibold text-primary">{MOJE_WARSZTATY_DETAIL_TITLE}</h2>
              <dl className="mt-4">
                <DetailRow label={MOJE_WARSZTATY_DETAIL_TERMIN} value={detail.terminLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_FACILITY} value={detail.facilityName} />
                <DetailRow label={MODEL_LABEL} value={detail.modelLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_PARTICIPANTS} value={detail.participantsLabel} />
                <DetailRow label={MOJE_WARSZTATY_DETAIL_CONFIRMATION} value={detail.confirmationLabel} />
                <div className="grid gap-1 py-3 text-sm">
                  <dt className="font-semibold text-secondary">{MOJE_WARSZTATY_DETAIL_STATUS}</dt>
                  <dd>
                    <WorkshopListStatusChip
                      label={detail.statusLabel}
                      submitted={detail.statusStage === "submitted"}
                    />
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
                <Button
                  color="secondary"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    onOpenChange(false);
                  }}
                >
                  {SUBMIT_DIALOG_CANCEL_LABEL}
                </Button>
                <Link
                  href={buildMonthEditorHref(detail.reportMonthYm)}
                  className={cx(
                    focusRingClassName,
                    "inline-flex min-h-11 w-full items-center justify-center rounded-full border border-primary px-4 text-center font-semibold text-primary no-underline sm:w-auto",
                  )}
                >
                  {EDIT_WORKSHOP_LABEL}
                </Link>
                <Link
                  href={buildRaportyHubHref({
                    year: Number.parseInt(detail.reportMonthYm.slice(0, 4), 10),
                    monthTile: `${detail.reportMonthYm}-01`,
                  })}
                  className={cx(
                    primaryActionPillClassName,
                    focusRingClassName,
                    "inline-flex min-h-11 w-full items-center justify-center px-4 text-center no-underline sm:w-auto",
                  )}
                >
                  {detail.openReportLabel}
                </Link>
              </div>
            </>
          ) : null}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}