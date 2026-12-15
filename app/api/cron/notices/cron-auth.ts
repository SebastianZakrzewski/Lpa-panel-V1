import { timingSafeEqual } from "node:crypto";

export function isReminderCronEnabled(): boolean {
  if (process.env.CI === "true") {
    return false;
  }
  return process.env.VERCEL_ENV === "production";
}

export function verifyCronSecret(provided: string | null | undefined): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || provided === null || provided === undefined) {
    return false;
  }
  const expected = Buffer.from(secret, "utf8");
  const actual = Buffer.from(provided, "utf8");
  if (expected.length !== actual.length) {
    return false;
  }
  return timingSafeEqual(expected, actual);
}

export function readBearerToken(authorization: string | null): string | null {
  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }
  const token = authorization.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}