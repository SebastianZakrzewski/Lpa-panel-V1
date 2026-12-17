import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TRAINER_PANEL_NAV_ITEMS } from "@/features/account/trainer-panel-nav-items";

const RAIL_LABELS = [
  "Pulpit",
  "Raporty",
  "Moje warsztaty",
  "Placówki",
  "Rozliczenia",
] as const;

describe("story 14 shell and navigation", () => {
  it("REQ-14-01: trainer rail lists five destinations in order", () => {
    expect(TRAINER_PANEL_NAV_ITEMS.map((item) => item.label)).toEqual([...RAIL_LABELS]);
  });

  it("REQ-14-02: trainer rail omits Profil", () => {
    expect(TRAINER_PANEL_NAV_ITEMS.some((item) => item.label === "Profil")).toBe(false);
  });

  it("REQ-14-05: trainer layout does not mount the mobile bottom bar", () => {
    const layoutSource = readFileSync(
      join(process.cwd(), "app/(trainer)/layout.tsx"),
      "utf8",
    );
    expect(layoutSource).not.toContain("TrainerPanelBottomTabs");
  });

  it("REQ-14-06: search default results exclude Profil (nav items only)", () => {
    const searchSource = readFileSync(
      join(process.cwd(), "features/account/components/trainer-search-panel.tsx"),
      "utf8",
    );
    expect(searchSource).toContain("return TRAINER_PANEL_NAV_ITEMS");
    expect(TRAINER_PANEL_NAV_ITEMS.map((item) => item.href)).not.toContain("/company");
  });

  it("REQ-14-07: empty notifications body copy", () => {
    const source = readFileSync(
      join(process.cwd(), "features/account/components/trainer-notifications-menu.tsx"),
      "utf8",
    );
    expect(source).toContain("Brak nowych powiadomień.");
  });

  it("REQ-14-11: facility record sidebar labels", () => {
    const sidebar = readFileSync(
      join(process.cwd(), "features/account/components/trainer-panel-sidebar.tsx"),
      "utf8",
    );
    expect(sidebar).toContain("Wróć do placówek");
    expect(sidebar).toContain("Dane placówki");
    expect(sidebar).toContain("Kontakt");
  });

  it("REQ-14-09: login shell uses photographic plate asset", () => {
    const authShell = readFileSync(
      join(process.cwd(), "lib/ui/components/ui/auth-split-shell.tsx"),
      "utf8",
    );
    expect(authShell).toContain("login-panel-bez-logo.webp");
    expect(authShell).toContain("LoginLogoGlow");
  });

  it("REQ-14-03: account menu links Profil and Wyloguj", () => {
    const menu = readFileSync(
      join(process.cwd(), "features/account/components/trainer-account-menu.tsx"),
      "utf8",
    );
    expect(menu).toMatch(/href="\/company"/);
    expect(menu).toContain('action="/auth/sign-out"');
    expect(menu).toContain('method="post"');
    expect(menu).toContain("Profil");
    expect(menu).toContain("Wyloguj");
  });

  it("REQ-14-08: trainer rail uses 256px width (w-64)", () => {
    const railSource = readFileSync(
      join(process.cwd(), "features/account/components/panel-rail-aside.tsx"),
      "utf8",
    );
    expect(railSource).toMatch(/w-64/);
    const rootLayout = readFileSync(join(process.cwd(), "app/layout.tsx"), "utf8");
    expect(rootLayout).toContain("Inter");
  });
});