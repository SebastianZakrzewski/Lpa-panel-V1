import { buildNextHeadersConfig } from "./lib/security/http-headers.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
    poweredByHeader: false,
    images: {
        qualities: [75, 90],
    },
    allowedDevOrigins: ["localhost", "127.0.0.1"],
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
        staleTimes: {
            dynamic: 30,
            static: 180,
        },
    },
    async headers() {
        return buildNextHeadersConfig({
            nodeEnv: process.env.NODE_ENV,
            supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        });
    },
};

export default nextConfig;