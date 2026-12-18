export type SupabaseOrigins = {
  httpOrigin: string | null;
  wsOrigin: string | null;
};

export type BuildSecurityHeadersInput = {
  nodeEnv?: string;
  supabaseUrl?: string | null;
};

export type HeaderEntry = {
  key: string;
  value: string;
};

export function resolveSupabaseOrigins(
  rawUrl: string | null | undefined,
): SupabaseOrigins;

export function buildContentSecurityPolicy(
  input?: BuildSecurityHeadersInput,
): string;

export function buildPathSecurityHeaders(
  input?: BuildSecurityHeadersInput,
): HeaderEntry[];

export function buildNextHeadersConfig(
  input?: BuildSecurityHeadersInput,
): Promise<Array<{ source: string; headers: HeaderEntry[] }>>;