import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

const BUCKET = "lpa-workshop-files";
export const ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS = 60;

type Client = SupabaseClient<Database>;

export async function createAdminSubmittedFileSignedUrl(
  client: Client,
  objectKey: string,
) {
  return client.storage
    .from(BUCKET)
    .createSignedUrl(objectKey, ADMIN_SIGNED_DOWNLOAD_EXPIRES_SECONDS);
}