import type { User } from "@supabase/supabase-js";

export type TrainerShellAccount = {
  email: string;
  displayName: string;
  initials: string;
  avatarUrl?: string | null;
};

export function trainerShellAccountFromUser(user: User): TrainerShellAccount {
  const email = user.email ?? "";
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const displayName =
    (typeof meta?.full_name === "string" && meta.full_name.trim()) ||
    (typeof meta?.name === "string" && meta.name.trim()) ||
    (email.includes("@") ? email.split("@")[0] : "") ||
    "Trener";

  return {
    email,
    displayName,
    initials: initialsFromDisplayName(displayName),
  };
}

export function trainerShellAccountFromProfile(input: {
  email: string;
  displayName: string;
  avatarUrl?: string | null;
}): TrainerShellAccount {
  return {
    email: input.email,
    displayName: input.displayName,
    initials: initialsFromDisplayName(input.displayName),
    avatarUrl: input.avatarUrl ?? null,
  };
}

function initialsFromDisplayName(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0]?.[0] ?? "";
    const second = parts[1]?.[0] ?? "";
    return `${first}${second}`.toLocaleUpperCase("pl-PL");
  }
  return displayName.slice(0, 2).toLocaleUpperCase("pl-PL");
}