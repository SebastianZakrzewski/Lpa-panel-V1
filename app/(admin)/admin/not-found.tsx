import { NOT_FOUND_MESSAGE } from "@/features/report/domain/report-messages";

export default function AdminNotFound() {
  return (
    <div className="px-4 py-8">
      <p role="status">{NOT_FOUND_MESSAGE}</p>
    </div>
  );
}