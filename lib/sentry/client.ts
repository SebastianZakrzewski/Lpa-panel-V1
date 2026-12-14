import { createSentryBeforeSend as buildScrubBeforeSend, scrubEvent } from "./scrub";

type BeforeSend = (event: { extra?: Record<string, unknown> }) => unknown;

/**
 * Production Sentry (E01-REQ-53) is deferred to the owner integrations phase.
 * The real @sentry/nextjs adapter MUST wire `createSentryBeforeSend()` in beforeSend (AD-37).
 */
export function createSentryBeforeSend(): BeforeSend {
  return buildScrubBeforeSend();
}

export { scrubEvent };

export function captureExceptionNoop(_error: unknown): void {
  // No-op until owner pins @sentry/nextjs after integration branch wiring.
}