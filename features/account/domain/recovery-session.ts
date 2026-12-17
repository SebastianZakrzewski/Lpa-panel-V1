const RECOVERY_AUTH_METHODS = new Set(["otp", "recovery"]);

type AmrEntry = { method?: string };

/**
 * Password reset is allowed only after a recovery / OTP exchange (NB7), not a normal sign-in session.
 */
export function hasRecoveryAuthenticationMethod(
  claims: { amr?: unknown } | null | undefined,
): boolean {
  const amr = claims?.amr;
  if (!Array.isArray(amr)) {
    return false;
  }
  return amr.some((entry) => {
    if (!entry || typeof entry !== "object") {
      return false;
    }
    const method = (entry as AmrEntry).method;
    return typeof method === "string" && RECOVERY_AUTH_METHODS.has(method);
  });
}