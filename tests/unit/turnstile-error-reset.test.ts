import { describe, expect, it, vi } from "vitest";

import { createTurnstileErrorHandler } from "@/lib/turnstile/error-reset";

describe("createTurnstileErrorHandler", () => {
  it("calls reset only once when two error callbacks fire in a row", () => {
    const reset = vi.fn();
    const handler = createTurnstileErrorHandler(reset);

    handler.onError();
    handler.onError();

    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("calls reset only once when error, microtask flush, then another error", async () => {
    const reset = vi.fn();
    const handler = createTurnstileErrorHandler(reset);

    handler.onError();
    await Promise.resolve();
    handler.onError();

    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("allows expiry reset after an error", () => {
    const reset = vi.fn();
    const handler = createTurnstileErrorHandler(reset);

    handler.onError();
    handler.onExpired();

    expect(reset).toHaveBeenCalledTimes(2);
  });

  it("clears the error guard after a successful token", () => {
    const reset = vi.fn();
    const handler = createTurnstileErrorHandler(reset);

    handler.onError();
    handler.onTokenReceived();
    handler.onError();

    expect(reset).toHaveBeenCalledTimes(2);
  });
});