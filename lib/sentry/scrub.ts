const SENSITIVE_SEGMENTS = new Set([
  "email",
  "mail",
  "street",
  "address",
  "phone",
  "nip",
  "taxid",
  "form",
  "body",
  "rate",
  "amount",
  "grosz",
]);

const EMAIL_IN_TEXT = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  if (/taxid|tax_id|^nip$/.test(lower)) {
    return true;
  }
  const parts = key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[^a-z0-9]+/i)
    .filter(Boolean)
    .map((part) => part.toLowerCase());
  return parts.some((part) => SENSITIVE_SEGMENTS.has(part));
}

export function scrubFreeText(value: string): string {
  return value.replace(EMAIL_IN_TEXT, "[Filtered]");
}

export function scrubSensitiveValue(key: string, value: unknown): unknown {
  if (isSensitiveKey(key)) {
    return "[Filtered]";
  }
  return scrubDeep(value, 0);
}

const MAX_DEPTH = 24;

export function scrubDeep(value: unknown, depth: number): unknown {
  if (depth > MAX_DEPTH) {
    return "[Filtered]";
  }
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === "string") {
    return scrubFreeText(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => scrubDeep(item, depth + 1));
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(record)) {
      out[key] = isSensitiveKey(key) ? "[Filtered]" : scrubDeep(nested, depth + 1);
    }
    return out;
  }
  return value;
}

type ScrubbableEvent = {
  extra?: Record<string, unknown>;
  contexts?: Record<string, unknown>;
  user?: Record<string, unknown>;
  request?: Record<string, unknown>;
  breadcrumbs?: Array<Record<string, unknown>>;
  tags?: Record<string, unknown>;
  exception?: Record<string, unknown>;
  message?: string;
};

export function scrubEvent<T extends ScrubbableEvent>(event: T): T {
  const next = { ...event };
  if (next.extra) {
    next.extra = scrubDeep(next.extra, 0) as Record<string, unknown>;
  }
  if (next.contexts) {
    next.contexts = scrubDeep(next.contexts, 0) as Record<string, unknown>;
  }
  if (next.user) {
    next.user = scrubDeep(next.user, 0) as Record<string, unknown>;
  }
  if (next.request) {
    next.request = scrubDeep(next.request, 0) as Record<string, unknown>;
  }
  if (next.breadcrumbs) {
    next.breadcrumbs = next.breadcrumbs.map((crumb) => scrubDeep(crumb, 0)) as Array<
      Record<string, unknown>
    >;
  }
  if (next.tags) {
    next.tags = scrubDeep(next.tags, 0) as Record<string, unknown>;
  }
  if (next.exception) {
    next.exception = scrubDeep(next.exception, 0) as Record<string, unknown>;
  }
  if (typeof next.message === "string") {
    next.message = scrubFreeText(next.message);
  }
  return next;
}

/** Contract for the real Sentry adapter: always run before send (AD-37). */
export function createSentryBeforeSend<T extends ScrubbableEvent>() {
  return (event: T): T => scrubEvent(event);
}