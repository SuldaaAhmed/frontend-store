import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The UI talks to the backend through relative `/api/v1/*` paths so it works
  // behind any proxy/host (local dev, preview environments, production).
  async rewrites() {
    const backend = process.env.BACKEND_ORIGIN;
    if (!backend) return [];
    return { beforeFiles: [
      {
        source: "/api/v1/:path*",
        destination: `${backend.replace(/\/$/, "")}/api/v1/:path*`,
      },
    ] };
  },
};

export default nextConfig;
