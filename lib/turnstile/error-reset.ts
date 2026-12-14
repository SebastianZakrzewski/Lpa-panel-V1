/** Error path: clear token once; avoid calling Turnstile reset in a tight loop until a new token or remount. */
export function createTurnstileErrorHandler(resetTurnstile: () => void) {
  let resetInFlight = false;

  return {
    onError() {
      if (resetInFlight) {
        return;
      }
      resetInFlight = true;
      resetTurnstile();
    },
    onTokenReceived() {
      resetInFlight = false;
    },
    onRemount() {
      resetInFlight = false;
    },
    onExpired() {
      resetTurnstile();
    },
  };
}