import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  isOnboardingClaimOutcomeOk,
  sendOnboardingEmailsOnce,
  sendOnboardingEmailsOnceWithDeps,
} from "@/app/api/cron/notices/send-onboarding-emails-once";
import { createFakeMailSender } from "@/lib/mail/fake-mail-sender";
import { renderM3WelcomeMail } from "@/lib/mail/templates/m3-welcome";
import { renderM9NewTrainerMail } from "@/lib/mail/templates/m9-new-trainer";

const sendClaimedNotification = vi.fn();
const listActiveAdminMailRecipients = vi.fn();

vi.mock("@/lib/mail/notify", () => ({
  sendClaimedNotification: (...args: unknown[]) => sendClaimedNotification(...args),
}));

vi.mock("@/app/api/cron/notices/repositories/cron-trainer-reporting-repository", () => ({
  listActiveAdminMailRecipients: (...args: unknown[]) => listActiveAdminMailRecipients(...args),
}));

vi.mock("@/lib/supabase/service", () => ({
  createServiceSupabaseClient: vi.fn(),
}));

const SITE = "https://panel.example.com";
const TRAINER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const ADMIN_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const ADMIN2_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

type TrainerRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  activation_status: string;
  welcome_email_sent_at: string | null;
};

function mockOnboardingClient(options: {
  roles: string[];
  trainer: TrainerRow | null;
}) {
  const selectMaybeSingle = vi.fn().mockResolvedValue({
    data: options.trainer,
    error: null,
  });
  const stampUpdate = vi.fn(() => ({
    eq: vi.fn(() => ({
      is: vi.fn().mockResolvedValue({ error: null }),
    })),
  }));

  const from = vi.fn((table: string) => {
    if (table === "user_roles") {
      return {
        select: () => ({
          eq: vi.fn().mockResolvedValue({
            data: options.roles.map((role) => ({ role })),
            error: null,
          }),
        }),
      };
    }
    if (table === "trainers") {
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: selectMaybeSingle,
          }),
        }),
        update: stampUpdate,
      };
    }
    throw new Error(`unexpected table ${table}`);
  });

  return { from, selectMaybeSingle, stampUpdate };
}

const activeTrainer = (overrides: Partial<TrainerRow> = {}): TrainerRow => ({
  id: TRAINER_ID,
  first_name: "Anna",
  last_name: "Nowak",
  email: "anna@mail.test",
  activation_status: "active",
  welcome_email_sent_at: null,
  ...overrides,
});

describe("isOnboardingClaimOutcomeOk", () => {
  it("treats sent and skipped as success", () => {
    expect(isOnboardingClaimOutcomeOk("sent")).toBe(true);
    expect(isOnboardingClaimOutcomeOk("skipped")).toBe(true);
    expect(isOnboardingClaimOutcomeOk("failed")).toBe(false);
  });
});

describe("renderM3WelcomeMail", () => {
  it("subject, preheader, Panel Trenera brand, hero, CTA, and plain-text parity", () => {
    const { subject, html, text } = renderM3WelcomeMail({
      siteUrl: SITE,
      firstName: "Anna",
    });
    expect(subject).toBe("Witaj w Panelu Trenera LPA!");
    expect(html).toContain(
      "Twoje konto jest aktywne. Sprawdź, od czego zacząć i kiedy złożyć pierwszy raport.",
    );
    expect(html).toContain("Panel Trenera");
    expect(html).toContain("m3-hero.jpg");
    expect(html).toContain("Przejdź do panelu");
    expect(html).toContain(`${SITE}/company`);
    expect(html).toContain("Uzupełnij dane w zakładce <strong>Profil</strong>.");
    expect(html).toContain("Dodaj <strong>placówki</strong>");
    expect(html).toContain("złóż raport zerowy");
    expect(text).toContain("Cześć, Anna!");
    expect(text).toContain("1. Uzupełnij dane w zakładce Profil.");
    expect(text).toContain(`Przejdź do panelu: ${SITE}/company`);
  });

  it("nominative greeting and XSS escaping", () => {
    const { html, text } = renderM3WelcomeMail({
      siteUrl: SITE,
      firstName: "<script>",
    });
    expect(html).toContain("Cześć, &lt;script&gt;!");
    expect(html).not.toContain("<script>");
    expect(text).toContain("Cześć, <script>!");
  });

  it("blank firstName fallback", () => {
    const { html } = renderM3WelcomeMail({ siteUrl: SITE, firstName: "  " });
    expect(html).toContain(">Cześć!</p>");
    expect(html).not.toContain("Cześć,  ");
  });
});

