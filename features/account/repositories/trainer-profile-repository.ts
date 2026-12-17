import type { SupabaseClient } from "@supabase/supabase-js";

import type { SettlementKind, TrainerProfilePatch } from "@/features/account/domain/company-profile";
import type { Database } from "@/lib/supabase/database.types";

const PROFILE_PHOTO_BUCKET = "lpa-profile-photos";

export type TrainerCompanyRow = {
  email: string | null;
  firstName: string;
  lastName: string;
  phone: string | null;
  billingEmail: string | null;
  settlementKind: SettlementKind | null;
  companyName: string | null;
  companyTaxId: string | null;
  companyAddress: string | null;
  companyPhone: string | null;
  avatarUrl: string | null;
};

type LpaClient = SupabaseClient<Database, "lpa">;

export async function readOwnTrainerFirstName(
  client: LpaClient,
  userId: string,
): Promise<string | null> {
  const { data, error } = await client
    .from("trainers")
    .select("first_name")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data?.first_name ?? null;
}

export async function readOwnTrainerCompany(
  client: LpaClient,
  userId: string,
): Promise<TrainerCompanyRow | null> {
  const { data, error } = await client
    .from("trainers")
    .select(
      "email, first_name, last_name, phone, billing_email, settlement_kind, company_name, company_tax_id, company_address, company_phone, avatar_object_key",
    )
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    return null;
  }
  return {
    email: data.email,
    firstName: data.first_name,
    lastName: data.last_name,
    phone: data.phone ?? data.company_phone,
    billingEmail: data.billing_email,
    settlementKind:
      data.settlement_kind === "invoice" || data.settlement_kind === "contract"
        ? data.settlement_kind
        : null,
    companyName: data.company_name,
    companyTaxId: data.company_tax_id,
    companyAddress: data.company_address,
    companyPhone: data.company_phone,
    avatarUrl: await signedAvatarUrl(client, data.avatar_object_key),
  };
}

export async function readTrainerMenuIdentity(
  client: LpaClient,
  userId: string,
): Promise<{ displayName: string | null; avatarUrl: string | null }> {
  const { data, error } = await client
    .from("trainers")
    .select("first_name, last_name, avatar_object_key")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return { displayName: null, avatarUrl: null };
  }
  const displayName = `${data.first_name} ${data.last_name}`.trim() || null;
  return {
    displayName,
    avatarUrl: await signedAvatarUrl(client, data.avatar_object_key),
  };
}

async function signedAvatarUrl(client: LpaClient, objectKey: string | null): Promise<string | null> {
  if (!objectKey) {
    return null;
  }
  const signed = await client.storage.from(PROFILE_PHOTO_BUCKET).createSignedUrl(objectKey, 60 * 60);
  return signed.data?.signedUrl ?? null;
}

export async function writeOwnTrainerCompany(
  client: LpaClient,
  userId: string,
  patch: {
    companyName?: string | null;
    companyTaxId?: string | null;
    companyAddress?: string | null;
    companyPhone?: string | null;
  } & Partial<TrainerProfilePatch>,
): Promise<void> {
  const update: Database["lpa"]["Tables"]["trainers"]["Update"] = {};
  if (patch.companyName !== undefined) {
    update.company_name = patch.companyName;
  }
  if (patch.companyTaxId !== undefined) {
    update.company_tax_id = patch.companyTaxId;
  }
  if (patch.companyAddress !== undefined) {
    update.company_address = patch.companyAddress;
  }
  if (patch.companyPhone !== undefined) {
    update.company_phone = patch.companyPhone;
  }
  if (patch.settlementKind) {
    update.first_name = patch.firstName ?? "";
    update.last_name = patch.lastName ?? "";
    update.phone = patch.phone ?? null;
    update.billing_email = patch.billingEmail ?? null;
    update.settlement_kind = patch.settlementKind;
    update.company_phone = patch.phone ?? null;
  }
  const { data, error } = await client
    .from("trainers")
    .update(update)
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw error;
  }
  if (!data) {
    throw new Error("trainer profile row was not updated");
  }
}

export async function writeOwnTrainerAvatar(
  client: LpaClient,
  userId: string,
  file: { bytes: Uint8Array; contentType: string },
): Promise<string> {
  const objectKey = `${userId}/avatar`;
  const payload = file.bytes.buffer.slice(
    file.bytes.byteOffset,
    file.bytes.byteOffset + file.bytes.byteLength,
  ) as ArrayBuffer;
  const uploaded = await client.storage.from(PROFILE_PHOTO_BUCKET).upload(
    objectKey,
    new Blob([payload], { type: file.contentType }),
    {
      contentType: file.contentType,
      upsert: true,
    },
  );
  if (uploaded.error) {
    throw uploaded.error;
  }

  const { error } = await client
    .from("trainers")
    .update({ avatar_object_key: objectKey })
    .eq("id", userId);
  if (error) {
    throw error;
  }

  const signed = await signedAvatarUrl(client, objectKey);
  if (!signed) {
    throw new Error("profile photo url was not created");
  }
  return signed;
}