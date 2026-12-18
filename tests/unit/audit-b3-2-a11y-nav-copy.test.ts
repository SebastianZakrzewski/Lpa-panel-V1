import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { isTrainerPanelNavItemActive } from "@/features/account/trainer-panel-nav-active";
import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";
import { formatPulpitFieldGapLead } from "@/features/report/domain/pulpit";
import { AUTH_GATE_NAV_LINK_CLASS } from "@/components/ui/auth-gate-nav-link";
import { TRAINER_HUB_TEXT_LINK_CLASS } from "@/features/report/components/trainer-hub-page-layout";
import { lpaDesignColors } from "@/lib/ui/design-tokens";

function channelLinear(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return 0.2126 * channelLinear(r) + 0.7152 * channelLinear(g) + 0.0722 * channelLinear(b);
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lFg = relativeLuminance(foregroundHex);
  const lBg = relativeLuminance(backgroundHex);
  const lighter = Math.max(lFg, lBg);
  const darker = Math.min(lFg, lBg);
  return (lighter + 0.05) / (darker + 0.05);
}

const AA_NORMAL = 4.5;

function navItem(href: string) {
  const item = TRAINER_PANEL_NAV_ITEMS.find((entry) => entry.href === href);
  if (!item) {
    throw new Error(`Missing nav item ${href}`);
  }
  return item;
}

describe("B3-2 — a11y, nav, and copy", () => {
  it("marks Moje warsztaty active on reports editor when returnTo=months (new workshop)", () => {
    const params = new URLSearchParams("month=2026-12&newWorkshop=1&returnTo=months");
    const input = { pathname: "/reports", searchParams: params };
    expect(isTrainerPanelNavItemActive(navItem("/months"), input)).toBe(true);
    expect(isTrainerPanelNavItemActive(navItem("/reports"), input)).toBe(false);
  });

  it("marks Moje warsztaty active on reports editor when returnTo=months (edit workshop)", () => {
    const params = new URLSearchParams("month=2026-12&editWorkshop=abc&returnTo=months");
    const input = { pathname: "/reports", searchParams: params };
    expect(isTrainerPanelNavItemActive(navItem("/months"), input)).toBe(true);
    expect(isTrainerPanelNavItemActive(navItem("/reports"), input)).toBe(false);
  });

  it("keeps Raporty active on direct month editor without returnTo=months", () => {
    const params = new URLSearchParams("month=2026-12");
    const input = { pathname: "/reports", searchParams: params };
    expect(isTrainerPanelNavItemActive(navItem("/reports"), input)).toBe(true);
    expect(isTrainerPanelNavItemActive(navItem("/months"), input)).toBe(false);
  });

  it("uses Polish not-found copy without English template strings", () => {
    const src = readFileSync(join(process.cwd(), "app/not-found.tsx"), "utf8");
    expect(src).toContain("Nie znaleźliśmy tej strony");
    expect(src).toContain("Wróć");
    expect(src).toContain("Przejdź do pulpitu");
    expect(src).not.toMatch(/We can/i);
    expect(src).not.toMatch(/404 error/i);
    expect(src).not.toMatch(/Go back/i);
    expect(src).not.toMatch(/Take me home/i);
  });

  it("formats Pulpit field-gap lead with a single trailing period", () => {
    const lead = formatPulpitFieldGapLead(["pliku potwierdzenia"]);
    expect(lead).toBe("Brakuje 1 pola: pliku potwierdzenia.");
    expect(lead).not.toMatch(/\.\./);
  });

  it("uses valid KPI dl markup (one wrapper div per pair)", () => {
    const src = readFileSync(
      join(process.cwd(), "features/report/components/pulpit-panel.tsx"),
      "utf8",
    );
    expect(src).not.toMatch(/<dl className="grid/);
    expect(src).toMatch(/<dl className="m-0 px-4 py-3\.5">/);
    expect(src).not.toMatch(/sr-only[\s\S]*row\.primaryText/);
  });

  it("uses WCAG AA contrast tokens for auth and hub text links and quaternary text", () => {
    expect(AUTH_GATE_NAV_LINK_CLASS).not.toContain("#F8B322");
    expect(TRAINER_HUB_TEXT_LINK_CLASS).not.toContain("#F8B322");
    expect(contrastRatio(lpaDesignColors.authGateLinkA11y, lpaDesignColors.white)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    expect(contrastRatio(lpaDesignColors.authGateLinkA11y, lpaDesignColors.neutral50)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    expect(contrastRatio(lpaDesignColors.textQuaternaryA11y, lpaDesignColors.white)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    expect(contrastRatio(lpaDesignColors.textQuaternaryA11y, lpaDesignColors.neutral50)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    const theme = readFileSync(join(process.cwd(), "lib/ui/styles/theme.css"), "utf8");
    expect(theme).toContain("--color-text-quaternary: rgb(89 98 112);");
  });
});