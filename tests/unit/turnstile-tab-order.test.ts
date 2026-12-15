import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("Turnstile tab order when enabled (E01-REQ-58)", () => {
  it("uses tabIndex 0 on the widget container when Turnstile is not disabled", () => {
    const source = readFileSync(
      resolve("features/account/components/turnstile-field.tsx"),
      "utf8",
    );
    expect(source).toContain("tabIndex={isTurnstileDisabled() ? -1 : tabIndex}");
    expect(source).toContain("tabIndex = 0");
  });

  it("wires signup Turnstile before submit via tabIndex prop", () => {
    const source = readFileSync(
      resolve("features/account/components/signup-form.tsx"),
      "utf8",
    );
    expect(source).toContain("<TurnstileField");
    expect(source).toContain("tabIndex={0}");
  });
});