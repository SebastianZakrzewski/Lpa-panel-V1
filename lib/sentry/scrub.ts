const SENSITIVE_KEYS =
  /email|e-?mail|street|phone|nip|tax.?id|form|body|rate|amount|grosz/i;

export function scrubSensitiveValue(key: string, value: unknown): unknown {
  if (SENSITIVE_KEYS.test(key)) {
    return "[Filtered]";
  }
  return value;
}

export function scrubEvent<T extends { extra?: Record<string, unknown>; contexts?: Record<string, unknown> }>(
  event: T,
): T {
  const next = { ...event };
  if (next.extra) {
    const extra: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(next.extra)) {
      extra[key] = scrubSensitiveValue(key, value);
    }
    next.extra = extra;
  }
  return next;
}