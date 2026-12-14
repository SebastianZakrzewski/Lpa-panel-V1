import { NextResponse } from "next/server";
import { describe, expect, it } from "vitest";

import { copyResponseCookies } from "@/lib/supabase/copy-response-cookies";

function setCookieHeaderLines(response: NextResponse): string[] {
  const headers = response.headers.getSetCookie?.() ?? [];
  if (headers.length > 0) {
    return headers;
  }
  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
}

describe("copyResponseCookies", () => {
  it("preserves HttpOnly, Secure, SameSite, Path, and Max-Age on redirect", () => {
    const from = NextResponse.next();
    from.cookies.set({
      name: "sb-access-token",
      value: "token-value",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 3600,
    });

    const redirect = NextResponse.redirect("http://127.0.0.1:3000/login");
    copyResponseCookies(from, redirect);

    const header = setCookieHeaderLines(redirect).join("; ");
    expect(header).toContain("sb-access-token=token-value");
    expect(header).toMatch(/HttpOnly/i);
    expect(header).toMatch(/Secure/i);
    expect(header).toMatch(/SameSite=Lax/i);
    expect(header).toMatch(/Path=\//i);
    expect(header).toMatch(/Max-Age=3600/i);
    expect(header).not.toMatch(/Domain=/i);
  });

  it("preserves Max-Age=0 when clearing a session cookie", () => {
    const from = NextResponse.next();
    from.cookies.set({
      name: "sb-refresh-token",
      value: "",
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    const redirect = NextResponse.redirect("http://127.0.0.1:3000/months");
    copyResponseCookies(from, redirect);

    const header = setCookieHeaderLines(redirect).join("; ");
    expect(header).toMatch(/Max-Age=0/i);
    expect(header).toMatch(/HttpOnly/i);
  });
});