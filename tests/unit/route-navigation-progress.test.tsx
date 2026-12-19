/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const pathnameRef = { current: "/months" };
const searchRef = { current: "" };

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameRef.current,
  useSearchParams: () => new URLSearchParams(searchRef.current),
}));

import {
  RouteNavigationProgressProvider,
  dispatchRouteNavigationStart,
} from "@/lib/navigation/route-navigation-progress";

function Probe() {
  return <div data-probe>ok</div>;
}

describe("RouteNavigationProgressProvider", () => {
  afterEach(() => {
    cleanup();
    pathnameRef.current = "/months";
    searchRef.current = "";
    vi.useRealTimers();
  });

  it("shows progressbar after internal link click and clears on route key change", async () => {
    const { rerender } = render(
      <RouteNavigationProgressProvider>
        <a href="/reports">Raporty</a>
        <Probe />
      </RouteNavigationProgressProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Raporty" }));
    });
    expect(screen.getByRole("progressbar", { name: "Ładowanie strony" })).toBeTruthy();

    pathnameRef.current = "/reports";
    rerender(
      <RouteNavigationProgressProvider>
        <a href="/reports">Raporty</a>
        <Probe />
      </RouteNavigationProgressProvider>,
    );

    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
  });

  it("does not show progress for same-url navigation", async () => {
    render(
      <RouteNavigationProgressProvider>
        <a href="/months">Miesiące</a>
      </RouteNavigationProgressProvider>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Miesiące" }));
    });
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
  });

  it("clears after navigation stall timeout", async () => {
    vi.useFakeTimers();
    render(
      <RouteNavigationProgressProvider>
        <a href="/reports">Raporty</a>
      </RouteNavigationProgressProvider>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Raporty" }));
    });
    expect(screen.getByRole("progressbar", { name: "Ładowanie strony" })).toBeTruthy();
    await act(async () => {
      vi.advanceTimersByTime(30_001);
    });
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
  });

  it("starts progress on programmatic navigation dispatch", async () => {
    render(
      <RouteNavigationProgressProvider>
        <Probe />
      </RouteNavigationProgressProvider>,
    );
    await act(async () => {
      dispatchRouteNavigationStart("/reports");
    });
    expect(screen.getByRole("progressbar", { name: "Ładowanie strony" })).toBeTruthy();
  });
});