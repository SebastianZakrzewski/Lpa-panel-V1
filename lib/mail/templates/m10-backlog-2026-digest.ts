import { escapeHtml } from "@/lib/mail/escape-html";
import { formatMonthZa } from "@/lib/mail/polish-month-copy";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

/** Owner-facing copy — swap in a follow-up without changing logic below. */
export const M10_COPY = {
  subject: "Uzupełnij raporty za 2026 rok – Panel Trenera LPA",
  preheader: "Uzupełnij brakujące raporty za 2026 rok w Panelu Trenera LPA.",
  heroAlt: "Przypomnienie: raporty za 2026 rok",
  panelLabel: "Panel Trenera",
  greetingBeforeName: "Cześć, ",
  greetingAfterName: "!",
  greetingNoName: "Cześć!",
  introHtml:
    "Panel Trenera LPA wymaga raportu za <strong>każdy miesiąc 2026 roku</strong>. Poniżej lista miesięcy, za które nie mamy jeszcze złożonego raportu:",
  introText:
    "Panel Trenera LPA wymaga raportu za każdy miesiąc 2026 roku. Poniżej lista miesięcy, za które nie mamy jeszcze złożonego raportu:",
  zeroReportHtml:
    "Jeśli w danym miesiącu nie prowadziłeś warsztatów, złóż <strong>raport zerowy</strong>.",
  zeroReportText:
    "Jeśli w danym miesiącu nie prowadziłeś warsztatów, złóż raport zerowy.",
  ctaLabel: "Przejdź do panelu",
  ctaTextLinePrefix: "Przejdź do panelu: ",
} as const;

export type M10Backlog2026DigestMailParams = {
  siteUrl: string;
  firstName?: string | null;
  missingMonthIsos: readonly string[];
};

function formatMissingMonthNominativeYear(monthIso: string): string {
  const nom = formatMonthZa(monthIso);
  const year = monthIso.slice(0, 4);
  return `${nom} ${year}`;
}

function formatGreeting(firstName?: string | null): string {
  const trimmed = firstName?.trim();
  if (trimmed) {
    return `${M10_COPY.greetingBeforeName}${trimmed}${M10_COPY.greetingAfterName}`;
  }
  return M10_COPY.greetingNoName;
}

export function renderM10Backlog2026DigestMail(params: M10Backlog2026DigestMailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const greetingText = formatGreeting(params.firstName);
  const greetingHtml = escapeHtml(greetingText);

  const monthLabels = params.missingMonthIsos.map(formatMissingMonthNominativeYear);
  const listItemsHtml = monthLabels
    .map((label) => `<li style="margin:0 0 8px">${escapeHtml(label)}</li>`)
    .join("\n");
  const listItemsText = monthLabels.map((label) => `• ${label}`).join("\n");

  const hubUrl = `${params.siteUrl.replace(/\/+$/, "")}/`;

  const bodyParagraphsHtml = [
    greetingHtml,
    M10_COPY.introHtml,
    `<ul style="margin:0 0 16px;padding-left:20px">${listItemsHtml}</ul>`,
    M10_COPY.zeroReportHtml,
  ];

  const bodyParagraphsText = [
    greetingText,
    M10_COPY.introText,
    listItemsText,
    M10_COPY.zeroReportText,
  ];

  const bodyHtml = bodyParagraphsHtml
    .map((paragraph) => `<p style="margin:0 0 16px">${paragraph}</p>`)
    .join("\n");

  const html = renderEmailLayout({
    title: M10_COPY.subject,
    preheader: M10_COPY.preheader,
    panelLabel: M10_COPY.panelLabel,
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m10-hero.jpg"),
    heroAlt: M10_COPY.heroAlt,
    bodyHtml,
    cta: { href: hubUrl, label: M10_COPY.ctaLabel },
  });

  const text = [
    ...bodyParagraphsText,
    "",
    `${M10_COPY.ctaTextLinePrefix}${hubUrl}`,
  ].join("\n");

  return { subject: M10_COPY.subject, html, text };
}