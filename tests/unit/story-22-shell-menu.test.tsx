/**
 * @vitest-environment jsdom
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrainerAccountMenu } from "@/features/account/components/trainer-account-menu";
import { AddWorkshopHeaderButton } from "@/features/report/components/add-workshop-header-button";
import { MojeWarsztatyHub } from "@/features/report/components/moje-warsztaty-hub";
import { MOJE_WARSZTATY_TAB_CALENDAR } from "@/features/report/domain/report-messages";
import type { MojeWarsztatyHubData } from "@/features/report/server/load-moje-warsztaty-hub";

const onNavigate = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/pulpit",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const account = {
  displayName: "Jan Kowalski",
  email: "jan.kowalski@example.com",
  initials: "JK",
  avatarUrl: null,
};

const minimalHubData: MojeWarsztatyHubData = {
  tab: "list",
  year: 2025,
  yearOptions: [2025],
  selectedMonthIso: null,
  facilityFilter: null,
  facilities: [],
  monthTiles: [],
  selectedPanel: null,
  listRows: [],
  calendarMonthYm: "2025-01",
  calendarSources: [],
  calendarHighlightCount: 0,
  selectedWorkshop: null,
  openMonthsForPicker: ["2025-03-01"],
  reportRows: [],
  now: new Date("2025-01-15T12:00:00Z"),
};

describe("story 22 shell menu, flags, and WebP", () => {
  afterEach(() => {
    cleanup();
    onNavigate.mockClear();
  });

  it("REQ-22-04: calendar section stays hidden while SHOW_MOJE_WARSZTATY_CALENDAR is false", () => {
    const hubSource = readFileSync(
      join(process.cwd(), "features/report/components/moje-warsztaty-hub.tsx"),
      "utf8",
    );
    expect(hubSource).toContain("const SHOW_MOJE_WARSZTATY_CALENDAR = false");

    render(<MojeWarsztatyHub data={minimalHubData} />);
    expect(screen.queryByRole("heading", { name: MOJE_WARSZTATY_TAB_CALENDAR })).toBeNull();
  });

  it("REQ-22-05: header add pill stays unmounted while SHOW_ADD_WORKSHOP_HEADER_BUTTON is false", () => {
    const buttonSource = readFileSync(
      join(process.cwd(), "features/report/components/add-workshop-header-button.tsx"),
      "utf8",
    );
    expect(buttonSource).toContain("const SHOW_ADD_WORKSHOP_HEADER_BUTTON = false");

    const { container } = render(
      <AddWorkshopHeaderButton openMonths={["2025-03-01"]} returnTo="months" />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("REQ-22-06/07: dual-role phone menu shows identity and role switch rows", () => {
    render(
      <TrainerAccountMenu
        account={account}
        roles={["trainer", "admin"]}
        placement="rail"
        onNavigate={onNavigate}
      />,
    );
    expect(screen.getByText("jan.kowalski@example.com")).toBeTruthy();
    screen.getByRole("link", { name: "Profil" });
    screen.getByRole("link", { name: "Mój raport" });
    screen.getByRole("link", { name: "Administracja" });
    screen.getByRole("button", { name: "Wyloguj" });
  });

  it("REQ-22-06: trainer-only phone menu omits role switch rows", () => {
    render(
      <TrainerAccountMenu
        account={account}
        roles={["trainer"]}
        placement="rail"
        onNavigate={onNavigate}
      />,
    );
    expect(screen.getByText("jan.kowalski@example.com")).toBeTruthy();
    screen.getByRole("link", { name: "Profil" });
    expect(screen.queryByRole("link", { name: "Mój raport" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Administracja" })).toBeNull();
    screen.getByRole("button", { name: "Wyloguj" });
  });

  it("REQ-22-09: hub heroes use responsive picture art; login keeps WebP", () => {
    const promo = readFileSync(
      join(process.cwd(), "features/report/components/trainer-hub-promo-banner.tsx"),
      "utf8",
    );
    expect(promo).toContain("TrainerHubResponsiveHeroImage");

    const authShell = readFileSync(
      join(process.cwd(), "lib/ui/components/ui/auth-split-shell.tsx"),
      "utf8",
    );
    expect(authShell).toContain("login-panel-bez-logo.webp");
    expect(authShell).toMatch(/unoptimized/);

    const pulpit = readFileSync(
      join(process.cwd(), "features/report/components/pulpit-panel.tsx"),
      "utf8",
    );
    expect(pulpit).toContain("TrainerHubResponsiveHeroImage");
    expect(pulpit).not.toMatch(/unoptimized/);
  });
});