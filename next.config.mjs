/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        qualities: [75, 90],
    },
    allowedDevOrigins: ["localhost", "127.0.0.1"],
    experimental: {
        optimizePackageImports: ["@untitledui/icons"],
    },
    async headers() {
        return [
            {
                source: "/images/:path*",
                headers: [
                    {
                        key: "Cache-Control",
                        value: "public, max-age=31536000, immutable",
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
