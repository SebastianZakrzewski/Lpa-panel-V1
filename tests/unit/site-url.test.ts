import { afterEach, describe, expect, it } from "vitest";

import {
  buildAuthConfirmRedirectUrl,
  buildAuthRecoveryRedirectUrl,
  resolveSiteUrl,
} from "@/lib/site-url";

describe("resolveSiteUrl", () => {
  const previous = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = previous;
    }
  });

  it("uses default origin when env is blank", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "   ";
    expect(resolveSiteUrl()).toBe("http://127.0.0.1:3000");
    expect(buildAuthConfirmRedirectUrl()).toBe("http://127.0.0.1:3000/auth/confirm");
  });

  it("strips trailing slash and path to origin only", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3000/";
    expect(resolveSiteUrl()).toBe("http://127.0.0.1:3000");
    expect(buildAuthConfirmRedirectUrl()).toBe("http://127.0.0.1:3000/auth/confirm");
    expect(buildAuthRecoveryRedirectUrl()).toBe(
      "http://127.0.0.1:3000/auth/confirm?flow=recovery",
    );
  });
});