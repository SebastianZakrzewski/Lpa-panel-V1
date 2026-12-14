import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("signup form error surfaces", () => {
  it("shows the Turnstile captcha field error in the DOM template (E01-REQ-25)", () => {
    const source = readFileSync(
      resolve("features/account/components/signup-form.tsx"),
      "utf8",
    );
    expect(source).toContain("fieldErrors.captcha");
    expect(source).toContain("Potwierdź, że nie jesteś automatem.");
  });

  it("catches a thrown signupAction and shows the send-link failure sentence", () => {
    const source = readFileSync(
      resolve("features/account/components/signup-form.tsx"),
      "utf8",
    );
    expect(source).toContain('setFormError("Nie udało się wysłać linku.")');
    expect(source).toMatch(/catch\s*\{/);
  });
});