/**
 * @vitest-environment jsdom
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("react", async (importOriginal) => {
  const react = await importOriginal<typeof import("react")>();
  return {
    ...react,
    useTransition: () => {
      const [isPending, setIsPending] = react.useState(false);
      const startTransition = (fn: () => void) => {
        setIsPending(true);
        fn();
      };
      return [isPending, startTransition] as const;
    },
  };
});

import { RaportyHub } from "@/features/report/components/raporty-hub";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";
import { loadMojeWarsztatyHub } from "@/features/report/server/load-moje-warsztaty-hub";

const push = vi.fn();
const prefetch = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn(), prefetch }),
  usePathname: () => "/reports",
}));

const classifyFromReports = vi.fn(
  async (_trainerId: string, _reportRows: unknown) => [
    { month: "2026-03-01", timing: "on_time" as const },
    { month: "2026-04-01", timing: "on_time" as const },
  ],
);

vi.mock("@/features/report/server/classify-trainer-months", () => ({
  classifyTrainerMonthsFromReportRows: (trainerId: string, reportRows: unknown) =>
    classifyFromReports(trainerId, reportRows),
  classifyTrainerMonths: vi.fn(),
}));

const monthlyReportsSelect = vi.fn();
const fromMock = vi.fn((table: string) => {
  if (table === "monthly_reports") {
    return monthlyReportsSelect();
  }
  if (table === "facilities") {
    return {
      select: () => ({
        eq: () => ({
          is: () => ({
            order: async () => ({ data: [], error: null }),
          }),
        }),
      }),
    };
  }
  return {
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({ data: null, error: null }),
      }),
    }),
  };
});

vi.mock("@/lib/supabase/request-client", () => ({
  getRequestServerSupabaseClient: async () => ({ from: fromMock }),
}));

vi.mock("@/features/report/repositories/workshops-repository", () => ({
  listWorkshopsForTrainer: async () => ({ data: [], error: null }),
}));

function hubData(overrides: Partial<MojeWarsztatyHubData> = {}): MojeWarsztatyHubData {
  return {
    tab: "month",
    year: 2026,
    yearOptions: [2026],
    selectedMonthIso: "2026-03-01",
    facilityFilter: null,
    facilities: [],
    monthTiles: [
      {
        monthIso: "2026-03-01",
        monthShortLabel: "Marzec",
        stage: "open",
        reportKind: null,
        workshopCount: 1,
        childrenSum: 2,
        isFuture: false,
        inObligation: true,
        openForAdd: true,
      },
      {
        monthIso: "2026-04-01",
        monthShortLabel: "Kwiecień",
        stage: "missing",
        reportKind: null,
        workshopCount: 0,
        childrenSum: 0,
        isFuture: false,
        inObligation: true,
        openForAdd: true,
      },
    ],
    selectedPanel: {
      monthIso: "2026-03-01",
      stage: "open",
      reportKind: null,
      workshopCount: 1,
      childrenSum: 2,
      openForAdd: true,
      workshops: [
        {
          id: "w1",
          label: "Warsztat 1",
          facilityName: "Placówka",
          terminLabel: "2026-03-10",
          modelLabel: "KF",
          editorMonthYm: "2026-03",
          detail: {
            id: "w1",
            terminLabel: "2026-03-10",
            facilityName: "Placówka",
            modelLabel: "KF",
            participantsLabel: "2",
            confirmationLabel: "Nie dotyczy (zlecenie KF)",
            statusLabel: "Otwarty",
            statusStage: "open",
            reportMonthYm: "2026-03",
            openReportLabel: "Otwórz raport",
            modelKey: "kf",
          },
        },
      ],
    },
    listRows: [],
    calendarMonthYm: "2026-03",
    calendarSources: [],
    calendarHighlightCount: 0,
    selectedWorkshop: null,
    openMonthsForPicker: ["2026-03-01", "2026-04-01"],
    reportRows: [],
    now: new Date("2026-03-15T12:00:00Z"),
    ...overrides,
  };
}

describe("audit B3-1 perf, nav, and tiles", () => {
  afterEach(() => {
    cleanup();
    push.mockClear();
    prefetch.mockClear();
    monthlyReportsSelect.mockClear();
    classifyFromReports.mockClear();
  });

  it("optimistic month tile sets aria-pressed before navigation resolves", () => {
    const data = hubData();
    render(<RaportyHub data={data} />);

    const aprilTile = screen.getByRole("button", { name: /Kwiecień/i });
    expect(aprilTile.getAttribute("aria-pressed")).toBe("false");

    void act(() => {
      fireEvent.click(aprilTile);
    });
    expect(aprilTile.getAttribute("aria-pressed")).toBe("true");
    expect(push).toHaveBeenCalledWith("/reports?year=2026&tile=2026-04", { scroll: false });
  });

  it("month detail panel exposes aria-busy while transition is pending", () => {
    const data = hubData();
    render(<RaportyHub data={data} />);
    const panel = document.querySelector(
      'section[aria-labelledby="month-panel-title"]',
    ) as HTMLElement;
    expect(panel.getAttribute("aria-busy")).toBe("false");

    void act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Kwiecień/i }));
    });
    expect(panel.getAttribute("aria-busy")).toBe("true");
  });

  it("loads monthly_reports once per hub request", async () => {
    const eqTrainer = vi.fn(async () => ({
      data: [{ month: "2026-03-01", status: "draft", kind: null, submitted_at: null }],
      error: null,
    }));
    monthlyReportsSelect.mockReturnValue({
      select: () => ({
        eq: eqTrainer,
      }),
    });

    await loadMojeWarsztatyHub(
      "trainer-1",
      { year: "2026", month: "2026-03-01" },
      "reports",
    );

    expect(monthlyReportsSelect).toHaveBeenCalledTimes(1);
    expect(eqTrainer).toHaveBeenCalledWith("trainer_id", "trainer-1");
    expect(classifyFromReports).toHaveBeenCalledTimes(1);
  });

  it("serves long-term cache headers for static /images assets", () => {
    const config = readFileSync(join(process.cwd(), "next.config.mjs"), "utf8");
    expect(config).toContain("./lib/security/http-headers.mjs");
    const helper = readFileSync(
      join(process.cwd(), "lib/security/http-headers.mjs"),
      "utf8",
    );
    expect(helper).toContain('source: "/images/:path*"');
    expect(helper).toContain("max-age=31536000");
  });

  it("avoids hidden mobile hero Image plus desktop duplicate paths on Pulpit promo", () => {
    const promo = readFileSync(
      join(process.cwd(), "features/report/components/trainer-hub-promo-banner.tsx"),
      "utf8",
    );
    expect(promo).toContain("TrainerHubResponsiveHeroImage");
    expect(promo).not.toMatch(/md:hidden[\s\S]*<Image/);
    expect(promo).not.toContain("pulpit-mobile.webp");

    const responsive = readFileSync(
      join(process.cwd(), "features/report/components/trainer-hub-responsive-hero-image.tsx"),
      "utf8",
    );
    expect(responsive).toContain("<picture");
    expect(responsive).toMatch(/unoptimized:\s*true/);
    expect(responsive).not.toMatch(/hidden md:block/);
  });

  it("memoizes session and prefetch hooks on panel navigation links", () => {
    const sessionRoles = readFileSync(
      join(process.cwd(), "features/account/server/load-session-roles.ts"),
      "utf8",
    );
    expect(sessionRoles).toMatch(/cache\(async function requireSessionUser/);

    const panelNav = readFileSync(
      join(process.cwd(), "features/account/components/panel-nav-link.tsx"),
      "utf8",
    );
    expect(panelNav).toContain("router.prefetch");
    expect(panelNav).toContain("requestIdleCallback");
  });
});