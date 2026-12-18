import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cache/revalidate-trainer-surfaces", () => ({
  revalidateTrainerSurfaces: vi.fn(),
}));

describe("saveWorkshopDraftAction payloads (R7 / E03-REQ-64)", () => {
  it("does not write foundation_hours or own_compensation on update", async () => {
    const updates: Record<string, unknown>[] = [];
    const userClient = {
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: { id: "a0000001-0001-4001-8001-000000000001" } },
        })),
      },
      from: (table: string) => {
        if (table === "user_roles") {
          return {
            select: () => ({
              eq: () => ({
                data: [{ role: "trainer" }],
                error: null,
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
                    data: {
                      id: "b0000001-0001-4001-8001-000000000001",
                      status: "open",
                      version: 1,
                    },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "workshop_documents") {
          return {
            select: () => ({
              eq: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
              }),
            }),
          };
        }
        if (table === "workshops") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: {
                      id: "c0000001-0001-4001-8001-000000000001",
                      report_month: "2026-03-01",
                      version: 1,
                      trainer_id: "a0000001-0001-4001-8001-000000000001",
                    },
                    error: null,
                  }),
                }),
              }),
            }),
            update: (patch: Record<string, unknown>) => {
              updates.push(patch);
              return {
                eq: () => ({
                  eq: () => ({
                    select: () => ({
                      maybeSingle: async () => ({
                        data: {
                          id: "c0000001-0001-4001-8001-000000000001",
                          version: 2,
                        },
                        error: null,
                      }),
                    }),
                  }),
                }),
              };
            },
          };
        }
        throw new Error(`unexpected table ${table}`);
      },
      storage: { from: () => ({ remove: vi.fn() }) },
    };

    vi.resetModules();
    vi.doMock("@/lib/supabase/server", () => ({
      createServerSupabaseClient: vi.fn(async () => userClient),
    }));
    vi.doMock("@/features/account/repositories/user-roles-repository", () => ({
      fetchUserRoles: vi.fn(async () => ({ roles: [{ role: "trainer" }], error: null })),
    }));

    const { saveWorkshopDraftAction } = await import(
      "@/features/report/actions/save-workshop-draft-action"
    );

    const result = await saveWorkshopDraftAction({
      reportMonth: "2026-03-01",
      reportId: "b0000001-0001-4001-8001-000000000001",
      reportVersion: 1,
      workshopId: "c0000001-0001-4001-8001-000000000001",
      version: 1,
      facilityId: "f0000001-0001-4001-8001-000000000001",
      model: "kf",
      children: 1,
      teachingPeriods: 2,
      deliveryDate: "2026-03-10",
      deliveryEndDate: "2026-03-10",
      fundingSourceCode: "",
      fundingDescription: "",
      foundationOrderNumber: "",
      groupCount: null,
      classes: "",
      ageFrom: null,
      ageTo: null,
      coTrainerText: "",
      courseText: "",
    });

    expect(result.ok).toBe(true);
    expect(updates.length).toBe(1);
    expect(updates[0]).not.toHaveProperty("foundation_hours");
    expect(updates[0]).not.toHaveProperty("own_compensation");
  });

  it("rejects tampered reportMonth on update before write (E08-13)", async () => {
    const updates: Record<string, unknown>[] = [];
    const userClient = {
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: { id: "a0000001-0001-4001-8001-000000000001" } },
        })),
      },
      from: (table: string) => {
        if (table === "user_roles") {
          return {
            select: () => ({
              eq: () => ({
                data: [{ role: "trainer" }],
                error: null,
              }),
            }),
          };
        }
        if (table === "workshops") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: {
                      id: "c0000001-0001-4001-8001-000000000001",
                      report_month: "2026-03-01",
                      version: 1,
                      trainer_id: "a0000001-0001-4001-8001-000000000001",
                    },
                    error: null,
                  }),
                }),
              }),
            }),
            update: (patch: Record<string, unknown>) => {
              updates.push(patch);
              return {
                eq: () => ({
                  eq: () => ({
                    select: () => ({
                      maybeSingle: async () => ({
                        data: null,
                        error: null,
                      }),
                    }),
                  }),
                }),
              };
            },
          };
        }
        throw new Error(`unexpected table ${table}`);
      },
      storage: { from: () => ({ remove: vi.fn() }) },
    };

    vi.resetModules();
    vi.doMock("@/lib/supabase/server", () => ({
      createServerSupabaseClient: vi.fn(async () => userClient),
    }));
    vi.doMock("@/features/account/repositories/user-roles-repository", () => ({
      fetchUserRoles: vi.fn(async () => ({ roles: [{ role: "trainer" }], error: null })),
    }));

    const { saveWorkshopDraftAction } = await import(
      "@/features/report/actions/save-workshop-draft-action"
    );

    const result = await saveWorkshopDraftAction({
      reportMonth: "2026-04-01",
      reportId: "b0000001-0001-4001-8001-000000000001",
      reportVersion: 1,
      workshopId: "c0000001-0001-4001-8001-000000000001",
      version: 1,
      facilityId: "f0000001-0001-4001-8001-000000000001",
      model: "kf",
      children: 1,
      teachingPeriods: 2,
      deliveryDate: "2026-04-10",
      deliveryEndDate: "2026-04-10",
      fundingSourceCode: "",
      fundingDescription: "",
      foundationOrderNumber: "",
      groupCount: null,
      classes: "",
      ageFrom: null,
      ageTo: null,
      coTrainerText: "",
      courseText: "",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors?.deliveryDate).toMatch(/miesiącu raportu/);
    }
    expect(updates).toHaveLength(0);
  });
});