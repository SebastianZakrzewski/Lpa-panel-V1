import { describe, expect, it } from "vitest";

import { TRAINER_HUB_BUTTON_PRIMARY_CLASS } from "@/features/report/components/trainer-hub-page-layout";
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
const navy = lpaDesignColors.neutral900;

describe("TRAINER_HUB_BUTTON_PRIMARY_CLASS (BUG-015 / REM-17)", () => {
  it("does not pair navy hover background with navy text utilities", () => {
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).toContain("!text-primary");
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).not.toMatch(/hover:!bg-brand-solid_hover/);
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).not.toMatch(/active:!bg-brand-solid_hover/);
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).not.toMatch(/focus-visible:!bg-brand-solid_hover/);
  });

  it("uses darker brand yellow on hover, active, and focus-visible", () => {
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).toMatch(/hover:!bg-brand-600/);
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).toMatch(/active:!bg-brand-600/);
    expect(TRAINER_HUB_BUTTON_PRIMARY_CLASS).toMatch(/focus-visible:!bg-brand-600/);
  });

  it("keeps navy text at ≥4.5:1 on default and interactive fills", () => {
    expect(contrastRatio(navy, lpaDesignColors.brand500)).toBeGreaterThanOrEqual(AA_NORMAL);
    expect(contrastRatio(navy, lpaDesignColors.brand600)).toBeGreaterThanOrEqual(AA_NORMAL);
    expect(contrastRatio(navy, lpaDesignColors.neutral900)).toBeLessThan(AA_NORMAL);
  });
});