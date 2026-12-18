import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMock = vi.fn().mockResolvedValue({ data: { id: "msg_1" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendMock },
  })),
}));

import { createResendMailSender, ResendMailConfigError } from "@/lib/mail/resend-mail-sender";

const sampleMail = {
  to: "trainer@example.com",
  subject: "Test",
  html: "<p>Hi</p>",
  text: "Hi",
  idempotencyKey: "idem-1",
};

describe("createResendMailSender", () => {
  beforeEach(() => {
    sendMock.mockClear();
  });

  it("requires EMAIL_FROM when requireFrom is true (production)", () => {
    expect(() =>
      createResendMailSender("re_test", "", { requireFrom: true }),
    ).toThrow(ResendMailConfigError);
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
});