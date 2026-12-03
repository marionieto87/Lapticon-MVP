import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Request photos are uploaded through a server action.
    serverActions: { bodySizeLimit: "6mb" },
  },
  async headers() {
    return [
      {
        // Always check for a new service worker so app updates reach installed phones.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default nextConfig;
