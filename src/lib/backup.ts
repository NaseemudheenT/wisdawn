/**
 * Encrypted backups. Everything Wisdawn keeps in this browser is gathered into one file and
 * locked with a password the learner chooses (PBKDF2 with 310,000 rounds, then AES-256-GCM,
 * using the browser's own Web Crypto). Without the password nobody, including Wisdawn, can
 * read the file. The same password restores it on any device.
 */
const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u: Uint8Array) => {
  let out = "";
  for (let i = 0; i < u.length; i += 0x8000)
    out += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(out);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function key(password: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 310000,
      hash: "SHA-256",
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/** Everything Wisdawn keeps in this browser, gathered for a backup or the cloud vault. */
function gather() {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    // Wisdawn Face's face numbers and the device's own lock never leave the device, even sealed.
    if (k.startsWith("wisdawn") && !/^wisdawn-(?:face|locked)-/.test(k)) data[k] = localStorage.getItem(k) ?? "";
  }
  return data;
}

export type Sealed = {
  app: "Wisdawn";
  kind: "encrypted-backup";
  v: 1;
  made: string;
  salt: string;
  iv: string;
  data: string;
};

/** Locks this device's Wisdawn data with the password (AES-256-GCM). Only the password opens it. */
export async function seal(password: string): Promise<Sealed> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const box = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(password, salt),
    enc.encode(JSON.stringify(gather())),
  );
  return {
    app: "Wisdawn",
    kind: "encrypted-backup",
    v: 1,
    made: new Date().toISOString(),
    salt: b64(salt),
    iv: b64(iv),
    data: b64(new Uint8Array(box)),
  };
}

/** Opens sealed data with the password and puts it back on this device. Returns how many items. */
export async function unseal(
  f: { kind?: string; salt: string; iv: string; data: string },
  password: string,
) {
  if (f.kind !== "encrypted-backup")
    throw new Error("This is not a Wisdawn backup.");
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: unb64(f.iv) as BufferSource },
      await key(password, unb64(f.salt)),
      unb64(f.data) as BufferSource,
    );
  } catch {
    throw new Error("The password is not right for this backup.");
  }
  const data = JSON.parse(dec.decode(plain)) as Record<string, string>;
  for (const [k, v] of Object.entries(data))
    if (k.startsWith("wisdawn")) localStorage.setItem(k, v);
  return Object.keys(data).length;
}

export async function makeBackup(password: string) {
  return new Blob([JSON.stringify(await seal(password))], {
    type: "application/json",
  });
}

export async function restoreBackup(file: File, password: string) {
  return unseal(JSON.parse(await file.text()) as Sealed, password);
}
