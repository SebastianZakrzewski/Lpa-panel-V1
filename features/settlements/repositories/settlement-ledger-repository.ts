import type { SupabaseClient } from "@supabase/supabase-js";

import type { SettlementLineInput } from "@/features/settlements/domain/settlement-ledger";
import { mapOrganizerToModel } from "@/features/report/domain/workshop-report";
import type { Database } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database, "lpa">;

type WorkshopEmbed = {
  organizer: string | null;
  own_pricing: string | null;
  delivery_date: string | null;
  delivery_end_date: string | null;
  facilities: { name: string | null; city: string | null } | { name: string | null; city: string | null }[] | null;
};

type ItemRow = {
  id: string;
  status: string;
  current_version: number;
  workshops: WorkshopEmbed | WorkshopEmbed[] | null;
};

const ITEM_SELECT = `
  id,
  status,
  current_version,
  workshops (
    organizer,
    own_pricing,
    delivery_date,
    delivery_end_date,
    facilities ( name, city )
  )
`;

function one<T>(value: T | T[] | null): T | null {
  if (value === null) {
    return null;
  }
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function facilitySettlementLabel(name: string | null, city: string | null): string {
  const place = name?.trim() ?? "";
  const town = city?.trim() ?? "";
  if (place && town) {
    return `${place} – ${town}`;
  }
  return place || town || "—";
}

export async function listTrainerSettlementLines(
  client: Client,
  trainerId: string,
): Promise<{ lines: SettlementLineInput[]; error: boolean }> {
  const { data, error } = await client
    .from("settlement_items")
    .select(ITEM_SELECT)
    .eq("trainer_id", trainerId);

  if (error || !data) {
    return { lines: [], error: true };
  }

  const items = data as unknown as ItemRow[];
  if (items.length === 0) {
    return { lines: [], error: false };
  }

  const { data: versions, error: versionError } = await client
    .from("settlement_item_versions")
    .select("item_id, version, basis, direction, quantity, rate_grosz, amount_grosz")
    .in(
      "item_id",
      items.map((item) => item.id),
    );

  if (versionError || !versions) {
    return { lines: [], error: true };
  }

  const versionByItem = new Map<string, (typeof versions)[number]>();
  for (const version of versions) {
    const item = items.find((row) => row.id === version.item_id);
    if (item && version.version === item.current_version) {
      versionByItem.set(version.item_id, version);
    }
  }

  const lines: SettlementLineInput[] = [];
  for (const item of items) {
    const version = versionByItem.get(item.id);
    if (!version) {
      continue;
    }
    const workshop = one(item.workshops);
    const facility = one(workshop?.facilities ?? null);
    lines.push({
      id: item.id,
      facilityLabel: facilitySettlementLabel(facility?.name ?? null, facility?.city ?? null),
      deliveryStart: workshop?.delivery_date ?? null,
      deliveryEnd: workshop?.delivery_end_date ?? null,
      billingModel: mapOrganizerToModel(workshop?.organizer ?? null, workshop?.own_pricing ?? null),
      basis: version.basis,
      direction: version.direction,
      quantity: version.quantity,
      rateGrosz: version.rate_grosz,
      amountGrosz: version.amount_grosz,
      status: item.status,
    });
  }

  lines.sort((left, right) => (right.deliveryStart ?? "").localeCompare(left.deliveryStart ?? ""));
  return { lines, error: false };
}