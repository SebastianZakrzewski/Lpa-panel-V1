import { scrubEvent } from "./scrub";

type BeforeSend = (event: { extra?: Record<string, unknown> }) => unknown;

/** Production wires @sentry/nextjs when a Next 16–compatible pin exists; scrub runs in beforeSend. */
export function createSentryBeforeSend(): BeforeSend {
  return (event) => scrubEvent(event);
}

export function captureExceptionNoop(_error: unknown): void {
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    // Owner enables Sentry in production; local/CI stays no-op without a compatible SDK pin.
  }
}