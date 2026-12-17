import { AdminExportButtons } from "@/features/admin/components/admin-export-buttons";
import {
  ADMIN_EXPORT_SECTION_BODY,
  ADMIN_EXPORT_SECTION_TITLE,
} from "@/features/admin/domain/admin-messages";
import {
  TRAINER_HUB_BODY_TEXT_CLASS,
  TRAINER_HUB_LIST_FRAME_CLASS,
  TRAINER_HUB_MAIN_CLASS,
  TRAINER_HUB_PAGE_TITLE_CLASS,
  TRAINER_HUB_SECTION_GAP_CLASS,
} from "@/features/report/components/trainer-hub-page-layout";
import { cx } from "@/utils/cx";

type Props = {
  selectedMonth: string;
  monthInUrl: boolean;
};

export function AdminExportPanel({ selectedMonth, monthInUrl }: Props) {
  return (
    <div className={cx(TRAINER_HUB_MAIN_CLASS, "flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <header className="space-y-1">
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>{ADMIN_EXPORT_SECTION_TITLE}</h1>
        <p className={TRAINER_HUB_BODY_TEXT_CLASS}>{ADMIN_EXPORT_SECTION_BODY}</p>
      </header>
      <div className={TRAINER_HUB_LIST_FRAME_CLASS}>
        <AdminExportButtons
          selectedMonth={monthInUrl ? selectedMonth : null}
          layout="list"
        />
      </div>
    </div>
  );
}