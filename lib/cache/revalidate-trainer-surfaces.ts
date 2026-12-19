import { revalidatePath } from "next/cache";

const TRAINER_SURFACE_PATHS = [
  "/reports",
  "/months",
  "/pulpit",
  "/facilities",
  "/settlements",
] as const;

/** Invalidate RSC caches for trainer hub surfaces after report/facility mutations. */
export function revalidateTrainerSurfaces(): void {
  for (const path of TRAINER_SURFACE_PATHS) {
    revalidatePath(path);
  }
}

export { TRAINER_SURFACE_PATHS };