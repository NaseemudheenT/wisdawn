import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Wisdawn's issuer identity for signed credentials (did:web).
  // The membership is called Wisdawn One; old links to /royal still work.
  async redirects() {
    return [{ source: "/royal", destination: "/one", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/.well-known/did.json", destination: "/api/did" }];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
