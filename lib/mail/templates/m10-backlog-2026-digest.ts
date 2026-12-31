import { escapeHtml, formatTrainerGreeting } from "@/lib/mail/escape-html";
import { formatMonthZa } from "@/lib/mail/polish-month-copy";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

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

const SUBJECT = "Uzupełnij raporty za 2026 rok – Panel Trenera LPA";

export function renderM10Backlog2026DigestMail(params: M10Backlog2026DigestMailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const greetingText = formatTrainerGreeting(params.firstName);
  const greetingHtml = escapeHtml(greetingText);

  const monthLabels = params.missingMonthIsos.map(formatMissingMonthNominativeYear);
  const listItemsHtml = monthLabels
    .map((label) => `<li style="margin:0 0 8px">${escapeHtml(label)}</li>`)
    .join("\n");
  const listItemsText = monthLabels.map((label) => `• ${label}`).join("\n");

  const hubUrl = `${params.siteUrl.replace(/\/+$/, "")}/`;

  const bodyParagraphsHtml = [
    greetingHtml,
    "Panel Trenera LPA wymaga raportu za <strong>każdy miesiąc 2026 roku</strong>. Poniżej lista miesięcy, za które nie mamy jeszcze złożonego raportu:",
    `<ul style="margin:0 0 16px;padding-left:20px">${listItemsHtml}</ul>`,
    "Jeśli w danym miesiącu nie prowadziłeś warsztatów, złóż <strong>raport zerowy</strong>.",
  ];

  const bodyParagraphsText = [
    greetingText,
    "Panel Trenera LPA wymaga raportu za każdy miesiąc 2026 roku. Poniżej lista miesięcy, za które nie mamy jeszcze złożonego raportu:",
    listItemsText,
    "Jeśli w danym miesiącu nie prowadziłeś warsztatów, złóż raport zerowy.",
  ];

  const bodyHtml = bodyParagraphsHtml
    .map((paragraph) => `<p style="margin:0 0 16px">${paragraph}</p>`)
    .join("\n");

  const html = renderEmailLayout({
    title: SUBJECT,
    preheader: "Uzupełnij brakujące raporty za 2026 rok w Panelu Trenera LPA.",
    panelLabel: "Panel Trenera",
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m10-hero.jpg"),
    heroAlt: "Przypomnienie: raporty za 2026 rok",
    bodyHtml,
    cta: { href: hubUrl, label: "Przejdź do panelu" },
  });

  const text = [...bodyParagraphsText, "", `Przejdź do panelu: ${hubUrl}`].join("\n");

  return { subject: SUBJECT, html, text };
}