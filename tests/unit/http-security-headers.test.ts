import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  buildContentSecurityPolicy,
  buildNextHeadersConfig,
  buildPathSecurityHeaders,
  resolveSupabaseOrigins,
} from "../../lib/security/http-headers.mjs";

const REQUIRED_HEADER_KEYS = [
  "X-Frame-Options",
  "X-Content-Type-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Content-Security-Policy",
] as const;

describe("http-security-headers builder (D-05 / REM-11)", () => {
  it("exposes all five security headers on the global path rule", () => {
    const headers = buildPathSecurityHeaders({
      nodeEnv: "production",
      supabaseUrl: "https://auth.example.com",
    });
    const keys = headers.map((entry) => entry.key);
    expect(keys).toEqual([...REQUIRED_HEADER_KEYS]);
  });

  it("injects custom Supabase HTTPS origins and matching WebSocket scheme", () => {
    const { httpOrigin, wsOrigin } = resolveSupabaseOrigins("https://auth.example.com");
    expect(httpOrigin).toBe("https://auth.example.com");
    expect(wsOrigin).toBe("wss://auth.example.com");

    const csp = buildContentSecurityPolicy({
      nodeEnv: "production",
      supabaseUrl: "https://auth.example.com",
    });
    expect(csp).toContain("https://auth.example.com");
    expect(csp).toContain("wss://auth.example.com");
    expect(csp).toContain("https://*.supabase.co");
    expect(csp).toContain("https://challenges.cloudflare.com");
  });

  it("injects local loopback Supabase origins with ws scheme", () => {
    const { httpOrigin, wsOrigin } = resolveSupabaseOrigins("http://127.0.0.1:54321");
    expect(httpOrigin).toBe("http://127.0.0.1:54321");
    expect(wsOrigin).toBe("ws://127.0.0.1:54321");

    const csp = buildContentSecurityPolicy({
      nodeEnv: "development",
      supabaseUrl: "http://127.0.0.1:54321",
    });
    expect(csp).toContain("http://127.0.0.1:54321");
    expect(csp).toContain("ws://127.0.0.1:54321");
  });

  it("omits dynamic Supabase origins when the URL is missing or invalid", () => {
    for (const supabaseUrl of [undefined, "", "not-a-url"]) {
      const csp = buildContentSecurityPolicy({
        nodeEnv: "production",
        supabaseUrl,
      });
      expect(csp).not.toContain("example.com");
      expect(csp).toMatch(/img-src[^;]*https:\/\/\*\.supabase\.co/);
    }
  });

  it("includes unsafe-eval only outside production", () => {
    const production = buildContentSecurityPolicy({
      nodeEnv: "production",
      supabaseUrl: "https://auth.example.com",
    });
    expect(production).not.toContain("'unsafe-eval'");

    const development = buildContentSecurityPolicy({
      nodeEnv: "development",
      supabaseUrl: "https://auth.example.com",
    });
    expect(development).toContain("'unsafe-eval'");
  });

  it("merges images cache rule and global security headers in next config", async () => {
    const rules = await buildNextHeadersConfig({
      nodeEnv: "test",
      supabaseUrl: "https://auth.example.com",
    });
    const imageRule = rules.find((rule) => rule.source === "/images/:path*");
    const emailRule = rules.find((rule) => rule.source === "/email/:path*");
    const globalRule = rules.find((rule) => rule.source === "/:path*");

    expect(emailRule?.headers).toEqual([
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=86400",
      },
    ]);

    expect(imageRule?.headers).toEqual([
      {
        key: "Cache-Control",
        value: "public, max-age=31536000, immutable",
      },
    ]);
    expect(globalRule?.headers.map((h) => h.key)).toEqual([...REQUIRED_HEADER_KEYS]);
  });

  it("wires poweredByHeader off and keeps image cache beside global security headers", () => {
    const config = readFileSync(join(process.cwd(), "next.config.mjs"), "utf8");
    expect(config).toContain("poweredByHeader: false");
    expect(config).toContain("./lib/security/http-headers.mjs");

    const helper = readFileSync(
      join(process.cwd(), "lib/security/http-headers.mjs"),
      "utf8",
    );
    expect(helper).toContain('source: "/images/:path*"');
    expect(helper).toContain('source: "/email/:path*"');
    expect(helper).toContain("max-age=31536000");
    expect(helper).toContain("max-age=604800");
    expect(helper).toContain('source: "/:path*"');
  });
});