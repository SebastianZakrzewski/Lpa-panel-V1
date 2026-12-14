#!/usr/bin/env node
import { execSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const version = "8.24.0";
const binDir = join(process.cwd(), ".cache", "gitleaks");
const binPath = join(binDir, "gitleaks");

if (!existsSync(binPath)) {
  mkdirSync(binDir, { recursive: true });
  const url = `https://github.com/gitleaks/gitleaks/releases/download/v${version}/gitleaks_${version}_linux_x64.tar.gz`;
  execSync(`curl -sSL "${url}" | tar -xz -C "${binDir}" gitleaks`, { stdio: "inherit" });
  chmodSync(binPath, 0o755);
}

execSync(`"${binPath}" detect --source . --verbose --redact`, { stdio: "inherit" });
console.log("gitleaks: ok");