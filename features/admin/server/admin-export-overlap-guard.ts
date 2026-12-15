/**
 * Per-process overlap guard for concurrent exports (AD-86).
 * Not durable across Node instances or serverless replicas.
 */
const activeKeys = new Set<string>();

export function exportOverlapKey(actorId: string, kind: "workshops" | "summary"): string {
  return `${actorId}:${kind}`;
}

export type OverlapGuardResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: "overlap" };

export async function withExportOverlapGuard<T>(
  key: string,
  run: () => Promise<T>,
): Promise<OverlapGuardResult<T>> {
  if (activeKeys.has(key)) {
    return { ok: false, reason: "overlap" };
  }
  activeKeys.add(key);
  try {
    const value = await run();
    return { ok: true, value };
  } finally {
    activeKeys.delete(key);
  }
}

/** Test-only: reset in-memory locks between cases. */
export function resetExportOverlapGuardForTests(): void {
  activeKeys.clear();
}