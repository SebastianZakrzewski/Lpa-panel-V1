import { escapeHtml } from "@/lib/mail/escape-html";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

/** Owner-facing copy — swap in a follow-up without changing logic below. */
export const M11_COPY = {
  subject: "Komplet raportów za 2026 rok – dziękujemy!",
  preheader: "Wszystkie raporty za 2026 rok są już złożone. Dziękujemy!",
  heroAlt: "Potwierdzenie: komplet raportów za 2026 rok",
  panelLabel: "Panel Trenera",
  greetingBeforeName: "Cześć, ",
  greetingAfterName: "!",
  greetingNoName: "Cześć!",
  completeNoticeHtml:
    "Wszystkie raporty za 2026 rok są już złożone. Nie będziemy wysyłać kolejnych przypomnień w tej sprawie.",
  completeNoticeText:
    "Wszystkie raporty za 2026 rok są już złożone. Nie będziemy wysyłać kolejnych przypomnień w tej sprawie.",
  appreciationHtml: "Dziękujemy za całoroczną pracę z dziećmi i młodzieżą!",
  appreciationText: "Dziękujemy za całoroczną pracę z dziećmi i młodzieżą!",
  ctaLabel: "Przejdź do panelu",
  ctaTextLinePrefix: "Przejdź do panelu: ",
  signOff: "Zespół Life Plan Academy",
} as const;

export type M11Backlog2026CompleteMailParams = {
  siteUrl: string;
  firstName?: string | null;
};

function formatGreeting(firstName?: string | null): string {
  const trimmed = firstName?.trim();
  if (trimmed) {
    return `${M11_COPY.greetingBeforeName}${trimmed}${M11_COPY.greetingAfterName}`;
  }
  return M11_COPY.greetingNoName;
}

function renderAfterCtaHtml(): string {
  const signOff = escapeHtml(M11_COPY.signOff);
  return `<p style="margin:28px 0 0">${signOff}</p>`;
}

export function renderM11Backlog2026CompleteMail(params: M11Backlog2026CompleteMailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const greetingText = formatGreeting(params.firstName);
  const greetingHtml = escapeHtml(greetingText);
  const hubUrl = `${params.siteUrl.replace(/\/+$/, "")}/`;

  const bodyParagraphsHtml = [
    greetingHtml,
    M11_COPY.completeNoticeHtml,
    M11_COPY.appreciationHtml,
  ];

  const bodyParagraphsText = [
    greetingText,
    M11_COPY.completeNoticeText,
    M11_COPY.appreciationText,
  ];

  const bodyHtml = bodyParagraphsHtml
    .map((paragraph) => `<p style="margin:0 0 16px">${paragraph}</p>`)
    .join("\n");

  const html = renderEmailLayout({
    title: M11_COPY.subject,
    preheader: M11_COPY.preheader,
    panelLabel: M11_COPY.panelLabel,
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m11-hero.jpg"),
    heroAlt: M11_COPY.heroAlt,
    bodyHtml,
    cta: { href: hubUrl, label: M11_COPY.ctaLabel },
    afterCtaHtml: renderAfterCtaHtml(),
  });

  const text = [
    ...bodyParagraphsText,
    "",
    `${M11_COPY.ctaTextLinePrefix}${hubUrl}`,
    "",
    M11_COPY.signOff,
  ].join("\n");

  return { subject: M11_COPY.subject, html, text };
}