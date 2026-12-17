#!/usr/bin/env node
import { execSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { platform } from "node:os";

const version = "8.24.0";
const binDir = join(process.cwd(), ".cache", "gitleaks");
const isWin = platform() === "win32";
const binPath = join(binDir, isWin ? "gitleaks.exe" : "gitleaks");

if (!existsSync(binPath)) {
  mkdirSync(binDir, { recursive: true });
  if (isWin) {
    const archive = `gitleaks_${version}_windows_x64.zip`;
    const url = `https://github.com/gitleaks/gitleaks/releases/download/v${version}/${archive}`;
    const zipPath = join(binDir, archive);
    execSync(`curl -sSL "${url}" -o "${zipPath}"`, { stdio: "inherit" });
    execSync(`tar -xf "${zipPath}" -C "${binDir}"`, { stdio: "inherit" });
  } else {
    const url = `https://github.com/gitleaks/gitleaks/releases/download/v${version}/gitleaks_${version}_linux_x64.tar.gz`;
    execSync(`curl -sSL "${url}" | tar -xz -C "${binDir}" gitleaks`, { stdio: "inherit" });
    chmodSync(binPath, 0o755);
  }
}

execSync(`"${binPath}" detect --source . --verbose --redact`, { stdio: "inherit" });
console.log("gitleaks: ok");