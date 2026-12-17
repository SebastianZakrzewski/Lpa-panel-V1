import { resolveSiteUrl } from "@/lib/site-url";

function collectAllowedOrigins(requestUrl: string): Set<string> {
  const requestOrigin = new URL(requestUrl).origin;
  const allowed = new Set([requestOrigin, resolveSiteUrl()]);
  allowed.add("http://127.0.0.1:3000");
  allowed.add("http://localhost:3000");
  return allowed;
}

/** Reject cross-site sign-out POSTs; allow same-origin HTML form submissions. */
export function isSameOriginBrowserRequest(request: Request): boolean {
  const fetchSite = request.headers.get("Sec-Fetch-Site");
  if (fetchSite === "cross-site") {
    return false;
  }

  const allowedOrigins = collectAllowedOrigins(request.url);
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      return allowedOrigins.has(new URL(origin).origin);
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("Referer");
  if (referer) {
    try {
      return allowedOrigins.has(new URL(referer).origin);
    } catch {
      return false;
    }
  }

  return fetchSite === "same-origin" || fetchSite === "none" || fetchSite === null;
}