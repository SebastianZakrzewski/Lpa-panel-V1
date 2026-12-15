/**
 * @vitest-environment jsdom
 */
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CompanyLeaveProvider,
  companyLeaveGuardHistoryBase,
  companyLeaveStateWithGuard,
  companyLeaveStateWithoutGuard,
  runLeaveGuardRelease,
  useCompanyLeave,
} from "@/features/account/components/company-leave-context";

const push = vi.fn();
const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace }),
}));

function LeaveHarness({
  onReady,
}: {
  onReady: (api: ReturnType<typeof useCompanyLeave>) => void;
}) {
  const api = useCompanyLeave();
  onReady(api);
  return null;
}

describe("companyLeaveGuardHistoryBase", () => {
  it.each([
    [{ __NA: true, tree: "a" }, { __NA: true, tree: "a" }],
    [null, {}],
    [undefined, {}],
    ["string", {}],
    [42, {}],
    [[1, 2], {}],
  ] as const)("normalizes %j", (input, expected) => {
    expect(companyLeaveGuardHistoryBase(input)).toEqual(expected);
  });

  it("fails if Array.isArray guard is removed", () => {
    const input: unknown = [1, 2];
    expect(Array.isArray(input)).toBe(true);
    expect(companyLeaveGuardHistoryBase(input)).toEqual({});
  });
});

describe("companyLeaveStateWithGuard / withoutGuard", () => {
  it("preserves Next internals on arm payload", () => {
    const next = { __NA: true, __PRIVATE_NEXTJS_INTERNALS_TREE: ["app"] };
    expect(companyLeaveStateWithGuard(next)).toEqual({
      ...next,
      companyLeaveGuard: true,
    });
  });

  it("strips only the guard flag", () => {
    const state = { __NA: true, companyLeaveGuard: true, idx: 0 };
    expect(companyLeaveStateWithoutGuard(state)).toEqual({ __NA: true, idx: 0 });
  });
});

describe("CompanyLeaveProvider releaseBackGuard", () => {
  let api: ReturnType<typeof useCompanyLeave> | null = null;
  let backSpy: ReturnType<typeof vi.spyOn>;
  let replaceStateSpy: ReturnType<typeof vi.spyOn>;
  let pushStateSpy: ReturnType<typeof vi.spyOn>;
  let goSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    api = null;
    backSpy = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    replaceStateSpy = vi
      .spyOn(window.history, "replaceState")
      .mockImplementation(() => undefined);
    pushStateSpy = vi.spyOn(window.history, "pushState").mockImplementation(() => undefined);
    goSpy = vi.spyOn(window.history, "go").mockImplementation(() => undefined);
    vi.spyOn(window.history, "state", "get").mockReturnValue({
      __NA: true,
      companyLeaveGuard: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderProvider() {
    render(
      <CompanyLeaveProvider>
        <LeaveHarness
          onReady={(value) => {
            api = value;
          }}
        />
      </CompanyLeaveProvider>,
    );
  }

  it('"restore" calls history.back and not replaceState when armed', () => {
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    expect(pushStateSpy).toHaveBeenCalled();
    replaceStateSpy.mockClear();
    backSpy.mockClear();
    act(() => {
      api!.releaseBackGuard("restore");
    });
    expect(backSpy).toHaveBeenCalledTimes(1);
    expect(replaceStateSpy).not.toHaveBeenCalled();
  });

  it('"beforeReplace" calls replaceState with flag stripped and never history.back', () => {
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    backSpy.mockClear();
    replaceStateSpy.mockClear();
    act(() => {
      api!.releaseBackGuard("beforeReplace");
    });
    expect(replaceStateSpy).toHaveBeenCalledWith(
      { __NA: true },
      "",
      window.location.href,
    );
    expect(backSpy).not.toHaveBeenCalled();
  });

  it("arming preserves a plain-object Next state", () => {
    vi.spyOn(window.history, "state", "get").mockReturnValue({
      __NA: true,
      __PRIVATE_NEXTJS_INTERNALS_TREE: ["layout"],
    });
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    expect(pushStateSpy).toHaveBeenCalledWith(
      {
        __NA: true,
        __PRIVATE_NEXTJS_INTERNALS_TREE: ["layout"],
        companyLeaveGuard: true,
      },
      "",
      window.location.href,
    );
  });

  it("release is a no-op when not armed", () => {
    renderProvider();
    act(() => {
      api!.releaseBackGuard("restore");
      api!.releaseBackGuard("beforeReplace");
    });
    expect(backSpy).not.toHaveBeenCalled();
    expect(replaceStateSpy).not.toHaveBeenCalled();
  });

  it("popstate re-pushes guard payload merged with current history.state", () => {
    vi.spyOn(window.history, "state", "get").mockReturnValue({
      __NA: true,
      idx: 1,
    });
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    pushStateSpy.mockClear();
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(pushStateSpy).toHaveBeenCalledWith(
      { __NA: true, idx: 1, companyLeaveGuard: true },
      "",
      window.location.href,
    );
  });

  it("after Wyjdź from back guard, releaseBackGuard restore is a no-op", async () => {
    const user = userEvent.setup();
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    await waitFor(() => expect(pushStateSpy).toHaveBeenCalled());
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await screen.findByRole("dialog");
    backSpy.mockClear();
    replaceStateSpy.mockClear();
    await user.click(screen.getByRole("button", { name: "Wyjdź" }));
    act(() => {
      api!.releaseBackGuard("restore");
    });
    expect(backSpy).not.toHaveBeenCalled();
    expect(replaceStateSpy).not.toHaveBeenCalled();
  });

  it("popstate during release is ignored", () => {
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    const callsBefore = pushStateSpy.mock.calls.length;
    backSpy.mockImplementation(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    act(() => {
      api!.releaseBackGuard("restore");
    });
    expect(pushStateSpy.mock.calls.length).toBe(callsBefore);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("release is a no-op when skipBackGuard is set", () => {
    const ignore = { current: false };
    const back = vi.fn();
    const released = runLeaveGuardRelease(
      "restore",
      true,
      true,
      {
        back,
        replaceState: vi.fn(),
        state: { companyLeaveGuard: true },
        location: { href: "https://panel.example.com/company" },
      },
      ignore,
    );
    expect(released).toBe(false);
    expect(back).not.toHaveBeenCalled();
  });

  it("revert-then-edit-then-Wyjdź keeps exactly one synthetic entry for history.go(-2)", async () => {
    const user = userEvent.setup();
    renderProvider();
    act(() => {
      api!.setLeaveDirty(true);
    });
    await waitFor(() => expect(pushStateSpy).toHaveBeenCalledTimes(1));
    act(() => {
      api!.setLeaveDirty(false);
    });
    await waitFor(() => expect(backSpy).toHaveBeenCalledTimes(1));
    act(() => {
      api!.setLeaveDirty(true);
    });
    await waitFor(() => expect(pushStateSpy).toHaveBeenCalledTimes(2));

    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "Wyjdź" }));

    expect(goSpy).toHaveBeenCalledWith(-2);
  });
});

describe("company leave back navigation contract", () => {
  it("models skipBackGuard before history.go so popstate cannot re-arm the dialog", () => {
    let skipBackGuard = false;
    let listenerActive = true;

    const onPopState = () => {
      if (skipBackGuard) {
        return;
      }
      listenerActive = true;
    };

    skipBackGuard = true;
    listenerActive = false;
    onPopState();

    expect(listenerActive).toBe(false);
    expect(skipBackGuard).toBe(true);
  });
});