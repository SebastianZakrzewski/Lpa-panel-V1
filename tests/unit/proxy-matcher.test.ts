import { describe, expect, it } from "vitest";

import { config, PROXY_MATCHER, proxyRunsForPathname } from "@/proxy";

describe("proxy matcher (email static assets)", () => {
  it("uses matcher that excludes /email/ paths", () => {
    expect(config.matcher?.[0]).toBe(PROXY_MATCHER);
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