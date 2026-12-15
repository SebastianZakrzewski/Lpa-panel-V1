const UNTRUSTED_CLIENT_KEYS = [
  "owner_trainer_id",
  "archived_at",
  "created_at",
] as const;

/** REQ-44: drop client owner/audit keys before strict schema parse. */
export function stripUntrustedFacilitySaveKeys(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return raw;
  }
  const input = { ...(raw as Record<string, unknown>) };
  for (const key of UNTRUSTED_CLIENT_KEYS) {
    delete input[key];
  }
  return input;
}