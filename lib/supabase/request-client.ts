import { cache } from "react";

import { createServerSupabaseClient } from "@/lib/supabase/server";

/** One Supabase server client per React request (SSR cache). */
export const getRequestServerSupabaseClient = cache(createServerSupabaseClient);