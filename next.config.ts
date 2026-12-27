import { existsSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Security headers for every page. Camera, microphone and screen sharing are only for Wisdawn itself
// (WisTalk calls, WisMeeting, live classes, pronunciation); no other site may frame Wisdawn.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(self), publickey-credentials-get=(self), publickey-credentials-create=(self), payment=(self), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  // The build this page runs, so open pages can tell when a newer Wisdawn is live (automatic updates).
  env: {
    NEXT_PUBLIC_BUILD: (process.env.VERCEL_GIT_COMMIT_SHA || "local").slice(0, 12),
    // "1" when the founder's Avatar Studio models are in public/assets/avatars (see the README there).
    NEXT_PUBLIC_AVATAR_MODELS: existsSync(join(process.cwd(), "public/assets/avatars/manifest.json")) ? "1" : "",
  },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The service worker must never be cached, so updates reach every device straight away.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
      // Wisdawn Face's models (7 MB) are kept by the browser, so camera sign-in starts at once after the first time.
      { source: "/models/face/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=604800" }] },
    ];
  },
  // Wisdawn's issuer identity for signed credentials (did:web).
  // The membership is called Wisdawn One; old links to /royal still work.
  async redirects() {
    return [{ source: "/royal", destination: "/one", permanent: true }];
  },
  async rewrites() {
    return [
      { source: "/.well-known/did.json", destination: "/api/did" },
      // The browser reaches the Wisdawn cloud (Supabase) through Wisdawn's own address, because some internet
      // providers block *.supabase.co (see src/utils/supabase/client.ts).
      { source: "/sb/:path*", destination: `${process.env.NEXT_PUBLIC_SUPABASE_URL || "https://kayxcpcnsrpvswpbuybg.supabase.co"}/:path*` },
    ];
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
