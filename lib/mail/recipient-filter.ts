/**
 * Excludes addresses that must not receive automated trainer mail.
 */
export function isExcludedAutomatedEmail(
  email: string | null | undefined,
  technicalEmails: ReadonlySet<string>,
): boolean {
  if (email == null || email.trim() === "") {
    return true;
  }
  const normalized = email.trim().toLowerCase();
  if (technicalEmails.has(normalized)) {
    return true;
  }
  if (normalized.endsWith("@example.com")) {
    return true;
  }
  const at = normalized.lastIndexOf("@");
  if (at === -1) {
    return true;
  }
  const domain = normalized.slice(at + 1);
  if (domain === "invalid" || domain.endsWith(".invalid")) {
    return true;
  }
  return false;
}