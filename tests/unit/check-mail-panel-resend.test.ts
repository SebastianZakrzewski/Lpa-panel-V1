import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("CheckMailPanel resend error copy (E01-REQ-09)", () => {
  it("sets resendOk only on a successful resend and surfaces the error sentence on failure", () => {
    const source = readFileSync(
      resolve("features/account/components/check-mail-panel.tsx"),
      "utf8",
    );
    expect(source).toContain("if (!result.ok)");
    expect(source).toContain('setFormError(result.formError ?? "Nie udało się wysłać linku.")');
    const resendBlock = source.slice(
      source.indexOf("async function onResend"),
      source.indexOf("return (", source.indexOf("async function onResend")),
    );
    expect(resendBlock).toContain("if (!result.ok)");
    expect(resendBlock.indexOf("setResendOk(true)")).toBeGreaterThan(
      resendBlock.indexOf("if (!result.ok)"),
    );
  });
});