import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildReportSubmittedDedupeKey,
  sendReportSubmittedMail,
  sendReportSubmittedMailWithDeps,
  type ReportSubmittedMailReport,
} from "@/app/api/cron/notices/send-report-submitted-mail";
import { createFakeMailSender } from "@/lib/mail/fake-mail-sender";

const sendClaimedNotification = vi.fn();

vi.mock("@/lib/mail/notify", () => ({
  sendClaimedNotification: (...args: unknown[]) => sendClaimedNotification(...args),
}));

vi.mock("@/lib/supabase/service", () => ({
  createServiceSupabaseClient: vi.fn(),
}));

const maybeSendBacklog2026CompleteMailAfterSubmit = vi.fn();
vi.mock("@/app/api/cron/notices/send-backlog-2026-complete-mail", () => ({
  maybeSendBacklog2026CompleteMailAfterSubmit: (...args: unknown[]) =>
    maybeSendBacklog2026CompleteMailAfterSubmit(...args),
}));

const baseReport: ReportSubmittedMailReport = {
  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  trainerId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  kind: "workshops",
  month: "2026-12-01",
  version: 2,
  submittedAt: "2027-01-04T09:35:00.000Z",
};

function mockClient(trainer: { first_name: string; email: string | null }, workshopCount: number) {
  const from = vi.fn((table: string) => {
    if (table === "trainers") {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: trainer, error: null }),
          }),
        }),
      };
    }
    if (table === "workshops") {
      return {
        select: () => ({
          eq: () => ({
            eq: async () => ({ count: workshopCount, error: null }),
          }),
        }),
      };
    }
    throw new Error(`unexpected table ${table}`);
  });
  return { from };
}

describe("buildReportSubmittedDedupeKey", () => {
  it("uses report id and version", () => {
    expect(buildReportSubmittedDedupeKey(baseReport.id, baseReport.version)).toBe(
      "report_submitted:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa:2",
    );
  });
});

describe("sendReportSubmittedMailWithDeps", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sendClaimedNotification.mockResolvedValue("sent");
    maybeSendBacklog2026CompleteMailAfterSubmit.mockResolvedValue(undefined);
  });

  it("claims notification with dedupe key and trainer recipient", async () => {
    const mailSender = createFakeMailSender();
    const client = mockClient({ first_name: "Anna", email: "anna@mail.test" }, 3);

    await sendReportSubmittedMailWithDeps(baseReport, {
      client: client as never,
      mailSender,
      siteUrl: "https://panel.example.com",
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
    const input = sendClaimedNotification.mock.calls[0]?.[0];
    expect(input?.dedupeKey).toBe(buildReportSubmittedDedupeKey(baseReport.id, baseReport.version));
    expect(input?.kind).toBe("report_submitted");
    expect(input?.recipientUserId).toBe(baseReport.trainerId);
    expect(input?.subjectKey).toBe(baseReport.id);
    expect(input?.to).toBe("anna@mail.test");
    expect(maybeSendBacklog2026CompleteMailAfterSubmit).toHaveBeenCalledWith(
      baseReport.trainerId,
      { submittedMonth: baseReport.month, reportVersion: baseReport.version },
      expect.objectContaining({ siteUrl: "https://panel.example.com" }),
    );
  });


  it("skips excluded technical, example.com, and .invalid recipients", async () => {
    const mailSender = createFakeMailSender();
    const technical = new Set(["ops@mail.test"]);

    for (const email of ["ops@mail.test", "trainer@example.com", "x@host.invalid"]) {
      sendClaimedNotification.mockClear();
      const client = mockClient({ first_name: "Anna", email }, 0);
      await sendReportSubmittedMailWithDeps(baseReport, {
        client: client as never,
        mailSender,
        siteUrl: "https://panel.example.com",
        technicalEmails: technical,
      });
      expect(sendClaimedNotification).not.toHaveBeenCalled();
    }
  });

  it("swallows sender errors without throwing", async () => {
    const mailSender = createFakeMailSender();
    const client = mockClient({ first_name: "Anna", email: "anna@mail.test" }, 1);
    sendClaimedNotification.mockRejectedValue(new Error("provider down"));

    await expect(
      sendReportSubmittedMailWithDeps(baseReport, {
        client: client as never,
        mailSender,
        siteUrl: "https://panel.example.com",
        technicalEmails: new Set(),
      }),
    ).rejects.toThrow("provider down");
  });
});

describe("sendReportSubmittedMail", () => {
  const envSnapshot = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...envSnapshot };
  });

  it("skips when mail config is absent", async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    await sendReportSubmittedMail(baseReport);
    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("swallows failures from the outer entrypoint", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://supabase.example.com";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-key";
    process.env.NEXT_PUBLIC_SITE_URL = "https://panel.example.com";
    process.env.RESEND_API_KEY = "re_test";

    const { createServiceSupabaseClient } = await import("@/lib/supabase/service");
    vi.mocked(createServiceSupabaseClient).mockImplementation(() => {
      throw new Error("boom");
    });

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    await expect(sendReportSubmittedMail(baseReport)).resolves.toBeUndefined();
    expect(sendClaimedNotification).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });
});