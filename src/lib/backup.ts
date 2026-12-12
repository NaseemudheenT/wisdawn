/**
 * Encrypted backups. Everything Wisdawn keeps in this browser is gathered into one file and
 * locked with a password the learner chooses (PBKDF2 with 310,000 rounds, then AES-256-GCM,
 * using the browser's own Web Crypto). Without the password nobody, including Wisdawn, can
 * read the file. The same password restores it on any device.
 */
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function key(password: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt as BufferSource, iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export async function makeBackup(password: string) {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith("wisdawn")) data[k] = localStorage.getItem(k) ?? "";
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const box = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(password, salt), enc.encode(JSON.stringify(data)));
  return new Blob([JSON.stringify({ app: "Wisdawn", kind: "encrypted-backup", v: 1, made: new Date().toISOString(), salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(box)) })], { type: "application/json" });
}

export async function restoreBackup(file: File, password: string) {
  const f = JSON.parse(await file.text()) as { kind?: string; salt: string; iv: string; data: string };
  if (f.kind !== "encrypted-backup") throw new Error("This is not a Wisdawn backup file.");
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(f.iv) as BufferSource }, await key(password, unb64(f.salt)), unb64(f.data) as BufferSource);
  } catch {
    throw new Error("The password is not right for this backup.");
  }
  const data = JSON.parse(dec.decode(plain)) as Record<string, string>;
  for (const [k, v] of Object.entries(data)) if (k.startsWith("wisdawn")) localStorage.setItem(k, v);
  return Object.keys(data).length;
}
