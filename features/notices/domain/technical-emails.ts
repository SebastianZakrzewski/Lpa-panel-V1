/** Comma-separated technical inboxes excluded from trainer mail (AD-69). Lowercase compare. */
export function parseTechnicalEmails(raw: string | undefined): Set<string> {
  if (!raw?.trim()) {
    return new Set();
  }
  return new Set(
    raw
      .split(",")
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isTechnicalEmail(email: string, technical: Set<string>): boolean {
  return technical.has(email.trim().toLowerCase());
}