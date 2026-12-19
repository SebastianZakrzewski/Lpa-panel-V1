/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from "vitest";

import {
  isInternalPanelHref,
  isModifiedNavigationClick,
  isProgressNavigationAnchor,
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

  it("rejects protocol-relative hrefs as internal panel routes", () => {
    expect(isInternalPanelHref("//cdn.example.com/asset")).toBe(false);
    expect(isInternalPanelHref("/reports")).toBe(true);
  });

  it("skips download and non-_self target anchors", () => {
    const download = document.createElement("a");
    download.href = "/reports";
    download.setAttribute("download", "");
    expect(isProgressNavigationAnchor(download)).toBe(false);

    const blank = document.createElement("a");
    blank.href = "/reports";
    blank.target = "_blank";
    expect(isProgressNavigationAnchor(blank)).toBe(false);

    const selfTarget = document.createElement("a");
    selfTarget.href = "/reports";
    selfTarget.target = "_self";
    expect(isProgressNavigationAnchor(selfTarget)).toBe(true);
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
    expect(
      shouldStartRouteNavigationProgress({
        href: "//example.com/path",
        pathname,
        searchParams,
      }),
    ).toBe(false);
  });
});