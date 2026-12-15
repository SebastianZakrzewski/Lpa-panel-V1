import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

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
  const roleSet = new Set(roles?.map((row) => row.role) ?? []);
  if (roleSet.has("trainer")) {
    return "/months";
  }
  if (roleSet.has("admin")) {
    return "/admin";
  }
  if (roleSet.size === 0) {
    return null;
  }
  return null;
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
  const response = NextResponse.next({ request });
  const supabase = createMiddlewareSupabaseClient(request, response);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAuthRoute =
    path.startsWith("/signup") ||
    path.startsWith("/login") ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/reset-password");

  if (user && isAuthRoute) {
    const home = await resolveAuthenticatedHome(supabase, user.id);
    if (home) {
      return redirectWithSession(request, response, home);
    }
  }

  if (!user && (path.startsWith("/company") || path.startsWith("/months"))) {
    return redirectWithSession(request, response, "/login");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png).*)"],
};