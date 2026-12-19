/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const pathnameRef = { current: "/months" };
const searchRef = { current: "" };
const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => pathnameRef.current,
  useSearchParams: () => new URLSearchParams(searchRef.current),
}));

import {
  CompanyLeaveProvider,
  useCompanyLeave,
} from "@/features/account/components/company-leave-context";
import {
  RouteNavigationProgressProvider,
  dispatchRouteNavigationCancel,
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

  it("does not start progress when defaultPrevented (panel nav intercept)", async () => {
    render(
      <RouteNavigationProgressProvider>
        <a
          href="/reports"
          onClick={(event) => {
            event.preventDefault();
          }}
        >
          Raporty
        </a>
      </RouteNavigationProgressProvider>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Raporty" }));
    });
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
  });

  it("ignores download and _blank links", async () => {
    render(
      <RouteNavigationProgressProvider>
        <a href="/reports" download>
          Pobierz
        </a>
        <a href="/reports" target="_blank" rel="noreferrer">
          Nowa karta
        </a>
      </RouteNavigationProgressProvider>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Pobierz" }));
      fireEvent.click(screen.getByRole("link", { name: "Nowa karta" }));
    });
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
  });

  it("clears progress on cancel dispatch", async () => {
    render(
      <RouteNavigationProgressProvider>
        <Probe />
      </RouteNavigationProgressProvider>,
    );
    await act(async () => {
      dispatchRouteNavigationStart("/reports");
    });
    expect(screen.getByRole("progressbar", { name: "Ładowanie strony" })).toBeTruthy();
    await act(async () => {
      dispatchRouteNavigationCancel();
    });
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
  });
});

function DirtyLeaveNavHarness() {
  const { setLeaveDirty, attemptNavigate } = useCompanyLeave();
  return (
    <>
      <button type="button" onClick={() => setLeaveDirty(true)}>
        Ustaw brudny
      </button>
      <a
        href="/reports"
        onClick={(event) => {
          event.preventDefault();
          attemptNavigate("/reports");
        }}
      >
        Raporty
      </a>
    </>
  );
}

describe("RouteNavigationProgressProvider with company leave", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("does not keep progress stuck after dirty nav and Zostań", async () => {
    const user = userEvent.setup();
    render(
      <CompanyLeaveProvider>
        <RouteNavigationProgressProvider>
          <DirtyLeaveNavHarness />
        </RouteNavigationProgressProvider>
      </CompanyLeaveProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Ustaw brudny" }));
    await user.click(screen.getByRole("link", { name: "Raporty" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();

    await act(async () => {
      dispatchRouteNavigationStart("/reports");
    });
    expect(screen.getByRole("progressbar", { name: "Ładowanie strony" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Zostań" }));
    expect(screen.queryByRole("progressbar", { name: "Ładowanie strony" })).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });
});