import { connection } from "next/server";

/**
 * Which build of Wisdawn is live. Open pages ask now and then; when a new version has been deployed they offer
 * to reload, so everyone moves to the latest Wisdawn without reinstalling anything. The commit id is public.
 */
export async function GET() {
  await connection();
  const version = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || process.env.VERCEL_DEPLOYMENT_ID || "local";
  return Response.json({ version }, { headers: { "Cache-Control": "no-store" } });
}
