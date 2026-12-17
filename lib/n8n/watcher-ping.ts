export const REMINDER_CRON_JOB_NAME = "reminder-cron" as const;
export const NIGHTLY_BACKUP_JOB_NAME = "nightly-backup" as const;

export type WatcherJobName = typeof REMINDER_CRON_JOB_NAME | typeof NIGHTLY_BACKUP_JOB_NAME;

export interface WatcherPing {
  ping(jobName: WatcherJobName): Promise<void>;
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