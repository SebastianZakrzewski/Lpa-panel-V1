import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { isSafeRelativeReturnPath } from "@/lib/auth/is-safe-relative-return-path";

import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { copyResponseCookies } from "@/lib/supabase/copy-response-cookies";
import { createMiddlewareSupabaseClient } from "@/lib/supabase/middleware-client";

async function resolveAuthenticatedHome(
  supabase: ReturnType<typeof createMiddlewareSupabaseClient>,
  userId: string,
): Promise<string | null> {
  const { data: roles, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (error) {
    return null;
  }
  return resolveRoleHomePath(roles ?? []);
}

function redirectWithSession(
  request: NextRequest,
  sessionResponse: NextResponse,
  pathname: string,
): NextResponse {
  const redirect = NextResponse.redirect(new URL(pathname, request.url));
  return copyResponseCookies(sessionResponse, redirect);
}

/** Optimistic cookie redirect only (AD-1 / spine). Business rules live in actions. */
export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  const supabase = createMiddlewareSupabaseClient(request, response);
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  const user =
    !claimsError && typeof userId === "string" && userId.length > 0
      ? { id: userId }
      : null;

  const path = request.nextUrl.pathname;
  const isSignedInAuthBounceRoute =
    path.startsWith("/signup") ||
    path.startsWith("/login") ||
    path.startsWith("/forgot-password");

  if (user && isSignedInAuthBounceRoute) {
    const home = await resolveAuthenticatedHome(supabase, user.id);
    if (home) {
      return redirectWithSession(request, response, home);
    }
  }

  const protectedPagePrefixes = [
    "/company",
    "/months",
    "/reports",
    "/facilities",
    "/pulpit",
    "/settlements",
    "/admin",
  ] as const;
  const isProtectedPage =
    !path.startsWith("/api/") &&
    protectedPagePrefixes.some((prefix) => path.startsWith(prefix));

  if (!user && isProtectedPage) {
    const returnPath = `${path}${request.nextUrl.search}`;
    const loginUrl = new URL("/login", request.url);
    if (isSafeRelativeReturnPath(returnPath)) {
      loginUrl.searchParams.set("returnPath", returnPath);
    }
    return redirectWithSession(
      request,
      response,
      `${loginUrl.pathname}${loginUrl.search}`,
    );
  }

  return response;
}

export const PROXY_MATCHER =
  "/((?!_next/static|_next/image|favicon.ico|icon.png|email/).*)";

/**
 * Mirrors Next.js middleware matcher semantics for unit tests.
 * When this returns false, proxy is not invoked (static/email assets stay public).
 */
export function proxyRunsForPathname(pathname: string): boolean {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return new RegExp(`^${PROXY_MATCHER}$`).test(normalized);
}

// Next.js requires a string literal here (not PROXY_MATCHER); keep in sync with PROXY_MATCHER.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|email/).*)"],
};