import type { WatcherPing } from "./watcher-ping";

export function createFakeWatcherPing(): WatcherPing & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    async ping(jobName) {
      calls.push(jobName);
    },
  };
}