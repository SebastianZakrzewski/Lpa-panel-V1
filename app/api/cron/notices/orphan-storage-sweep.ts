import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

const BUCKET = "lpa-workshop-files" as const;
const MAX_DELETES_PER_PASS = 200;
const ORPHAN_MIN_AGE_MS = 24 * 60 * 60 * 1000;

type LpaClient = SupabaseClient<Database, "lpa">;

export function isOlderThan24Hours(createdAt: string, now: Date): boolean {
  return now.getTime() - Date.parse(createdAt) >= ORPHAN_MIN_AGE_MS;
}

export async function loadReferencedObjectKeys(client: LpaClient): Promise<Set<string>> {
  const { data, error } = await client.from("workshop_documents").select("object_key");
  if (error) {
    throw error;
  }
  return new Set((data ?? []).map((row) => row.object_key));
}

type ListItem = {
  name: string;
  id: string | null;
  created_at?: string;
};

export async function sweepOrphanWorkshopFiles(
  client: LpaClient,
  now: Date,
): Promise<{ deleted: number; scanned: number }> {
  const referenced = await loadReferencedObjectKeys(client);
  const storage = client.storage.from(BUCKET);
  let deleted = 0;
  let scanned = 0;

  const visitPrefix = async (prefix: string): Promise<void> => {
    if (deleted >= MAX_DELETES_PER_PASS) {
      return;
    }
    let offset = 0;
    const pageSize = 100;
    while (deleted < MAX_DELETES_PER_PASS) {
      const { data, error } = await storage.list(prefix, {
        limit: pageSize,
        offset,
        sortBy: { column: "created_at", order: "asc" },
      });
      if (error) {
        throw error;
      }
      const entries = (data ?? []) as ListItem[];
      if (entries.length === 0) {
        break;
      }
      for (const entry of entries) {
        if (deleted >= MAX_DELETES_PER_PASS) {
          return;
        }
        const path = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.id === null) {
          await visitPrefix(path);
          continue;
        }
        scanned += 1;
        if (referenced.has(path)) {
          continue;
        }
        if (!entry.created_at || !isOlderThan24Hours(entry.created_at, now)) {
          continue;
        }
        const { error: removeError } = await storage.remove([path]);
        if (removeError) {
          throw removeError;
        }
        deleted += 1;
      }
      if (entries.length < pageSize) {
        break;
      }
      offset += entries.length;
    }
  };

  await visitPrefix("");
  return { deleted, scanned };
}