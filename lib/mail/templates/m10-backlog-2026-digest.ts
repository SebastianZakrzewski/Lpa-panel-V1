import { escapeHtml } from "@/lib/mail/escape-html";
import { formatMonthZa } from "@/lib/mail/polish-month-copy";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";
import {
  trustedStaticMailHtml,
  type TrustedStaticMailHtml,
} from "@/lib/mail/trusted-static-mail-html";

/** Owner-facing copy — swap in a follow-up without changing logic below. */
export const M10_COPY = {
  subject: "Uzupełnij raporty za 2026 rok – Panel Trenera LPA",
  preheader: "Zamykamy rok 2026 — uzupełnij brakujące raporty w Panelu Trenera LPA.",
  heroAlt: "Przypomnienie: raporty za 2026 rok",
  panelLabel: "Panel Trenera",
  greetingBeforeName: "Cześć, ",
  greetingAfterName: "!",
  greetingNoName: "Cześć!",
  introHtml: trustedStaticMailHtml(
    "Zamykamy rok 2026 i chcemy mieć komplet raportów od każdego trenera. W panelu brakuje jeszcze raportów za te miesiące:",
  ),
  introText:
    "Zamykamy rok 2026 i chcemy mieć komplet raportów od każdego trenera. W panelu brakuje jeszcze raportów za te miesiące:",
  zeroReportHtml: trustedStaticMailHtml(
    "Jeśli w którymś z tych miesięcy nie było warsztatów, wystarczy złożyć raport zerowy – to zajmuje mniej niż minutę.",
  ),
  zeroReportText:
    "Jeśli w którymś z tych miesięcy nie było warsztatów, wystarczy złożyć raport zerowy – to zajmuje mniej niż minutę.",
  ctaLabel: "Uzupełnij raporty",
  ctaTextLinePrefix: "Uzupełnij raporty: ",
  afterCtaHtml: trustedStaticMailHtml(
    "Będziemy przypominać co kilka dni, aż wszystkie miesiące zostaną uzupełnione. Dziękujemy!",
  ),
  afterCtaText:
    "Będziemy przypominać co kilka dni, aż wszystkie miesiące zostaną uzupełnione. Dziękujemy!",
  signOff: "Zespół Life Plan Academy",
} as const;

/** Trusted static HTML fragments in {@link M10_COPY} (never user-interpolated). */
type _M10CopyHtmlCheck = Pick<typeof M10_COPY, "introHtml" | "zeroReportHtml" | "afterCtaHtml"> extends {
  introHtml: TrustedStaticMailHtml;
  zeroReportHtml: TrustedStaticMailHtml;
  afterCtaHtml: TrustedStaticMailHtml;
}
  ? true
  : never;
const _m10CopyHtmlCheck: _M10CopyHtmlCheck = true;
void _m10CopyHtmlCheck;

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

function renderAfterCtaHtml(): string {
  const signOff = escapeHtml(M10_COPY.signOff);
  return `<p style="margin:28px 0 0">${M10_COPY.afterCtaHtml}</p>
<p style="margin:16px 0 0">${signOff}</p>`;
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

  const reportsUrl = `${params.siteUrl.replace(/\/+$/, "")}/reports`;

  const bodyHtml = [
    `<p style="margin:0 0 16px">${greetingHtml}</p>`,
    `<p style="margin:0 0 16px">${M10_COPY.introHtml}</p>`,
    `<ul style="margin:0 0 16px;padding-left:20px">${listItemsHtml}</ul>`,
    `<p style="margin:0 0 16px">${M10_COPY.zeroReportHtml}</p>`,
  ].join("\n");

  const bodyParagraphsText = [
    greetingText,
    M10_COPY.introText,
    listItemsText,
    M10_COPY.zeroReportText,
  ];

  const html = renderEmailLayout({
    title: M10_COPY.subject,
    preheader: M10_COPY.preheader,
    panelLabel: M10_COPY.panelLabel,
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m10-hero.jpg"),
    heroAlt: M10_COPY.heroAlt,
    bodyHtml,
    cta: { href: reportsUrl, label: M10_COPY.ctaLabel },
    afterCtaHtml: renderAfterCtaHtml(),
  });

  const text = [
    ...bodyParagraphsText,
    "",
    `${M10_COPY.ctaTextLinePrefix}${reportsUrl}`,
    "",
    M10_COPY.afterCtaText,
    "",
    M10_COPY.signOff,
  ].join("\n");

  return { subject: M10_COPY.subject, html, text };
}
