// Makes the key pair for notifications while Wisdawn is closed (web push). Run it on your own computer:
//   node scripts/make-vapid-keys.mjs
// Then add the two values in Vercel → Settings → Environment Variables:
//   NEXT_PUBLIC_VAPID_PUBLIC_KEY = the public key   (safe to be public)
//   VAPID_PRIVATE_KEY            = the private key  (secret: never commit it or share it)
//   VAPID_SUBJECT                = mailto:your support address
import webpush from "web-push";
const k = webpush.generateVAPIDKeys();
console.log("NEXT_PUBLIC_VAPID_PUBLIC_KEY=" + k.publicKey);
console.log("VAPID_PRIVATE_KEY=" + k.privateKey);
