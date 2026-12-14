import { describe, expect, it } from "vitest";

import {
  assertSafeProjectRef,
  parseDeniedRefs,
} from "@/lib/guard/project-ref-guard";
import { resolveProjectRef } from "@/lib/guard/resolve-project-ref";
import {
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from "@/lib/guard/resolve-supabase-url";

describe("integration / AD-18 guard with process env", () => {
  it("refuses when env points at a remote Supabase host", () => {
    const result = assertSafeProjectRef({
      projectRef: "ci-local-ref",
      supabaseUrl: "https://remote.example.com",
      deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
    });
    expect(result.ok).toBe(false);
  });

  it("allows CI-local env variables when URL is localhost", () => {
    const url = resolveSupabaseUrl() ?? "http://127.0.0.1:54321";
    const ref = resolveProjectRef() ?? "local-dev-ref";
    const result = assertSafeProjectRef({
      projectRef: ref,
      supabaseUrl: url,
      deniedRefs: parseDeniedRefs(process.env.LPA_DENIED_PROJECT_REFS),
    });
    expect(result.ok).toBe(true);
  });

  it("reaches the lpa API profile on local Supabase", async () => {
    const url = resolveSupabaseUrl();
    const anon = resolveSupabaseAnonKey();
    expect(url).toBeTruthy();
    expect(anon).toBeTruthy();

    const res = await fetch(`${url}/rest/v1/`, {
      headers: {
        apikey: anon!,
        Authorization: `Bearer ${anon}`,
        Accept: "application/json",
        "Accept-Profile": "lpa",
      },
    });

    expect(res.status).toBeLessThan(500);
  });
});