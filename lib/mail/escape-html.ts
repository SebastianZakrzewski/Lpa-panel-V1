/**
 * Strict HTML entity escaping for mail templates and attributes.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Polish nominative trainer greeting for transactional mail. */
export function formatTrainerGreeting(firstName?: string | null): string {
  const trimmed = firstName?.trim();
  if (trimmed) {
    return `Cześć, ${trimmed}!`;
  }
  return "Cześć!";
}