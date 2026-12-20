import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Wisdawn's issuer identity for signed credentials (did:web).
  // The membership is called Wisdawn One; old links to /royal still work.
  async redirects() {
    // Wisdawn lives at wisdawn.duckdns.org. Once that address works in Vercel (Settings, Domains: Valid
    // Configuration), set CANONICAL_HOST=wisdawn.duckdns.org and redeploy: visitors to the old vercel.app address
    // are then sent to the same page on the new one. Off until then, so the old address never breaks.
    const canonical = process.env.CANONICAL_HOST?.trim();
    const move = canonical
      ? [{ source: "/:path*", has: [{ type: "host" as const, value: "wisdawn-mu.vercel.app" }], destination: `https://${canonical}/:path*`, permanent: false }]
      : [];
    return [...move, { source: "/royal", destination: "/one", permanent: true }];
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
