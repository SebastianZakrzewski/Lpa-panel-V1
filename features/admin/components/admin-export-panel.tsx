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
  /** Month ISO for export rows; null when the URL has no `month` query (controls stay disabled). */
  exportMonth: string | null;
};

export function AdminExportPanel({ exportMonth }: Props) {
  return (
    <div className={cx(TRAINER_HUB_MAIN_CLASS, "flex flex-col", TRAINER_HUB_SECTION_GAP_CLASS)}>
      <header className="space-y-1">
        <h1 className={TRAINER_HUB_PAGE_TITLE_CLASS}>{ADMIN_EXPORT_SECTION_TITLE}</h1>
        <p className={TRAINER_HUB_BODY_TEXT_CLASS}>{ADMIN_EXPORT_SECTION_BODY}</p>
      </header>
      <div className={TRAINER_HUB_LIST_FRAME_CLASS}>
        <AdminExportButtons selectedMonth={exportMonth} layout="list" />
      </div>
    </div>
  );
}