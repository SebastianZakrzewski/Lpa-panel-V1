import { describe, expect, it } from "vitest";

import { lpaDesignColors } from "@/lib/ui/design-tokens";

/** WCAG 2.1 relative luminance (sRGB). */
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

describe("E07-REQ-01 design token contrast", () => {
  it("meets AA for primary body text on white", () => {
    expect(contrastRatio(lpaDesignColors.neutral900, lpaDesignColors.white)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  it("meets AA for secondary text on white", () => {
    expect(contrastRatio(lpaDesignColors.neutral700, lpaDesignColors.white)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  it("meets AA for tertiary and placeholder text on white", () => {
    expect(contrastRatio(lpaDesignColors.neutral600, lpaDesignColors.white)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  it("meets AA for navy label text on brand action fill", () => {
    expect(contrastRatio(lpaDesignColors.neutral900, lpaDesignColors.brand500)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
  });

  it("meets AA for status and link pairs", () => {
    expect(contrastRatio(lpaDesignColors.error700, lpaDesignColors.error50)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    expect(contrastRatio(lpaDesignColors.warning700, lpaDesignColors.warning50)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    expect(contrastRatio(lpaDesignColors.success700, lpaDesignColors.success50)).toBeGreaterThanOrEqual(
      AA_NORMAL,
    );
    expect(contrastRatio(lpaDesignColors.link, lpaDesignColors.white)).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it("meets AA for report stage chips outside brand yellow", () => {
    expect(
      contrastRatio(lpaDesignColors.reportDraftText, lpaDesignColors.reportDraftBg),
    ).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it("does not treat brand yellow as body text on white", () => {
    expect(contrastRatio(lpaDesignColors.brand500, lpaDesignColors.white)).toBeLessThan(AA_NORMAL);
  });
});