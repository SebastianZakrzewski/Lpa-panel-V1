/** Cloudflare Turnstile test site key (always passes). Used only in local/CI when explicitly configured. */
export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

export function isTurnstileDisabled(): boolean {
  return process.env.NEXT_PUBLIC_TURNSTILE_DISABLED === "true";
}

export function resolveTurnstileSiteKey(): string {
  if (isTurnstileDisabled()) {
    return TURNSTILE_TEST_SITE_KEY;
  }
  const configured = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  if (!configured) {
    throw new Error("NEXT_PUBLIC_TURNSTILE_SITE_KEY is required when Turnstile is enabled.");
  }
  return configured;
}

export function isTurnstileConfigured(): boolean {
  if (isTurnstileDisabled()) {
    return true;
  }
  return Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim());
}