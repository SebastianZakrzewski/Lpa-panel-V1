import { describe, expect, it } from "vitest";

import {
  isModifiedNavigationClick,
  isSameDocumentNavigation,
  shouldStartRouteNavigationProgress,
} from "@/lib/navigation/route-navigation-progress-helpers";

describe("route navigation progress helpers", () => {
  const pathname = "/months";
  const searchParams = new URLSearchParams("month=2026-01-01");

  it("skips modified and non-left clicks", () => {
    expect(
      isModifiedNavigationClick({
        metaKey: true,
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        button: 0,
        defaultPrevented: false,
      }),
    ).toBe(true);
    expect(
      isModifiedNavigationClick({
        metaKey: false,
        ctrlKey: false,
        shiftKey: false,
        altKey: false,
        button: 1,
        defaultPrevented: false,
      }),
    ).toBe(true);
  });

  it("treats hash and same-path navigation as non-progress", () => {
    expect(isSameDocumentNavigation("#section", pathname, searchParams)).toBe(true);
    expect(isSameDocumentNavigation("/months?month=2026-01-01", pathname, searchParams)).toBe(
      true,
    );
    expect(isSameDocumentNavigation("/reports", pathname, searchParams)).toBe(false);
  });

  it("starts progress only for internal route changes", () => {
    expect(
      shouldStartRouteNavigationProgress({
        href: "/reports",
        pathname,
        searchParams,
      }),
    ).toBe(true);
    expect(
      shouldStartRouteNavigationProgress({
        href: "/months?month=2026-01-01",
        pathname,
        searchParams,
        click: {
          metaKey: false,
          ctrlKey: false,
          shiftKey: false,
          altKey: false,
          button: 0,
          defaultPrevented: false,
        },
      }),
    ).toBe(false);
    expect(
      shouldStartRouteNavigationProgress({
        href: "https://example.com",
        pathname,
        searchParams,
      }),
    ).toBe(false);
  });
});