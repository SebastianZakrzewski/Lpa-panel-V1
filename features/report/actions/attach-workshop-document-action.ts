"use server";

import type { ActionResult } from "@/features/account/domain/action-result";
import { hasTrainerAccess } from "@/features/account/domain/app-role";
import { fetchUserRoles } from "@/features/account/repositories/user-roles-repository";
import {
  FILE_TYPE_MESSAGE,
  NOT_FOUND_MESSAGE,
} from "@/features/report/domain/report-messages";
import {
  callReplaceWorkshopDocument,
  fetchWorkshopDocument,
} from "@/features/report/repositories/workshops-repository";
import { revalidateTrainerSurfaces } from "@/lib/cache/revalidate-trainer-surfaces";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { z } from "zod";

const MAX_BYTES = 10_485_760;

const schema = z
  .object({
    workshopId: z.string().uuid(),
    objectKey: z.string().min(1),
    originalName: z.string().min(1),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive().max(MAX_BYTES),
    replaceExisting: z.boolean().optional(),
  })
  .strict();

function allowedMime(mime: string, bytes: Uint8Array): boolean {
  if (mime === "application/pdf") {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  return false;
}

export type AttachDocumentSuccess = {
  documentId: string;
};

export async function attachWorkshopDocumentAction(
  raw: unknown,
): Promise<ActionResult<AttachDocumentSuccess>> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { roles: roleRows, error: rolesError } = await fetchUserRoles(supabase, user.id);
  if (rolesError || !hasTrainerAccess(new Set(roleRows.map((row) => row.role)))) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, formError: FILE_TYPE_MESSAGE };
  }

  const prefix = `${user.id}/`;
  if (!parsed.data.objectKey.startsWith(prefix)) {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  const { data: workshop } = await supabase
    .from("workshops")
    .select("trainer_id, organizer, report_month")
    .eq("id", parsed.data.workshopId)
    .maybeSingle();

  if (!workshop || workshop.trainer_id !== user.id || workshop.organizer !== "own") {
    return { ok: false, formError: NOT_FOUND_MESSAGE };
  }

  if (workshop.report_month) {
    const { data: report } = await supabase
      .from("monthly_reports")
      .select("status")
      .eq("trainer_id", user.id)
      .eq("month", workshop.report_month)
      .maybeSingle();
    if (report?.status === "submitted") {
      return { ok: false, formError: NOT_FOUND_MESSAGE };
    }
  }

  const { data: blob, error: downloadError } = await supabase.storage
    .from("lpa-workshop-files")
    .download(parsed.data.objectKey);

  if (downloadError || !blob) {
    return { ok: false, formError: FILE_TYPE_MESSAGE };
  }

  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (bytes.byteLength > MAX_BYTES || !allowedMime(parsed.data.mimeType, bytes)) {
    await supabase.storage.from("lpa-workshop-files").remove([parsed.data.objectKey]);
    return { ok: false, formError: FILE_TYPE_MESSAGE };
  }

  const { data: priorDoc } = await fetchWorkshopDocument(supabase, parsed.data.workshopId);
  const shouldReplace = Boolean(priorDoc) || parsed.data.replaceExisting;

  if (shouldReplace && priorDoc) {
    const oldKey = priorDoc.object_key;
    const { data: replaced, error: replaceError } = await callReplaceWorkshopDocument(
      supabase,
      {
        workshopId: parsed.data.workshopId,
        objectKey: parsed.data.objectKey,
        mimeType: parsed.data.mimeType,
        sizeBytes: parsed.data.sizeBytes,
        originalName: parsed.data.originalName,
      },
    );
    if (replaceError || !replaced) {
      await supabase.storage.from("lpa-workshop-files").remove([parsed.data.objectKey]);
      return { ok: false, formError: FILE_TYPE_MESSAGE };
    }
    const row = Array.isArray(replaced) ? replaced[0] : replaced;
    if (oldKey !== parsed.data.objectKey) {
      await supabase.storage.from("lpa-workshop-files").remove([oldKey]);
    }
    revalidateTrainerSurfaces();
    return { ok: true, documentId: row.id };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("workshop_documents")
    .insert({
      workshop_id: parsed.data.workshopId,
      object_key: parsed.data.objectKey,
      mime_type: parsed.data.mimeType,
      size_bytes: parsed.data.sizeBytes,
      original_name: parsed.data.originalName,
      created_by: user.id,
      trainer_id: user.id,
    })
    .select("id")
    .single();

  if (insertError) {
    await supabase.storage.from("lpa-workshop-files").remove([parsed.data.objectKey]);
    return { ok: false, formError: FILE_TYPE_MESSAGE };
  }

  revalidateTrainerSurfaces();
  return { ok: true, documentId: inserted.id };
}