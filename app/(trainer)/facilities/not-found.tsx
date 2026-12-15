import { NOT_FOUND_MESSAGE } from "@/features/facilities/domain/facility-messages";

export default function FacilitiesNotFound() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-display-xs font-semibold text-primary">Placówki</h1>
      <p role="status">{NOT_FOUND_MESSAGE}</p>
    </div>
  );
}