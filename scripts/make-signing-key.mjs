// Makes a new Ed25519 key for signing Wisdawn credentials.
// Run it on your own computer:  node scripts/make-signing-key.mjs
// Then paste the printed line into Vercel → Settings → Environment Variables as CREDENTIAL_SIGNING_KEY.
// Keep it secret. If you ever change it, credentials signed with the old key stop checking out.
const { privateKey } = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
const jwk = await crypto.subtle.exportKey("jwk", privateKey);
console.log(JSON.stringify({ kty: jwk.kty, crv: jwk.crv, d: jwk.d, x: jwk.x }));
