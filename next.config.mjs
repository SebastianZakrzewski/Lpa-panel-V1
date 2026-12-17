/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        qualities: [75, 90],
    },
    allowedDevOrigins: ["localhost", "127.0.0.1"],
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
    },
};

export default nextConfig;
