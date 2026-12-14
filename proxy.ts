import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/** Optimistic cookie redirect only (AD-1 / spine). Business rules live in actions. */
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png).*)"],
};