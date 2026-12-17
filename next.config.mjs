/** @type {import('next').NextConfig} */
const nextConfig = {
    allowedDevOrigins: ["localhost", "127.0.0.1"],
    images: {
        qualities: [75, 90],
    },
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
    },
};

export default nextConfig;
