/**
 * Injectable clock for month classification (E04-REQ-03).
 * Playwright sets LPA_CLASSIFIER_NOW_ISO so e2e deep-links match server timing without live Warsaw in specs.
 */
export function classifierNow(): Date {
  const raw = process.env.LPA_CLASSIFIER_NOW_ISO?.trim();
  if (raw) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}