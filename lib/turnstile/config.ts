/** Cloudflare Turnstile test site key (always passes). */
export const TURNSTILE_TEST_SITE_KEY =
  "1x00000000000000000000AA";

export function resolveTurnstileSiteKey(): string {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? TURNSTILE_TEST_SITE_KEY;
}

export function isTurnstileDisabled(): boolean {
  return process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true";
}