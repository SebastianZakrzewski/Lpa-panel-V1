import { describe, expect, it } from "vitest";

import {
  assertSafeProjectRef,
  isLocalSupabaseUrl,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";

describe("project-ref guard", () => {
  it("treats localhost and 127.0.0.1 as local", () => {
    expect(isLocalSupabaseUrl("http://127.0.0.1:54321")).toBe(true);
    expect(isLocalSupabaseUrl("http://localhost:54321")).toBe(true);
    expect(isLocalSupabaseUrl("https://example.supabase.co")).toBe(false);
  });

  it("parses denied refs from env", () => {
    expect(parseDeniedRefs(" aaa,bbb ;ccc ")).toEqual(["aaa", "bbb", "ccc"]);
    expect(parseDeniedRefs("")).toEqual([]);
  });

  it("rejects denylisted project ref", () => {
    const result = assertSafeProjectRef({
      projectRef: "blocked-ref",
      supabaseUrl: "http://127.0.0.1:54321",
      deniedRefs: ["blocked-ref"],
    });
    expect(result.ok).toBe(false);
  });

  it("rejects non-local supabase URL", () => {
    const result = assertSafeProjectRef({
      projectRef: "local-ref",
      supabaseUrl: "https://example.supabase.co",
      deniedRefs: [],
    });
    expect(result.ok).toBe(false);
  });

  it("accepts local ephemeral configuration", () => {
    const result = assertSafeProjectRef({
      projectRef: "local-ref",
      supabaseUrl: "http://127.0.0.1:54321",
      deniedRefs: ["remote-only"],
    });
    expect(result).toEqual({ ok: true });
  });
});