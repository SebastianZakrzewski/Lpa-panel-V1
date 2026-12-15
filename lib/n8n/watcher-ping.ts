export const REMINDER_CRON_JOB_NAME = "reminder-cron" as const;

export interface WatcherPing {
  ping(jobName: typeof REMINDER_CRON_JOB_NAME): Promise<void>;
}

export function createHttpWatcherPing(webhookUrl: string): WatcherPing {
  return {
    async ping(jobName) {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "content-type": "text/plain; charset=utf-8" },
        body: jobName,
      });
      if (!res.ok) {
        throw new Error(`n8n ping failed: ${res.status}`);
      }
    },
  };
}