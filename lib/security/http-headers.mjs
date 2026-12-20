/**
 * Shared HTTP security header builders for Next.js `headers()` and unit tests.
 *
 * @typedef {Object} SupabaseOrigins
 * @property {string | null} httpOrigin
 * @property {string | null} wsOrigin
 *
 * @typedef {Object} BuildSecurityHeadersInput
 * @property {string} [nodeEnv]
 * @property {string | null | undefined} [supabaseUrl]
 *
 * @typedef {{ key: string, value: string }} HeaderEntry
 */

const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

/**
 * @param {string | null | undefined} rawUrl
 * @returns {SupabaseOrigins}
 */
export function resolveSupabaseOrigins(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { httpOrigin: null, wsOrigin: null };
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { httpOrigin: null, wsOrigin: null };
  }
  try {
    const parsed = new URL(trimmed);
    const httpOrigin = parsed.origin;
    const wsProtocol = parsed.protocol === "https:" ? "wss:" : "ws:";
    const wsOrigin = `${wsProtocol}//${parsed.host}`;
    return { httpOrigin, wsOrigin };
  } catch {
    return { httpOrigin: null, wsOrigin: null };
  }
}

/**
 * @param {Iterable<string | null | undefined>} parts
 * @returns {string[]}
 */
function dedupeDirectiveSources(parts) {
  /** @type {string[]} */
  const seen = [];
  /** @type {Set<string>} */
  const set = new Set();
  for (const part of parts) {
    if (!part) {
      continue;
    }
    const token = part.trim();
    if (!token || set.has(token)) {
      continue;
    }
    set.add(token);
    seen.push(token);
  }
  return seen;
}

/**
 * @param {BuildSecurityHeadersInput} input
 * @returns {string}
 */
export function buildContentSecurityPolicy(input = {}) {
  const nodeEnv = input.nodeEnv ?? process.env.NODE_ENV ?? "production";
  const { httpOrigin, wsOrigin } = resolveSupabaseOrigins(input.supabaseUrl);

  const scriptSrc = dedupeDirectiveSources([
    "'self'",
    "'unsafe-inline'",
    nodeEnv !== "production" ? "'unsafe-eval'" : null,
    TURNSTILE_ORIGIN,
  ]);

  const imgSrc = dedupeDirectiveSources([
    "'self'",
    "data:",
    "blob:",
    "https://*.supabase.co",
    httpOrigin,
  ]);

  const connectSrc = dedupeDirectiveSources([
    "'self'",
    "https://*.supabase.co",
    "wss://*.supabase.co",
    TURNSTILE_ORIGIN,
    httpOrigin,
    wsOrigin,
  ]);

  const formAction = dedupeDirectiveSources(["'self'", httpOrigin]);

  const directives = [
    `default-src 'self'`,
    `script-src ${scriptSrc.join(" ")}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src ${imgSrc.join(" ")}`,
    `font-src 'self' data:`,
    `connect-src ${connectSrc.join(" ")}`,
    `frame-src 'self' ${TURNSTILE_ORIGIN}`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action ${formAction.join(" ")}`,
    `frame-ancestors 'none'`,
  ];

  return directives.join("; ");
}

/**
 * @param {BuildSecurityHeadersInput} input
 * @returns {HeaderEntry[]}
 */
export function buildPathSecurityHeaders(input = {}) {
  return [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy(input),
    },
  ];
}

/**
 * @param {BuildSecurityHeadersInput} input
 * @returns {Promise<Array<{ source: string, headers: HeaderEntry[] }>>}
 */
export async function buildNextHeadersConfig(input = {}) {
  return [
    {
      source: "/images/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/email/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=604800, stale-while-revalidate=86400",
        },
      ],
    },
    {
      source: "/:path*",
      headers: buildPathSecurityHeaders(input),
    },
  ];
}