import { escapeHtml } from "@/lib/mail/escape-html";
import { formatMonthZa, formatWarsawAdminSummaryAsOf } from "@/lib/mail/polish-month-copy";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

export type M8MissingTrainer = {
  firstName: string | null;
  lastName: string | null;
  email: string;
};

export type M8AdminSummaryMailParams = {
  periodMonth: string;
  siteUrl: string;
  asOf: Date;
  submittedCount: number;
  totalCount: number;
  missingTrainers: M8MissingTrainer[];
};

function trainerDisplayName(row: M8MissingTrainer): string {
  const parts = [row.firstName, row.lastName]
    .map((part) => (part ?? "").trim())
    .filter((part) => part.length > 0);
  return parts.join(" ");
}

function formatMissingTrainerLine(row: M8MissingTrainer): string {
  const email = row.email.trim();
  const namePart = trainerDisplayName(row);
  const displayName = namePart || "Trener";
  if (displayName === email) {
    return escapeHtml(email);
  }
  return `${escapeHtml(displayName)} · ${escapeHtml(email)}`;
}

function sortMissingTrainers(rows: M8MissingTrainer[]): M8MissingTrainer[] {
  return [...rows].sort((left, right) => {
    const leftLabel = trainerDisplayName(left) || left.email;
    const rightLabel = trainerDisplayName(right) || right.email;
    const byName = leftLabel.localeCompare(rightLabel, "pl");
    if (byName !== 0) {
      return byName;
    }
    return left.email.localeCompare(right.email, "pl");
  });
}

export function renderM8AdminSummaryMail(params: M8AdminSummaryMailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const monthNom = formatMonthZa(params.periodMonth);
  const missingCount = params.missingTrainers.length;
  const sortedMissing = sortMissingTrainers(params.missingTrainers);
  const asOfText = formatWarsawAdminSummaryAsOf(params.asOf);

  const subject = `Podsumowanie raportów LPA za ${monthNom}: ${params.submittedCount}/${params.totalCount} złożonych`;
  const preheader =
    missingCount > 0
      ? `Liczba brakujących raportów po terminie: ${missingCount}.`
      : `Wszyscy aktywni trenerzy złożyli raport za ${monthNom}.`;

  const openingHtml = [
    '<p style="margin:0 0 8px">Cześć!</p>',
    `<p style="margin:0">Minął termin składania raportów za <strong>${escapeHtml(monthNom)}</strong>. Zestawienie obejmuje wszystkich aktywnych trenerów. Stan na ${escapeHtml(asOfText)}.</p>`,
  ].join("\n");

  const kpiBox = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;table-layout:fixed"><tr>
<td valign="top" width="50%" bgcolor="#edf5fa" style="padding:16px;border-radius:10px;color:#073653;font:14px/20px Arial,sans-serif"><strong style="font-size:24px;line-height:32px">${params.submittedCount} z ${params.totalCount}</strong><br>Złożone raporty</td>
<td valign="top" bgcolor="#fff4d5" style="padding:16px;border-radius:10px;color:#073653;font:14px/20px Arial,sans-serif"><strong style="font-size:24px;line-height:32px">${missingCount}</strong><br>Brak raportu</td></tr></table>`;

  const missingBlock =
    missingCount > 0
      ? `<div style="white-space:pre-line;word-break:break-word;overflow-wrap:anywhere;margin:0 0 24px;font:15px/24px Arial,sans-serif;color:#334e60">Trenerzy bez raportu
${sortedMissing.map((row) => formatMissingTrainerLine(row)).join("\n")}</div>`
      : `<p style="margin:0 0 24px">Wszyscy aktywni trenerzy złożyli już raport za <strong>${escapeHtml(monthNom)}</strong>.</p>`;

  const adminUrl = `${params.siteUrl.replace(/\/+$/, "")}/admin`;
  const bodyHtml = `${openingHtml}\n${kpiBox}\n${missingBlock}`;

  const html = renderEmailLayout({
    title: subject,
    preheader,
    panelLabel: "Panel Fundacji",
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m8-hero.jpg"),
    heading: `Raporty za ${monthNom}`,
    bodyHtml,
    cta: { href: adminUrl, label: "Otwórz matrycę raportów" },
  });

  const missingText =
    missingCount > 0
      ? ["Trenerzy bez raportu:", ...sortedMissing.map((row) => {
          const namePart = trainerDisplayName(row);
          const displayName = namePart || "Trener";
          return displayName === row.email ? row.email : `${displayName} · ${row.email}`;
        })].join("\n")
      : `Wszyscy aktywni trenerzy złożyli już raport za ${monthNom}.`;

  const text = [
    `Raporty za ${monthNom}`,
    "",
    "Cześć!",
    `Minął termin składania raportów za ${monthNom}. Zestawienie obejmuje wszystkich aktywnych trenerów. Stan na ${asOfText}.`,
    "",
    `Złożone raporty: ${params.submittedCount} z ${params.totalCount}`,
    `Brak raportu: ${missingCount}`,
    "",
    missingText,
    "",
    `Otwórz matrycę raportów: ${adminUrl}`,
  ].join("\n");

  return { subject, html, text };
}