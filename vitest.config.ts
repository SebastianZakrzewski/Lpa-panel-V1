import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "tests/unit/**/*.test.ts",
      "tests/unit/**/*.test.tsx",
      "lib/**/*.test.ts",
      "features/**/*.test.ts",
    ],
    environment: "node",
    coverage: {
      provider: "v8",
      include: ["features/**/domain/**/*.ts"],
      exclude: ["**/*.test.ts"],
      thresholds: {
        lines: 90,
        branches: 90,
      },
    },
  },
  resolve: {
    alias: {
      "@/components": path.resolve(__dirname, "lib/ui/components"),
      "@/hooks": path.resolve(__dirname, "lib/ui/hooks"),
      "@/providers": path.resolve(__dirname, "lib/ui/providers"),
      "@/styles": path.resolve(__dirname, "lib/ui/styles"),
      "@/utils": path.resolve(__dirname, "lib/ui/utils"),
      "@": path.resolve(__dirname, "."),
    },
  },
});