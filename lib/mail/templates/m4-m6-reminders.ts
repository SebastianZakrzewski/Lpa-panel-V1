import type { ReminderCronKind } from "@/features/notices/domain/notification-kind";
import { monthQueryParam } from "@/features/notices/domain/reminder-send-rules";
import { escapeHtml, formatTrainerGreeting } from "@/lib/mail/escape-html";
import {
  formatDeadlineDayGenitive,
  formatMonthZa,
} from "@/lib/mail/polish-month-copy";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

export type M4M6MailParams = {
  kind: ReminderCronKind;
  periodMonth: string;
  currentMonthIso: string;
  deadlineDay: number;
  siteUrl: string;
  firstName?: string | null;
};

type MailCopy = {
  subject: string;
  preheader: string;
  heading: string;
  bodyParagraphsHtml: string[];
  bodyParagraphsText: string[];
  ctaLabel: string;
  heroFile: string;
};

function copyForKind(
  kind: ReminderCronKind,
  monthNom: string,
  deadlineGen: string,
  greetingHtml: string,
  greetingText: string,
): MailCopy {
  const monthStrong = `<strong>${escapeHtml(monthNom)}</strong>`;
  const deadlineStrong = `<strong>${escapeHtml(deadlineGen)}</strong>`;

  if (kind === "month_reminder") {
    return {
      subject: `Czas na raport za ${monthNom} – termin do ${deadlineGen}`,
      preheader: `Wpisz warsztaty lub złóż raport zerowy. Termin mija ${deadlineGen}.`,
      heading: `Czas na raport za ${monthNom}`,
      bodyParagraphsHtml: [
        greetingHtml,
        `Możesz już złożyć raport za ${monthStrong}. Wpisz w panelu przeprowadzone warsztaty. Jeśli w tym miesiącu nie było warsztatów, złóż raport zerowy.`,
        `Masz czas <strong>do ${escapeHtml(deadlineGen)}</strong>.`,
      ],
      bodyParagraphsText: [
        greetingText,
        `Możesz już złożyć raport za ${monthNom}. Wpisz w panelu przeprowadzone warsztaty. Jeśli w tym miesiącu nie było warsztatów, złóż raport zerowy.`,
        `Masz czas do ${deadlineGen}.`,
      ],
      ctaLabel: "Złóż raport",
      heroFile: "m4-hero.jpg",
    };
  }

  if (kind === "deadline_day") {
    return {
      subject: `Dziś mija termin raportu za ${monthNom}`,
      preheader:
        "Wyślij raport do końca dnia. Jeśli nie było warsztatów, wystarczy raport zerowy.",
      heading: `Dziś mija termin raportu za ${monthNom}`,
      bodyParagraphsHtml: [
        greetingHtml,
        `Przypominamy, że <strong>dziś, ${escapeHtml(deadlineGen)},</strong> mija termin złożenia raportu za ${monthStrong}.`,
        "Jeśli w tym okresie nie było warsztatów, wystarczy kilka kliknięć, żeby złożyć raport zerowy.",
      ],
      bodyParagraphsText: [
        greetingText,
        `Przypominamy, że dziś, ${deadlineGen}, mija termin złożenia raportu za ${monthNom}.`,
        "Jeśli w tym okresie nie było warsztatów, wystarczy kilka kliknięć, żeby złożyć raport zerowy.",
      ],
      ctaLabel: "Dokończ raport",
      heroFile: "m5-hero.jpg",
    };
  }

  return {
    subject: `Raport za ${monthNom} jest po terminie`,
    preheader: "Nadal możesz przesłać raport w Panelu Trenera LPA.",
    heading: `Raport za ${monthNom} jest po terminie`,
    bodyParagraphsHtml: [
      greetingHtml,
      `Termin złożenia raportu za ${monthStrong} minął ${deadlineStrong}. Nadal możesz przesłać raport w panelu.`,
      "Prześlij go proszę jak najszybciej, żebyśmy mogli zakończyć rozliczenie miesiąca.",
    ],
    bodyParagraphsText: [
      greetingText,
      `Termin złożenia raportu za ${monthNom} minął ${deadlineGen}. Nadal możesz przesłać raport w panelu.`,
      "Prześlij go proszę jak najszybciej, żebyśmy mogli zakończyć rozliczenie miesiąca.",
    ],
    ctaLabel: "Złóż raport teraz",
    heroFile: "m6-hero.jpg",
  };
}

export function renderM4M6ReminderMail(params: M4M6MailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const monthNom = formatMonthZa(params.periodMonth);
  const deadlineGen = formatDeadlineDayGenitive(params.currentMonthIso, params.deadlineDay);
  const greetingText = formatTrainerGreeting(params.firstName);
  const greetingHtml = escapeHtml(greetingText);

  const copy = copyForKind(
    params.kind,
    monthNom,
    deadlineGen,
    greetingHtml,
    greetingText,
  );

  const reportUrl = `${params.siteUrl.replace(/\/+$/, "")}/reports?month=${monthQueryParam(params.periodMonth)}`;
  const bodyHtml = copy.bodyParagraphsHtml
    .map((p) => `<p style="margin:0 0 16px">${p}</p>`)
    .join("\n");

  const html = renderEmailLayout({
    title: copy.subject,
    preheader: copy.preheader,
    panelLabel: "Panel Trenera",
    heroUrl: buildEmailHeroUrl(params.siteUrl, copy.heroFile),
    heading: copy.heading,
    bodyHtml,
    cta: { href: reportUrl, label: copy.ctaLabel },
  });

  const text = [
    copy.heading,
    "",
    ...copy.bodyParagraphsText,
    "",
    `${copy.ctaLabel}: ${reportUrl}`,
  ].join("\n");

  return { subject: copy.subject, html, text };
}