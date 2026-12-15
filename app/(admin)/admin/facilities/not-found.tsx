import { NOT_FOUND_MESSAGE } from "@/features/facilities/domain/facility-messages";

export default function AdminFacilitiesNotFound() {
  return (
    <div className="flex flex-col gap-2 px-4 py-8">
      <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
      <p role="status">{NOT_FOUND_MESSAGE}</p>
    </div>
  );
}