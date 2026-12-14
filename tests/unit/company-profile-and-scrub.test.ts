import { describe, expect, it } from "vitest";

import { NIP_LENGTH_MESSAGE } from "@/features/account/domain/company-tax-id";
import { validateCompanyProfileInput } from "@/features/account/domain/company-profile";
import { validateCompanyTaxId } from "@/features/account/domain/company-tax-id";
import { createSentryBeforeSend, scrubEvent } from "@/lib/sentry/scrub";
import { isTurnstileConfigured, isTurnstileDisabled } from "@/lib/turnstile/config";

describe("company tax id validation copy", () => {
  it('returns the exact NIP length sentence for 9 digits', () => {
    const result = validateCompanyTaxId("123456789");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toBe(NIP_LENGTH_MESSAGE);
    }
  });

  it("normalizes spaces and dashes to ten digits", () => {
    const result = validateCompanyTaxId("12-345 678 90");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.normalized).toBe("1234567890");
    }
  });
});

describe("company profile clears blank fields", () => {
  it("writes null for an emptied NIP in the patch", () => {
    const result = validateCompanyProfileInput({
      companyName: "Example sp. z o.o.",
      companyTaxId: "",
      companyAddress: "ul. Testowa 1",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.patch.companyTaxId).toBeNull();
    }
  });
});

describe("turnstile configuration", () => {
  it("fails closed when Turnstile is enabled without a site key", () => {
    const prevDisabled = process.env.NEXT_PUBLIC_TURNSTILE_DISABLED;
    const prevKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = "false";
    delete process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    try {
      expect(isTurnstileDisabled()).toBe(false);
      expect(isTurnstileConfigured()).toBe(false);
    } finally {
      process.env.NEXT_PUBLIC_TURNSTILE_DISABLED = prevDisabled;
      if (prevKey) {
        process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = prevKey;
      }
    }
  });
});

describe("sentry scrub AD-37", () => {
  const beforeSend = createSentryBeforeSend();

  it("omits top-level sensitive extras and keeps safe keys", () => {
    const scrubbed = scrubEvent({
      extra: {
        email: "trainer@example.com",
        street: "Ulica 1",
        companyAddress: "ul. Testowa 1",
        phone: "123456789",
        nip: "1234567890",
        formBody: { secret: true },
        billingRateLabel: "filtered-by-segment",
        safeKey: "ok",
        information: "allowed",
      },
    });
    expect(scrubbed.extra?.email).toBe("[Filtered]");
    expect(scrubbed.extra?.street).toBe("[Filtered]");
    expect(scrubbed.extra?.companyAddress).toBe("[Filtered]");
    expect(scrubbed.extra?.nip).toBe("[Filtered]");
    expect(scrubbed.extra?.formBody).toEqual("[Filtered]");
    expect(scrubbed.extra?.safeKey).toBe("ok");
    expect(scrubbed.extra?.information).toBe("allowed");
  });

  it("scrubs breadcrumb data, tags, and exception text while keeping information", () => {
    const scrubbed = scrubEvent({
      breadcrumbs: [{ data: { email: "trainer@example.com" }, message: "trainer@example.com" }],
      tags: { nip: "1234567890" },
      exception: { values: [{ value: "Failed for trainer@example.com" }] },
      extra: { information: "allowed" },
    });
    expect(scrubbed.breadcrumbs?.[0]).toEqual({
      data: { email: "[Filtered]" },
      message: "[Filtered]",
    });
    expect(scrubbed.tags?.nip).toBe("[Filtered]");
    expect(scrubbed.exception).toEqual({
      values: [{ value: "Failed for [Filtered]" }],
    });
    expect(scrubbed.extra?.information).toBe("allowed");
  });

  it("scrubs nested user, request, and contexts payloads", () => {
    const scrubbed = beforeSend({
      user: { email: "trainer@example.com", id: "abc" },
      request: { headers: { "x-forwarded-for": "127.0.0.1" }, data: { body: "nip=123" } },
      contexts: { profile: { phone: "123", note: "ok" } },
      extra: { nested: { taxId: "1234567890" } },
    }) as {
      user?: Record<string, unknown>;
      request?: Record<string, unknown>;
      contexts?: Record<string, unknown>;
      extra?: Record<string, unknown>;
    };

    expect(scrubbed.user?.email).toBe("[Filtered]");
    expect(scrubbed.user?.id).toBe("abc");
    expect(scrubbed.request?.data).toEqual({ body: "[Filtered]" });
    expect(scrubbed.contexts?.profile).toEqual({ phone: "[Filtered]", note: "ok" });
    expect(scrubbed.extra?.nested).toEqual({ taxId: "[Filtered]" });
  });

  it("filters top-level companyAddress like street", () => {
    const scrubbed = scrubEvent({ extra: { companyAddress: "ul. Testowa 1" } });
    expect(scrubbed.extra?.companyAddress).toBe("[Filtered]");
  });

  it("uses a non-numeric rate sentinel in scrub output", () => {
    const scrubbed = scrubEvent({
      extra: { rate: "sensitive-rate-label" },
    });
    expect(scrubbed.extra?.rate).toBe("[Filtered]");
  });
});