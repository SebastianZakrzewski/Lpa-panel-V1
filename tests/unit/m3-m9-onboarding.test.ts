import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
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

function mockOnboardingClient(options: {
  roles: string[];
  welcomedTrainer: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
  } | null;
  welcomeUpdateError?: { name: string };
}) {
  const userRolesEq = vi.fn().mockResolvedValue({
    data: options.roles.map((role) => ({ role })),
    error: null,
  });
  const trainersChain = {
    eq: vi.fn().mockReturnThis(),
    is: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({
      data: options.welcomedTrainer,
      error: options.welcomeUpdateError ?? null,
    }),
  };
  const trainersUpdate = vi.fn(() => trainersChain);

  const from = vi.fn((table: string) => {
    if (table === "user_roles") {
      return {
        select: () => ({
          eq: userRolesEq,
        }),
      };
    }
    if (table === "trainers") {
      return {
        update: trainersUpdate,
      };
    }
    throw new Error(`unexpected table ${table}`);
  });

  return { from, userRolesEq, trainersUpdate };
}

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

  it("XSS escaping in trainer card", () => {
    const { html } = renderM9NewTrainerMail({
      siteUrl: SITE,
      firstName: "<img>",
      lastName: "x",
      email: "safe@mail.test",
    });
    expect(html).toContain("&lt;img&gt; x");
    expect(html).not.toContain("<img>");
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

  it("sends welcome and admin_new_trainer when welcome slot is claimed", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      welcomedTrainer: {
        id: TRAINER_ID,
        first_name: "Anna",
        last_name: "Nowak",
        email: "anna@mail.test",
      },
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(2);
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.dedupeKey).toBe(`welcome:${TRAINER_ID}`);
    expect(sendClaimedNotification.mock.calls[0]?.[0]?.kind).toBe("welcome");
    expect(sendClaimedNotification.mock.calls[1]?.[0]?.dedupeKey).toBe(
      `admin_new_trainer:${ADMIN_ID}:${TRAINER_ID}`,
    );
    expect(sendClaimedNotification.mock.calls[1]?.[0]?.kind).toBe("admin_new_trainer");
    expect(sendClaimedNotification.mock.calls[1]?.[0]?.trainerId).toBe(ADMIN_ID);
  });

  it("sends nothing when welcome slot was already taken", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      welcomedTrainer: null,
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("skips admin-role users", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer", "admin"],
      welcomedTrainer: {
        id: TRAINER_ID,
        first_name: "Anna",
        last_name: "Nowak",
        email: "anna@mail.test",
      },
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("skips excluded new trainer emails", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      welcomedTrainer: {
        id: TRAINER_ID,
        first_name: "Test",
        last_name: "User",
        email: "qa@example.com",
      },
    });

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).not.toHaveBeenCalled();
  });

  it("isolates per-admin send failures", async () => {
    const client = mockOnboardingClient({
      roles: ["trainer"],
      welcomedTrainer: {
        id: TRAINER_ID,
        first_name: "Anna",
        last_name: "Nowak",
        email: "anna@mail.test",
      },
    });
    listActiveAdminMailRecipients.mockResolvedValue([
      {
        adminUserId: ADMIN_ID,
        email: "admin@mail.test",
        trainerIdForClaim: ADMIN_ID,
      },
      {
        adminUserId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        email: "admin2@mail.test",
        trainerIdForClaim: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      },
    ]);
    sendClaimedNotification
      .mockResolvedValueOnce("sent")
      .mockRejectedValueOnce(new Error("provider down"))
      .mockResolvedValueOnce("sent");

    await sendOnboardingEmailsOnceWithDeps(TRAINER_ID, {
      client: client as never,
      mailSender: createFakeMailSender(),
      siteUrl: SITE,
      technicalEmails: new Set(),
    });

    expect(sendClaimedNotification).toHaveBeenCalledTimes(3);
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