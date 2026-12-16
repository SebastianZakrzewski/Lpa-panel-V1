/** @type {import('next').NextConfig} */
const nextConfig = {
    allowedDevOrigins: ["localhost", "127.0.0.1"],
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
    },
};

export default nextConfig;
