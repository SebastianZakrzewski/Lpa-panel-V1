import { describe, expect, it, vi } from "vitest";

import { createTurnstileErrorHandler } from "@/lib/turnstile/error-reset";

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