import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "coverage/**",
      "lib/ui/**",
      "_bmad/**",
      "_bmad-output/**",
      ".agents/**",
      ".claude/**",
    ],
  },
  ...nextCoreWebVitals,
  {
    files: ["features/*/domain/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "@supabase/supabase-js", message: "Domain layer must not import Supabase." },
            { name: "@supabase/ssr", message: "Domain layer must not import Supabase." },
            { name: "next/headers", message: "Domain layer must not import next/headers." },
          ],
          patterns: [
            {
              group: ["**/repositories/**"],
              message: "Domain layer must not import repositories.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
          message: "Do not use Date.now in features/*/domain (inject a clock in tests).",
        },
      ],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: [
      "features/**/repositories/**",
      "lib/supabase/**",
      "app/api/cron/notices/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@supabase/supabase-js",
              message: "Only repositories (and lib/supabase) may import @supabase/supabase-js.",
            },
            {
              name: "@supabase/ssr",
              message: "Only repositories (and lib/supabase) may import @supabase/ssr.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    ignores: ["app/api/cron/notices/**", "lib/supabase/service.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/lib/supabase/service",
              message: "Service client is importable only from app/api/cron/notices/.",
            },
          ],
        },
      ],
    },
  },
];