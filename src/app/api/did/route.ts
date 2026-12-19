/** did:web document for Wisdawn as a credential issuer (served at /.well-known/did.json). */
import { connection } from "next/server";
import { didDocument, signingKeys, siteOrigin } from "@/lib/open-badges";

export async function GET(req: Request) {
  await connection(); // read the key at request time, never at build time
  const keys = await signingKeys();
  if (!keys) return Response.json({ error: "Credential signing is not set up on this site yet." }, { status: 404 });
  return Response.json(didDocument(siteOrigin(req), keys.publicJwk), { headers: { "content-type": "application/did+json", "cache-control": "public, s-maxage=3600" } });
}
