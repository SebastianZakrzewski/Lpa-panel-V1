"use client";

import {
  MOJE_WARSZTATY_CALENDAR_DAY_PICK_TITLE,
  SUBMIT_DIALOG_CANCEL_LABEL,
} from "@/features/report/domain/report-messages";
import type { TrainerWorkshopListRowView } from "@/features/report/domain/moje-warsztaty-workshop-list";
import { Button } from "@/components/base/buttons/button";
import { Dialog, Modal, ModalOverlay } from "@/lib/ui/components/application/modals/modal";
import { focusRingClassName } from "@/lib/ui/focus-ring";
import { cx } from "@/utils/cx";

type Props = {
  dateLabel: string | null;
  workshopIds: readonly string[];
  listRows: readonly TrainerWorkshopListRowView[];
  onOpenChange: (open: boolean) => void;
  onSelectWorkshop: (workshopId: string) => void;
};

export function CalendarDayWorkshopsDialog({
  dateLabel,
  workshopIds,
  listRows,
  onOpenChange,
  onSelectWorkshop,
}: Props) {
  const isOpen = dateLabel !== null && workshopIds.length > 0;
  const rows = listRows.filter((row) => workshopIds.includes(row.id));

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
      <Modal className="max-w-md">
        <Dialog className="p-6">
          <h2 className="text-lg font-semibold text-primary">
            {MOJE_WARSZTATY_CALENDAR_DAY_PICK_TITLE}
          </h2>
          {dateLabel && <p className="mt-1 text-sm text-secondary">{dateLabel}</p>}
          <ul className="mt-4 divide-y divide-secondary">
            {rows.map((row) => (
              <li key={row.id} className="py-3">
                <button
                  type="button"
                  className={cx(
                    focusRingClassName,
                    "w-full rounded-lg border border-secondary px-3 py-2 text-left text-sm",
                  )}
                  onClick={() => {
                    onSelectWorkshop(row.id);
                    onOpenChange(false);
                  }}
                >
                  <span className="font-semibold text-primary">{row.facilityName}</span>
                  <span className="mt-0.5 block text-secondary">
                    {row.terminLabel} · {row.modelLabel}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <Button
              color="secondary"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {SUBMIT_DIALOG_CANCEL_LABEL}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}