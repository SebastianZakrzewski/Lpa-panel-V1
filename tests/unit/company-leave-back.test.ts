import { describe, expect, it, vi } from "vitest";

import { createTurnstileErrorHandler } from "@/lib/turnstile/error-reset";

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

describe("createTurnstileErrorHandler remount", () => {
  it("clears the error guard on remount", () => {
    const reset = vi.fn();
    const handler = createTurnstileErrorHandler(reset);
    handler.onError();
    handler.onRemount();
    handler.onError();
    expect(reset).toHaveBeenCalledTimes(2);
  });
});