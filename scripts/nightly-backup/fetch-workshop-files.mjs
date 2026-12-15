#!/usr/bin/env node
/**
 * Download all objects from lpa-workshop-files as the backup Auth user.
 */
import { createClient } from "@supabase/supabase-js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BUCKET = "lpa-workshop-files";

async function visitPrefix(storage, prefix, destRoot, stats) {
  let offset = 0;
  const pageSize = 100;
  for (;;) {
    const { data, error } = await storage.list(prefix, {
      limit: pageSize,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) {
      throw error;
    }
    const entries = data ?? [];
    if (entries.length === 0) {
      break;
    }
    for (const entry of entries) {
      const objectPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.id === null) {
        await visitPrefix(storage, objectPath, destRoot, stats);
        continue;
      }
      const { data: blob, error: dlError } = await storage.download(objectPath);
      if (dlError || !blob) {
        throw dlError ?? new Error("download failed");
      }
      const target = path.join(destRoot, objectPath);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, Buffer.from(await blob.arrayBuffer()));
      stats.count += 1;
    }
    if (entries.length < pageSize) {
      break;
    }
    offset += pageSize;
  }
}

async function main() {
  const destRoot = process.argv[2];
  if (!destRoot) {
    process.stderr.write("usage: fetch-workshop-files.mjs <destDir>\n");
    process.exit(2);
  }

  if (process.env.BACKUP_DRY_RUN === "1") {
    process.stdout.write("nightly-backup: dry-run storage fetch skipped\n");
    process.stdout.write("object_count=0\n");
    return;
  }

  const url = process.env.BACKUP_SUPABASE_URL;
  const anon = process.env.BACKUP_SUPABASE_ANON_KEY;
  const email = process.env.BACKUP_AUTH_EMAIL;
  const password = process.env.BACKUP_AUTH_PASSWORD;
  if (!url || !anon || !email || !password) {
    process.stderr.write("nightly-backup: backup auth env incomplete\n");
    process.exit(1);
  }

  const client = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) {
    process.stderr.write("nightly-backup: backup auth sign-in failed\n");
    process.exit(1);
  }

  const storage = client.storage.from(BUCKET);
  const stats = { count: 0 };
  await visitPrefix(storage, "", destRoot, stats);
  process.stdout.write(`nightly-backup: object_count=${stats.count}\n`);
}

main().catch(() => {
  process.stderr.write("nightly-backup: storage fetch failed\n");
  process.exit(1);
});