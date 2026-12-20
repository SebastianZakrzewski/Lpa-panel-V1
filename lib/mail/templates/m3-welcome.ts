import { escapeHtml, formatTrainerGreeting } from "@/lib/mail/escape-html";
import {
  buildEmailHeroUrl,
  renderEmailLayout,
} from "@/lib/mail/render-email-layout";

export type RenderM3WelcomeMailParams = {
  siteUrl: string;
  firstName?: string | null;
};

function renderGreetingHtml(firstName?: string | null): string {
  const trimmed = firstName?.trim();
  if (trimmed) {
    return `<p style="margin:0 0 16px">Cześć, ${escapeHtml(trimmed)}!</p>`;
  }
  return `<p style="margin:0 0 16px">Cześć!</p>`;
}

export function renderM3WelcomeMail(params: RenderM3WelcomeMailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const subject = "Witaj w Panelu Trenera LPA!";
  const preheader =
    "Twoje konto jest aktywne. Sprawdź, od czego zacząć i kiedy złożyć pierwszy raport.";
  const heading = "Witaj w Panelu Trenera LPA!";
  const greetingText = formatTrainerGreeting(params.firstName);
  const companyUrl = `${params.siteUrl.replace(/\/+$/, "")}/company`;

  const bodyHtml = `${renderGreetingHtml(params.firstName)}
<p style="margin:0 0 20px">Twoje konto w Panelu Trenera Life Plan Academy jest już aktywne. Oto trzy rzeczy, o których warto pamiętać na start.</p>
<ol style="margin:0 0 24px;padding-left:22px;color:#073653">
<li style="padding-left:5px;margin-bottom:12px">Uzupełnij dane w zakładce <strong>Profil</strong>.</li>
<li style="padding-left:5px;margin-bottom:12px">Dodaj <strong>placówki</strong>, w których prowadzisz zajęcia.</li>
<li style="padding-left:5px">Złóż raport za każdy miesiąc <strong>do 5. dnia kolejnego miesiąca</strong>. Jeśli w danym miesiącu nie było warsztatów, złóż raport zerowy.</li>
</ol>`;

  const html = renderEmailLayout({
    title: subject,
    preheader,
    panelLabel: "Panel Trenera",
    heroUrl: buildEmailHeroUrl(params.siteUrl, "m3-hero.jpg"),
    heading,
    bodyHtml,
    cta: { href: companyUrl, label: "Przejdź do panelu" },
  });

  const text = [
    heading,
    "",
    greetingText,
    "Twoje konto w Panelu Trenera Life Plan Academy jest już aktywne. Oto trzy rzeczy, o których warto pamiętać na start.",
    "",
    "1. Uzupełnij dane w zakładce Profil.",
    "2. Dodaj placówki, w których prowadzisz zajęcia.",
    "3. Złóż raport za każdy miesiąc do 5. dnia kolejnego miesiąca. Jeśli w danym miesiącu nie było warsztatów, złóż raport zerowy.",
    "",
    `Przejdź do panelu: ${companyUrl}`,
  ].join("\n");

  return { subject, html, text };
}