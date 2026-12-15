import { describe, expect, it } from "vitest";

import {
  exportOverlapKey,
  resetExportOverlapGuardForTests,
  withExportOverlapGuard,
} from "@/features/admin/server/admin-export-overlap-guard";

describe("admin export overlap guard (delta 3)", () => {
  it("releases lock after success and failure", async () => {
    resetExportOverlapGuardForTests();
    const key = exportOverlapKey("actor-1", "workshops");

    const ok = await withExportOverlapGuard(key, async () => "done");
    expect(ok).toEqual({ ok: true, value: "done" });

    await expect(
      withExportOverlapGuard(key, async () => {
        throw new Error("abort");
      }),
    ).rejects.toThrow("abort");

    const again = await withExportOverlapGuard(key, async () => "second");
    expect(again).toEqual({ ok: true, value: "second" });
  });

  it("rejects overlapping concurrent request", async () => {
    resetExportOverlapGuardForTests();
    const key = exportOverlapKey("actor-2", "summary");
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    const first = withExportOverlapGuard(key, async () => {
      await gate;
      return true;
    });
    const second = await withExportOverlapGuard(key, async () => false);
    expect(second).toEqual({ ok: false, reason: "overlap" });
    release();
    await first;
  });
});