import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/supabase/database.types";

const BUCKET = "lpa-workshop-files";
export const SIGNED_UPLOAD_EXPIRES_IN_SECONDS = 60;

type Client = SupabaseClient<Database>;

export async function createWorkshopSignedUploadUrl(client: Client, objectPath: string) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const {
    data: { session },
  } = await client.auth.getSession();

  if (!baseUrl || !anonKey || !session?.access_token) {
    return { data: null as null, error: new Error("missing storage auth") };
  }

  const encoded = `${BUCKET}/${objectPath}`
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  const storageBase = `${baseUrl.replace(/\/$/, "")}/storage/v1`;
  const response = await fetch(`${storageBase}/object/upload/sign/${encoded}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expiresIn: SIGNED_UPLOAD_EXPIRES_IN_SECONDS }),
  });

  if (!response.ok) {
    return { data: null, error: new Error(`signed upload failed: ${response.status}`) };
  }

  const payload = (await response.json()) as { url: string };
  const signedUrl = new URL(`${storageBase}${payload.url}`).toString();
  return { data: { signedUrl, path: objectPath }, error: null };
}