import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.cwd();
const SCAN_ROOTS = ["app", "features", "lib", "e2e", "tests"];
const MAX_BYTES = 400 * 1024;
/** Legacy brand mark; PNG kept intentionally (REQ-18). */
const PUBLIC_RASTER_ALLOWLIST = new Set(["public/images/brand/lpa-mark.png"]);
const RASTER_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".avif"]);
const PATH_PATTERN =
  /\/(?:images\/(?:login|pulpit|raporty|rozliczenia|warsztaty)|miesiace)\/[a-zA-Z0-9_./%-]+\.(?:webp|png|jpe?g)/g;

function collectSourceFiles(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, acc);
      continue;
    }
    const ext = extname(entry.name);
    if (ext === ".ts" || ext === ".tsx") {
      acc.push(full);
    }
  }
  return acc;
}

function allSourceFiles() {
  const files = [];
  for (const root of SCAN_ROOTS) {
    const base = join(ROOT, root);
    if (existsSync(base)) {
      collectSourceFiles(base, files);
    }
  }
  return files.sort();
}

function publicPathFromMatch(match) {
  let normalized = match.split("?")[0].split("#")[0];
  try {
    normalized = decodeURIComponent(normalized);
  } catch {
    // keep percent-encoding when invalid
  }
  if (normalized.includes("%20") || normalized.includes(" ")) {
    return { error: `path contains space: ${normalized}` };
  }
  if (!normalized.endsWith(".webp")) {
    return { error: `referenced raster must be .webp: ${normalized}` };
  }
  return { publicPath: normalized };
}

function collectPublicImageFiles(dir, acc = []) {
  if (!existsSync(dir)) {
    return acc;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectPublicImageFiles(full, acc);
      continue;
    }
    const ext = extname(entry.name).toLowerCase();
    if (RASTER_EXTENSIONS.has(ext)) {
      acc.push(full);
    }
  }
  return acc;
}

export function checkCommittedPublicRasters() {
  const imagesRoot = join(ROOT, "public", "images");
  const errors = [];
  for (const diskPath of collectPublicImageFiles(imagesRoot).sort()) {
    const rel = relative(ROOT, diskPath);
    if (rel.includes(" ")) {
      errors.push(`${rel} contains a space in the path`);
    }
    const { size } = statSync(diskPath);
    if (size > MAX_BYTES) {
      errors.push(`${rel} is ${size} bytes (max ${MAX_BYTES})`);
    }
    const ext = extname(diskPath).toLowerCase();
    if (ext !== ".webp" && !PUBLIC_RASTER_ALLOWLIST.has(rel.replace(/\\/g, "/"))) {
      errors.push(`${rel} must be WebP (allowed exception: ${[...PUBLIC_RASTER_ALLOWLIST].join(", ")})`);
    }
  }
  return { errors };
}

export function checkReferencedRasters() {
  const referenced = new Set();
  const errors = [];

  for (const file of allSourceFiles()) {
    const text = readFileSync(file, "utf8");
    const relFile = relative(ROOT, file);
    for (const match of text.match(PATH_PATTERN) ?? []) {
      const parsed = publicPathFromMatch(match);
      if (parsed.error) {
        errors.push(`${relFile}: ${parsed.error}`);
        continue;
      }
      referenced.add(parsed.publicPath);
    }
  }

  for (const publicPath of [...referenced].sort()) {
    const diskPath = join(ROOT, "public", publicPath);
    const rel = relative(ROOT, diskPath);
    if (!existsSync(diskPath)) {
      errors.push(`missing file for ${publicPath} (expected ${rel})`);
      continue;
    }
    const { size } = statSync(diskPath);
    if (size > MAX_BYTES) {
      errors.push(`${rel} is ${size} bytes (max ${MAX_BYTES})`);
    }
    if (rel.includes(" ")) {
      errors.push(`${rel} contains a space in the path`);
    }
  }

  return { referenced: [...referenced].sort(), errors };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const referenced = checkReferencedRasters();
  const committed = checkCommittedPublicRasters();
  const errors = [...referenced.errors, ...committed.errors];
  if (errors.length > 0) {
    for (const err of errors) {
      console.error(err);
    }
    process.exit(1);
  }
  console.log("referenced rasters ok");
}