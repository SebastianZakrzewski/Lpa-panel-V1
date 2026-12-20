import { escapeHtml } from "@/lib/mail/escape-html";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

export type RenderM9NewTrainerMailParams = {
  siteUrl: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
};

export function m9TrainerDisplayName(params: {
  firstName?: string | null;
  lastName?: string | null;
  email: string;
}): string {
  const parts = [params.firstName, params.lastName]
    .map((part) => (part ?? "").trim())
    .filter((part) => part.length > 0);
  const name = parts.join(" ");
  const email = params.email.trim();
  return name || email;
}

function renderTrainerCard(displayName: string, email: string): string {
  const escapedEmail = escapeHtml(email);
  if (displayName === email.trim()) {
    return `<div style="background:#edf5fa;border-radius:10px;padding:18px;margin:18px 0 24px;color:#073653;font:16px/25px Arial,sans-serif;overflow-wrap:anywhere;word-break:break-word">
<strong style="font-size:18px">${escapedEmail}</strong></div>`;
  }
  return `<div style="background:#edf5fa;border-radius:10px;padding:18px;margin:18px 0 24px;color:#073653;font:16px/25px Arial,sans-serif;overflow-wrap:anywhere;word-break:break-word">
<strong style="font-size:18px">${escapeHtml(displayName)}</strong><br>${escapedEmail}</div>`;
}

export function renderM9NewTrainerMail(params: RenderM9NewTrainerMailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const email = params.email.trim();
  const displayName = m9TrainerDisplayName(params);
  const subject = `Nowy trener w Panelu LPA: ${displayName}`;
  const preheader = "Dane nowego trenera są już dostępne w panelu.";
  const heading = "Nowy trener w Panelu LPA";
  const trainersUrl = `${params.siteUrl.replace(/\/+$/, "")}/admin/trainers`;

  const bodyHtml = `<p style="margin:0 0 8px">Cześć!</p>
<p style="margin:0">Do grona trenerów Life Plan Academy dołączyła nowa osoba.</p>
${renderTrainerCard(displayName, email)}`;

  const html = renderEmailLayout({
    title: subject,
    preheader,
    panelLabel: "Panel Fundacji",
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m9-hero.jpg"),
    heading,
    bodyHtml,
    cta: { href: trainersUrl, label: "Zobacz listę trenerów" },
  });

  const text = [
    heading,
    "",
    "Cześć!",
    "Do grona trenerów Life Plan Academy dołączyła nowa osoba.",
    "",
    displayName === email ? email : `${displayName}\n${email}`,
    "",
    `Zobacz listę trenerów: ${trainersUrl}`,
  ].join("\n");

  return { subject, html, text };
}