import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath,
}));

describe("revalidateTrainerSurfaces", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("includes /settlements in trainer surfaces", async () => {
    const { TRAINER_SURFACE_PATHS } = await import("@/lib/cache/revalidate-trainer-surfaces");
    expect(TRAINER_SURFACE_PATHS).toContain("/settlements");
  });

  it("revalidates trainer hub routes", async () => {
    const { revalidateTrainerSurfaces, TRAINER_SURFACE_PATHS } = await import(
      "@/lib/cache/revalidate-trainer-surfaces"
    );
    revalidateTrainerSurfaces();
    for (const path of TRAINER_SURFACE_PATHS) {
      expect(revalidatePath).toHaveBeenCalledWith(path);
    }
    expect(revalidatePath).toHaveBeenCalledTimes(TRAINER_SURFACE_PATHS.length);
  });
});