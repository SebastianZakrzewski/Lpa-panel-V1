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

  it("allows a later expiry reset after an error", () => {
    const reset = vi.fn();
    const handler = createTurnstileErrorHandler(reset);

    handler.onError();
    handler.onExpired();

    expect(reset).toHaveBeenCalledTimes(2);
  });
});