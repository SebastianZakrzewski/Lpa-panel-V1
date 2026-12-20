import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { sendOnboardingEmailsOnce } from "@/app/api/cron/notices/send-onboarding-emails-once";
import { resolveRoleHomePath } from "@/features/account/domain/role-home";
import { resolveSafeReturnPath } from "@/features/account/domain/safe-return-path";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import { OAUTH_RETURN_PATH_COOKIE } from "@/lib/auth/oauth-return-path-cookie";
import { scheduleAfterResponse } from "@/lib/server/schedule-after-response";
import { resolveSiteUrl } from "@/lib/site-url";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function isGoogleAuthUser(user: {
  identities?: { provider?: string }[] | null;
  app_metadata?: { provider?: string; providers?: string[] } | null;
}): boolean {
  if (user.identities?.some((identity) => identity.provider === "google")) {
    return true;
  }
  if (user.app_metadata?.provider === "google") {
    return true;
  }
  return Boolean(user.app_metadata?.providers?.includes("google"));
}

function readOAuthReturnPathCookie(cookieHeader: string | null): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }
  const prefix = `${OAUTH_RETURN_PATH_COOKIE}=`;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(prefix)) {
      continue;
    }
    const raw = trimmed.slice(prefix.length);
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return undefined;
}

function redirectWithClearedOAuthCookie(siteUrl: string, targetPath: string): NextResponse {
  const response = NextResponse.redirect(`${siteUrl}${targetPath}`);
  response.cookies.set(OAUTH_RETURN_PATH_COOKIE, "", {
    maxAge: 0,
    path: "/",
    sameSite: "lax",
  });
  return response;
}

function redirectOAuthFailure(
  siteUrl: string,
  reason: "oauth_failed" | "oauth_cancelled",
): NextResponse {
  return redirectWithClearedOAuthCookie(siteUrl, `/login?reason=${reason}`);
}

async function failAfterExchange(
  siteUrl: string,
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  reason: "oauth_failed" | "no_access",
): Promise<NextResponse> {
  await supabase.auth.signOut({ scope: "local" });
  return redirectWithClearedOAuthCookie(siteUrl, `/login?reason=${reason}`);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const siteUrl = resolveSiteUrl() || url.origin;

  const oauthError = url.searchParams.get("error");
  if (oauthError === "access_denied") {
    return redirectOAuthFailure(siteUrl, "oauth_cancelled");
  }
  if (oauthError) {
    return redirectOAuthFailure(siteUrl, "oauth_failed");
  }

  const code = url.searchParams.get("code");
  if (!code) {
    return redirectOAuthFailure(siteUrl, "oauth_failed");
  }

  const supabase = await createServerSupabaseClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    return redirectOAuthFailure(siteUrl, "oauth_failed");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return failAfterExchange(siteUrl, supabase, "oauth_failed");
  }

  let { roles, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError) {
    return failAfterExchange(siteUrl, supabase, "oauth_failed");
  }

  let newlyProvisioned = false;
  if (roles.length === 0 && isGoogleAuthUser(user)) {
    const { data: provisionResult, error: provisionError } = await supabase.rpc(
      "provision_google_trainer",
    );
    if (provisionError) {
      return failAfterExchange(siteUrl, supabase, "oauth_failed");
    }
    if (provisionResult === "created") {
      newlyProvisioned = true;
    }

    const refetch = await fetchUserRoles(supabase, user.id);
    if (refetch.error) {
      return failAfterExchange(siteUrl, supabase, "oauth_failed");
    }
    roles = refetch.roles;
  }

  if (roles.length === 0) {
    return failAfterExchange(siteUrl, supabase, "no_access");
  }

  scheduleAfterResponse(() => sendOnboardingEmailsOnce(user.id));

  if (newlyProvisioned) {
    return redirectWithClearedOAuthCookie(siteUrl, "/company");
  }

  const cookieStore = await cookies();
  const fromStore = cookieStore.get(OAUTH_RETURN_PATH_COOKIE)?.value;
  const returnPathCandidate =
    fromStore !== undefined
      ? (() => {
          try {
            return decodeURIComponent(fromStore);
          } catch {
            return fromStore;
          }
        })()
      : readOAuthReturnPathCookie(request.headers.get("cookie"));

  const redirectPath = resolveSafeReturnPath(returnPathCandidate, siteUrl, roles);
  const home = resolveRoleHomePath(roles);
  const target = redirectPath || home || "/login";

  return redirectWithClearedOAuthCookie(siteUrl, target.startsWith("/") ? target : `/${target}`);
}