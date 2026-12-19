import { describe, expect, it } from "vitest";

import { config, proxyRunsForPathname } from "@/proxy";

describe("proxy matcher (email static assets)", () => {
  it("uses matcher that excludes /email/ paths", () => {
    expect(config.matcher).toContain("/((?!_next/static|_next/image|favicon.ico|icon.png|email/).*)");
  });

  it("does not run proxy for email hero JPEGs", () => {
    expect(proxyRunsForPathname("/email/m1-hero.jpg")).toBe(false);
    expect(proxyRunsForPathname("/email/m9-hero.jpg")).toBe(false);
  });

  it("still runs proxy for app routes", () => {
    expect(proxyRunsForPathname("/reports")).toBe(true);
    expect(proxyRunsForPathname("/login")).toBe(true);
  });
});