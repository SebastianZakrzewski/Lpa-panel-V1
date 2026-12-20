import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMock = vi.fn().mockResolvedValue({ data: { id: "msg_1" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendMock },
  })),
}));

import {
  classifyResendFailure,
  createResendMailSender,
  ResendMailConfigError,
} from "@/lib/mail/resend-mail-sender";

const sampleMail = {
  to: "trainer@example.com",
  subject: "Test",
  html: "<p>Hi</p>",
  text: "Hi",
  idempotencyKey: "idem-1",
};

describe("classifyResendFailure", () => {
  it.each([
    { statusCode: 400, retryable: false },
    { statusCode: 422, retryable: false },
    { statusCode: 429, retryable: true },
    { statusCode: 408, retryable: true },
    { statusCode: 503, retryable: true },
    { statusCode: null, retryable: true },
  ])("status $statusCode => retryable=$retryable", ({ statusCode, retryable }) => {
    expect(
      classifyResendFailure({
        name: "validation_error",
        message: "bad request",
        statusCode,
      }).retryable,
    ).toBe(retryable);
  });
});

describe("createResendMailSender", () => {
  beforeEach(() => {
    sendMock.mockClear();
    sendMock.mockResolvedValue({ data: { id: "msg_1" }, error: null });
  });

  it("requires EMAIL_FROM when requireFrom is true (production)", () => {
    expect(() =>
      createResendMailSender("re_test", "", { requireFrom: true }),
    ).toThrow(ResendMailConfigError);
  });

  it("forwards idempotency key in Resend options", async () => {
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
    });
    await sender.send(sampleMail);
    const [, options] = sendMock.mock.calls[0];
    expect(options).toEqual({ idempotencyKey: "idem-1" });
  });

  it("includes trimmed replyTo in the Resend payload when set", async () => {
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
      replyTo: "  reply@example.com  ",
    });
    await sender.send(sampleMail);
    const [payload] = sendMock.mock.calls[0];
    expect(payload).toMatchObject({ replyTo: "reply@example.com" });
  });

  it("includes replyTo without extra trimming when already trimmed", async () => {
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
      replyTo: "reply@example.com",
    });
    await sender.send(sampleMail);
    const [payload] = sendMock.mock.calls[0];
    expect(payload).toMatchObject({ replyTo: "reply@example.com" });
  });

  it.each([
    { label: "undefined", replyTo: undefined },
    { label: "empty string", replyTo: "" },
    { label: "whitespace only", replyTo: "   " },
  ])("omits replyTo from payload when replyTo is $label", async ({ replyTo }) => {
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
      replyTo,
    });
    await sender.send(sampleMail);
    const [payload] = sendMock.mock.calls[0];
    expect(payload).not.toHaveProperty("replyTo");
  });

  it("marks 4xx Resend errors as non-retryable except 429/408", async () => {
    sendMock.mockResolvedValue({
      data: null,
      error: { name: "validation_error", message: "Invalid", statusCode: 422 },
    });
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
    });
    const result = await sender.send(sampleMail);
    expect(result).toMatchObject({
      ok: false,
      retryable: false,
      errorName: "validation_error",
      statusCode: 422,
      message: "Invalid",
    });
  });

  it("marks 429 and 5xx as retryable", async () => {
    sendMock.mockResolvedValue({
      data: null,
      error: { name: "rate_limit_exceeded", message: "Slow", statusCode: 429 },
    });
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
    });
    expect(await sender.send(sampleMail)).toMatchObject({
      ok: false,
      retryable: true,
      statusCode: 429,
    });

    sendMock.mockResolvedValue({
      data: null,
      error: { name: "application_error", message: "Down", statusCode: 503 },
    });
    expect(await sender.send(sampleMail)).toMatchObject({
      ok: false,
      retryable: true,
      statusCode: 503,
    });
  });

  it("treats thrown network errors as retryable", async () => {
    sendMock.mockRejectedValue(new TypeError("fetch failed"));
    const sender = createResendMailSender("re_test", "panel@example.com", {
      requireFrom: false,
    });
    const result = await sender.send(sampleMail);
    expect(result).toMatchObject({
      ok: false,
      retryable: true,
      errorName: "TypeError",
    });
  });
});