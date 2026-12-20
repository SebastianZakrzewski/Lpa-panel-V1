import { monthQueryParam } from "@/features/notices/domain/reminder-send-rules";
import { escapeHtml, formatTrainerGreeting } from "@/lib/mail/escape-html";
import { formatMonthZa, formatWarsawSubmittedAt } from "@/lib/mail/polish-month-copy";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

export type M7ReportKind = "workshops" | "zero";

export type RenderM7ReportSubmittedMailParams = {
  periodMonth: string;
  siteUrl: string;
  firstName?: string | null;
  reportKind: M7ReportKind;
  workshopCount: number;
  submittedAt: Date;
};

function reportTypeLine(reportKind: M7ReportKind, workshopCount: number): string {
  if (reportKind === "zero") {
    return "Raport zerowy";
  }
  return `Liczba warsztatów: ${workshopCount}`;
}

export function renderM7ReportSubmittedMail(
  params: RenderM7ReportSubmittedMailParams,
): { subject: string; html: string; text: string } {
  const monthNom = formatMonthZa(params.periodMonth);
  const subject = `Mamy Twój raport za ${monthNom}!`;
  const preheader = "Dziękujemy! Raport został poprawnie złożony.";
  const heading = `Mamy Twój raport za ${monthNom}!`;
  const greetingText = formatTrainerGreeting(params.firstName);
  const greetingHtml = escapeHtml(greetingText);
  const submittedAtWarsaw = formatWarsawSubmittedAt(params.submittedAt);
  const typeLine = reportTypeLine(params.reportKind, params.workshopCount);
  const reportUrl = `${params.siteUrl.replace(/\/+$/, "")}/reports?month=${monthQueryParam(params.periodMonth)}`;

  const summaryCard = `<div style="background:#f1f5f7;border-radius:10px;padding:16px 18px;margin:18px 0 24px;color:#073653;font:16px/24px Arial,sans-serif">
<p style="margin:0 0 8px"><strong>Typ raportu</strong><br>${escapeHtml(typeLine)}</p>
<p style="margin:0"><strong>Data złożenia</strong><br>${escapeHtml(submittedAtWarsaw)}</p></div>`;

  const bodyHtml = `<p style="margin:0 0 16px">${greetingHtml}</p>
<p style="margin:0 0 16px">Twój raport za <strong>${escapeHtml(monthNom)}</strong> został poprawnie złożony. Dziękujemy!</p>
${summaryCard}`;

  const html = renderEmailLayout({
    title: subject,
    preheader,
    panelLabel: "Panel Trenera",
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m7-hero.jpg"),
    heading,
    bodyHtml,
    cta: { href: reportUrl, label: "Zobacz raport" },
  });

  const text = [
    heading,
    "",
    greetingText,
    `Twój raport za ${monthNom} został poprawnie złożony. Dziękujemy!`,
    "",
    `Typ raportu: ${typeLine}`,
    `Data złożenia: ${submittedAtWarsaw}`,
    "",
    `Zobacz raport: ${reportUrl}`,
  ].join("\n");

  return { subject, html, text };
}