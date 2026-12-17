const DEFAULT_SITE_URL = "http://127.0.0.1:3000";

export function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return DEFAULT_SITE_URL;
  }
  try {
    return new URL(raw).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function buildAuthConfirmRedirectUrl(): string {
  return `${resolveSiteUrl()}/auth/confirm`;
}

export function buildAuthRecoveryRedirectUrl(): string {
  const base = buildAuthConfirmRedirectUrl();
  return `${base}?flow=recovery`;
}