import { describe, expect, it, vi } from "vitest";

describe("signedUploadUrlAction", () => {
  it("requests signed upload with expiresIn 60 (E03-REQ-39)", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ url: "/object/upload/sign/x?token=abc" }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    const userClient = {
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: { id: "a0000001-0001-4001-8001-000000000001" } },
        })),
        getSession: vi.fn(async () => ({
          data: { session: { access_token: "token" } },
        })),
      },
      from: (table: string) => {
        if (table === "workshops") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({
                  data: {
                    id: "c0000001-0001-4001-8001-000000000001",
                    trainer_id: "a0000001-0001-4001-8001-000000000001",
                    report_month: "2026-03-01",
                  },
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === "monthly_reports") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { status: "open" },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        throw new Error(`unexpected table ${table}`);
      },
    };

    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    vi.resetModules();
    vi.doMock("@/lib/supabase/server", () => ({
      createServerSupabaseClient: vi.fn(async () => userClient),
    }));
    vi.doMock("@/features/account/repositories/user-roles-repository", () => ({
      fetchUserRoles: vi.fn(async () => ({ roles: [{ role: "trainer" }], error: null })),
    }));

    const { signedUploadUrlAction } = await import(
      "@/features/report/actions/signed-upload-url-action"
    );
    const result = await signedUploadUrlAction({
      workshopId: "c0000001-0001-4001-8001-000000000001",
    });
    expect(result.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/storage/v1/object/upload/sign/"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ expiresIn: 60 }),
      }),
    );

    vi.unstubAllGlobals();
  });
});