describe("renderM9NewTrainerMail", () => {
  it("subject with display name, preheader, Panel Fundacji, hero, trainers CTA", () => {
    const { subject, html, text } = renderM9NewTrainerMail({
      siteUrl: SITE,
      firstName: "Anna",
      lastName: "Kowalska",
      email: "anna@mail.test",
    });
    expect(subject).toBe("Nowy trener w Panelu LPA: Anna Kowalska");
    expect(html).toContain("Dane nowego trenera są już dostępne w panelu.");
    expect(html).toContain("Panel Fundacji");
    expect(html).toContain("m9-hero.jpg");
    expect(html).toContain("Zobacz listę trenerów");
    expect(html).toContain(`${SITE}/admin/trainers`);
    expect(html).toContain("Anna Kowalska");
    expect(text).toContain("Anna Kowalska");
    expect(text).toContain("anna@mail.test");
  });

  it("blank name uses email once in card and subject", () => {
    const { subject, html } = renderM9NewTrainerMail({
      siteUrl: SITE,
      firstName: "",
      lastName: "  ",
      email: "solo@mail.test",
    });
    expect(subject).toBe("Nowy trener w Panelu LPA: solo@mail.test");
    expect(html).toContain("<strong style=\"font-size:18px\">solo@mail.test</strong></div>");
    expect(html).not.toContain("solo@mail.test</strong><br>solo@mail.test");
  });

  it("XSS escaping in trainer card for name and email metacharacters", () => {
    const { html } = renderM9NewTrainerMail({
      siteUrl: SITE,
      firstName: "<script>",
      lastName: "A&B",
      email: 'evil@"test".invalid',
    });
    expect(html).toContain("&lt;script&gt; A&amp;B");
    expect(html).toContain("evil@&quot;test&quot;.invalid");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain('evil@"test"');
  });
});

describe("sendOnboardingEmailsOnceWithDeps", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sendClaimedNotification.mockResolvedValue("sent");
    listActiveAdminMailRecipients.mockResolvedValue([
      {
        adminUserId: ADMIN_ID,
        email: "admin@mail.test",
        trainerIdForClaim: ADMIN_ID,
      },
    ]);
  });

  it("sends M3 and M9 with periodMonth null, then stamps welcome_email_sent_at", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer(),
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(2);
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.periodMonth).toBeNull();
    expect(sendClaimedNotification.mock.calls[1]?.[0]?.periodMonth).toBeNull();
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.dedupeKey).toBe(`welcome:${TRAINER_ID}`);
    expect(sendClaimedNotification.mock.calls[1]?.[0]?.dedupeKey).toBe(
      `admin_new_trainer:${ADMIN_ID}:${TRAINER_ID}`,
    );
    expect(client.stampUpdate).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when welcome_email_sent_at is already set", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer({ welcome_email_sent_at: "2026-01-01T00:00:00.000Z" }),
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
    expect(client.stampUpdate).not.toHaveBeenCalled();
  });

  it("skips non-active trainers without stamping", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer({ activation_status: "pending" }),
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
    expect(client.stampUpdate).not.toHaveBeenCalled();
  });

  it("skips admin-role users", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer", "admin"],
      trainer: activeTrainer(),
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
    expect(client.stampUpdate).not.toHaveBeenCalled();
  });

  it("skips excluded trainer email without stamping", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer({ email: "qa@example.com" }),
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
    expect(client.stampUpdate).not.toHaveBeenCalled();
  });

  it("does not stamp when M3 returns failed", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer(),
    });
    sendClaimedNotification.mockResolvedValueOnce("failed");

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
    expect(client.stampUpdate).not.toHaveBeenCalled();
  });

  it("does not stamp when any M9 send fails but still treats skipped as success", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer(),
    });
    listActiveAdminMailRecipients.mockResolvedValue([
      {
        adminUserId: ADMIN_ID,
        email: "admin@mail.test",
        trainerIdForClaim: ADMIN_ID,
      },
      {
        adminUserId: ADMIN2_ID,
        email: "admin2@mail.test",
        trainerIdForClaim: ADMIN2_ID,
      },
    ]);
    sendClaimedNotification
      .mockResolvedValueOnce("sent")
      .mockResolvedValueOnce("skipped")
      .mockResolvedValueOnce("failed");

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(3);
    expect(client.stampUpdate).not.toHaveBeenCalled();
  });

  it("stamps when M3 and all M9 sends succeed or are skipped", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer(),
    });
    sendClaimedNotification.mockResolvedValueOnce("sent").mockResolvedValueOnce("skipped");

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(client.stampUpdate).toHaveBeenCalledTimes(1);
  });

  it("filters excluded admins and self from M9 fan-out", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      trainer: activeTrainer(),
    });
    listActiveAdminMailRecipients.mockResolvedValue([
      {
        adminUserId: TRAINER_ID,
        email: "self@mail.test",
        trainerIdForClaim: TRAINER_ID,
      },
      {
        adminUserId: ADMIN_ID,
        email: "qa@example.com",
        trainerIdForClaim: ADMIN_ID,
      },
      {
        adminUserId: ADMIN2_ID,
        email: "ops@mail.invalid",
        trainerIdForClaim: ADMIN2_ID,
      },
      {
        adminUserId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        email: "backup@mail.test",
        trainerIdForClaim: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
      },
    ]);

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(["backup@mail.test"]),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(1);
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.kind).toBe("welcome");
    expect(client.stampUpdate).toHaveBeenCalledTimes(1);
  });
});

describe("sendOnboardingEmailsOnce env guard", () => {
  const previousServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  afterEach(() => {
    if (previousServiceKey === undefined) {
      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    } else {
      process.env.SUPABASE_SERVICE_ROLE_KEY = previousServiceKey;
    }
  });

  it("returns cleanly when mail config is missing", async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    await expect(sendOnboardingEmailsOnce(TRAINER_ID)).resolves.toBeUndefined();
  });
});