import { after } from "next/server";

function isOutsideAfterRequestScope(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const message = error.message.toLowerCase();
  return (
    message.includes("after") &&
    (message.includes("request") || message.includes("static generation"))
  );
}

/** Runs work after the response when inside a Next.js request; otherwise fire-and-forget. */
export function scheduleAfterResponse(fn: () => void | Promise<void>): void {
  const run = (): void => {
    void Promise.resolve(fn()).catch((error: unknown) => {
      const kind = error instanceof Error ? error.name : "Error";
      console.log(JSON.stringify({ scheduleAfterResponseFailed: kind }));
    });
  };

  try {
    after(() => {
      run();
    });
  } catch (error) {
    if (isOutsideAfterRequestScope(error)) {
      run();
      return;
    }
    throw error;
  }
}