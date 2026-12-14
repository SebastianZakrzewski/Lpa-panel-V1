/** Error path: clear token once; avoid calling Turnstile reset in a tight loop. */
export function createTurnstileErrorHandler(resetTurnstile: () => void) {
  let resetInFlight = false;

  return {
    onError() {
      if (resetInFlight) {
        return;
      }
      resetInFlight = true;
      resetTurnstile();
      queueMicrotask(() => {
        resetInFlight = false;
      });
    },
    onExpired() {
      resetTurnstile();
    },
  };
}