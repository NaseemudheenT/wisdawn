import { SITE_URL } from "@/lib/site";
/**
 * Open Badges 3.0 credentials, signed by Wisdawn (server only).
 *
 * Each Wisdawn credential can be downloaded as a signed Open Badges 3.0 credential in the JSON Web Token proof
 * format (VC-JWT, EdDSA / Ed25519). The issuer is did:web for the site's own domain, so anyone can fetch the public
 * key from /.well-known/did.json and check the signature; the record's current status (withdrawn or not) is at
 * /verify?id=….
 *
 * The private key lives only in the server environment variable CREDENTIAL_SIGNING_KEY (an Ed25519 private JWK,
 * made with `node scripts/make-signing-key.mjs`). It is never sent to the browser or written to logs.
 */

export type CredentialRecord = {
  id: string;
  holder_name: string;
  kind: "self-paced" | "teacher";
  title: string;
  description: string | null;
  criteria: string | null;
  evidence: Record<string, unknown> | null;
  issued_at: string;
  revoked_at: string | null;
  class_name?: string | null;
  issuer_name?: string | null;
};

const enc = new TextEncoder();
const b64url = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64url");
const fromB64url = (s: string) => new Uint8Array(Buffer.from(s, "base64url"));

export function siteOrigin(req: Request) {
  const pinned = process.env.NEXT_PUBLIC_SITE_URL;
  if (pinned && /^https?:\/\//.test(pinned)) return pinned.replace(/\/$/, "");
  // The live site always signs as its own address (wisdawn-mu.vercel.app), whichever address the request came in on.
  if (process.env.VERCEL_ENV === "production") return SITE_URL;
  const u = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? u.host;
  const proto = req.headers.get("x-forwarded-proto") ?? u.protocol.replace(":", "");
  return `${proto}://${host}`;
}
/** did:web for this site (a port is written %3A, as the did:web method requires). */
export const issuerDid = (origin: string) => `did:web:${new URL(origin).host.replace(":", "%3A")}`;

type Keys = { privateKey: CryptoKey; publicJwk: { kty: "OKP"; crv: "Ed25519"; x: string } };
let cached: Keys | null | undefined;

/** The signing key from the environment, or null if the owner hasn't set one. */
export async function signingKeys(): Promise<Keys | null> {
  if (cached !== undefined) return cached;
  const raw = process.env.CREDENTIAL_SIGNING_KEY;
  if (!raw) return (cached = null);
  try {
    const jwk = JSON.parse(raw) as { kty?: string; crv?: string; d?: string; x?: string };
    if (jwk.kty !== "OKP" || jwk.crv !== "Ed25519" || !jwk.d || !jwk.x) throw new Error("not an Ed25519 private key");
    const privateKey = await crypto.subtle.importKey("jwk", { kty: "OKP", crv: "Ed25519", d: jwk.d, x: jwk.x }, { name: "Ed25519" }, false, ["sign"]);
    cached = { privateKey, publicJwk: { kty: "OKP", crv: "Ed25519", x: jwk.x } };
  } catch {
    cached = null;
  }
  return cached;
}

export function didDocument(origin: string, publicJwk: Keys["publicJwk"]) {
  const did = issuerDid(origin);
  const key = `${did}#key-1`;
  return {
    "@context": ["https://www.w3.org/ns/did/v1", "https://w3id.org/security/suites/jws-2020/v1"],
    id: did,
    verificationMethod: [{ id: key, type: "JsonWebKey2020", controller: did, publicKeyJwk: publicJwk }],
    assertionMethod: [key],
    authentication: [key],
  };
}

/** The credential itself, in the Open Badges 3.0 shape. */
export function openBadge(r: CredentialRecord, origin: string) {
  const did = issuerDid(origin);
  const issued = new Date(r.issued_at).toISOString().replace(/\.\d{3}Z$/, "Z");
  const narrative =
    r.criteria ||
    (r.kind === "teacher" ? `Awarded by ${r.issuer_name ?? "a teacher"}${r.class_name ? ` in the class ${r.class_name}` : ""} on Wisdawn.` : "Completed on Wisdawn, self-paced.");
  return {
    "@context": ["https://www.w3.org/2018/credentials/v1", "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"],
    id: `urn:uuid:${r.id}`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    name: r.title,
    issuer: { id: did, type: ["Profile"], name: "Wisdawn", url: origin },
    issuanceDate: issued,
    credentialSubject: {
      type: ["AchievementSubject"],
      identifier: [{ type: "IdentityObject", identityType: "name", hashed: false, identityHash: r.holder_name }],
      achievement: {
        id: `${origin}/verify?id=${r.id}#achievement`,
        type: ["Achievement"],
        achievementType: "Certificate",
        name: r.title,
        description: r.description || r.title,
        criteria: { narrative },
        tag: [r.kind === "teacher" ? "teacher-issued" : "self-paced"],
      },
    },
    evidence: [
      {
        id: `${origin}/verify?id=${r.id}`,
        type: ["Evidence"],
        name: "Wisdawn record",
        description:
          r.kind === "teacher"
            ? `Issued by ${r.issuer_name ?? "a teacher"}${r.class_name ? ` (${r.class_name})` : ""}.`
            : "A self-paced record: the learner completed this in Wisdawn on their own; scores were not supervised.",
      },
    ],
  };
}

/** Sign as a VC-JWT (EdDSA). */
export async function signCredential(credential: ReturnType<typeof openBadge>, keys: Keys, origin: string) {
  const did = issuerDid(origin);
  const header = { alg: "EdDSA", typ: "JWT", kid: `${did}#key-1` };
  const iat = Math.floor(Date.now() / 1000);
  const payload = {
    iss: did,
    jti: credential.id,
    sub: credential.credentialSubject.identifier[0].identityHash,
    nbf: Math.floor(new Date(credential.issuanceDate).getTime() / 1000),
    iat,
    vc: credential,
  };
  const head = `${b64url(enc.encode(JSON.stringify(header)))}.${b64url(enc.encode(JSON.stringify(payload)))}`;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, enc.encode(head)));
  return `${head}.${b64url(sig)}`;
}

/** Check a VC-JWT against this site's key. Returns the credential if the signature is good. */
export async function checkSignature(jwt: string, keys: Keys, origin: string) {
  const parts = jwt.trim().split(".");
  if (parts.length !== 3) return { ok: false as const, reason: "This isn't a signed Wisdawn credential." };
  try {
    const header = JSON.parse(Buffer.from(parts[0], "base64url").toString()) as { alg?: string; kid?: string };
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString()) as { iss?: string; jti?: string; vc?: ReturnType<typeof openBadge> };
    if (header.alg !== "EdDSA") return { ok: false as const, reason: "Unknown signature type." };
    if (payload.iss !== issuerDid(origin)) return { ok: false as const, reason: `This credential was issued by ${payload.iss ?? "someone else"}, not by this Wisdawn site.` };
    const pub = await crypto.subtle.importKey("jwk", keys.publicJwk, { name: "Ed25519" }, false, ["verify"]);
    const good = await crypto.subtle.verify({ name: "Ed25519" }, pub, fromB64url(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
    if (!good || !payload.vc) return { ok: false as const, reason: "The signature doesn't match: this file was changed after Wisdawn signed it." };
    return { ok: true as const, credential: payload.vc, id: (payload.jti ?? "").replace(/^urn:uuid:/, "") };
  } catch {
    return { ok: false as const, reason: "This file can't be read as a credential." };
  }
}
