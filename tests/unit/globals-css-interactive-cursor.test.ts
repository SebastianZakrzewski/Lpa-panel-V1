import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("globals.css interactive cursor (BUG-018)", () => {
  const source = readFileSync("lib/ui/styles/globals.css", "utf8");

  it("sets pointer cursor on active buttons and related controls", () => {
    expect(source).toMatch(/@layer base/);
    expect(source).toMatch(
      /button:not\(:disabled\):not\(\[aria-disabled="true"\]\)[\s\S]*cursor:\s*pointer/,
    );
    expect(source).toMatch(
      /\[role="button"\]:not\(\[aria-disabled="true"\]\)[\s\S]*cursor:\s*pointer/,
    );
    expect(source).toMatch(/select:not\(:disabled\)[\s\S]*cursor:\s*pointer/);
    expect(source).toMatch(/summary[\s\S]*cursor:\s*pointer/);
  });

  it("sets not-allowed cursor on disabled buttons", () => {
    expect(source).toMatch(/button:disabled[\s\S]*cursor:\s*not-allowed/);
    expect(source).toMatch(/button\[aria-disabled="true"\][\s\S]*cursor:\s*not-allowed/);
    expect(source).toMatch(
      /\[role="button"\]\[aria-disabled="true"\][\s\S]*cursor:\s*not-allowed/,
    );
  });
});