import { escapeHtml } from "@/lib/mail/escape-html";

export type EmailPanelLabel = "Panel Trenera" | "Panel Fundacji";

export type EmailLayoutCta = {
  href: string;
  label: string;
};

export type RenderEmailLayoutParams = {
  title: string;
  preheader: string;
  panelLabel: EmailPanelLabel;
  heroUrl: string;
  /** Plain-text hero alt; escaped for HTML. Defaults to empty (decorative heroes). */
  heroAlt?: string;
  /** Omit when the hero image carries the headline (e.g. M10). */
  heading?: string;
  bodyHtml: string;
  afterCtaHtml?: string;
  cta?: EmailLayoutCta;
};

export function buildEmailHeroUrl(siteUrl: string, heroFileName: string): string {
  const trimmed = siteUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("siteUrl must be an absolute http(s) URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("siteUrl must be an absolute http(s) URL");
  }
  const base = trimmed.replace(/\/+$/, "");
  const file = heroFileName.replace(/^\/+/, "").trim();
  if (file === "" || file.includes("..") || file.includes("/") || file.includes("\\")) {
    throw new Error("heroFileName must be a plain file name");
  }
  return `${base}/email/${file}`;
}

function renderCtaRow(cta: EmailLayoutCta): string {
  const href = escapeHtml(cta.href);
  const label = escapeHtml(cta.label);
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0">
  <tr>
    <td align="left" bgcolor="#FFC329" style="border-radius:9px">
      <a class="action" href="${href}" style="display:inline-block;background:#FFC329;border-radius:9px;color:#073653;font:bold 16px/20px Arial,sans-serif;text-decoration:none;padding:14px 26px">${label}</a>
    </td>
  </tr>
</table>`;
}

export function renderEmailLayout(params: RenderEmailLayoutParams): string {
  const title = escapeHtml(params.title);
  const preheader = escapeHtml(params.preheader);
  const panelLabel = escapeHtml(params.panelLabel);
  const heroUrl = escapeHtml(params.heroUrl);
  const heroAlt = escapeHtml(params.heroAlt ?? "");
  const afterCta = params.afterCtaHtml ?? "";
  const ctaBlock = params.cta ? renderCtaRow(params.cta) : "";
  const headingBlock =
    params.heading != null && params.heading !== ""
      ? `<h1 style="margin:0 0 18px;font:bold 30px/36px Arial,sans-serif;letter-spacing:-0.8px;color:#073653">${escapeHtml(params.heading)}</h1>\n`
      : "";

  return `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
@media screen and (max-width:620px){
  .wrap{width:100%!important}
  .pad{padding:28px 22px 26px!important}
  h1{font-size:26px!important;line-height:32px!important}
  .action{display:block!important;text-align:center!important}
  .brand{font-size:15px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:#f1f5f7">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f1f5f7" style="background:#f1f5f7">
<tr><td align="center" style="padding:28px 12px">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px">
<tr><td style="padding:20px 24px 0;font:16px Arial,sans-serif" class="brand">
<span style="color:#073f60;font-weight:bold;font-size:16px">Life Plan Academy</span><span style="color:#e6a51a"> • </span><span style="color:#476378;font-size:16px">${panelLabel}</span>
</td></tr>
<tr><td>
<img src="${heroUrl}" width="600" alt="${heroAlt}" style="display:block;width:100%;max-width:600px;height:auto;border:0">
</td></tr>
<tr><td class="pad" style="padding:34px 42px 32px;font:16px/25px Arial,sans-serif;color:#334e60">
${headingBlock}${params.bodyHtml}
${ctaBlock}
${afterCta}
<p style="margin:0;font:13px/20px Arial,sans-serif;color:#526b7a;padding:18px 0 6px">Fundacja Marka Kamińskiego</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}