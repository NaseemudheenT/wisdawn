/**
 * Sign-in with a Wisdawn ID and a password, the way back in when Face ID, a passkey or the camera isn't available.
 * There is still no email: the cloud (Supabase) signs people in with an email-shaped name, so each account gets a
 * private login name made from its Wisdawn ID on Wisdawn's own address. It is never shown, and no mail is ever
 * sent to it (the server confirms it when the password is set). Passwords are kept by Supabase, never by Wisdawn.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
const LOGIN_DOMAIN = "wisdawn-mu.vercel.app";

/** A Wisdawn ID as typed (any case, with or without a leading @), cleaned. */
export const cleanId = (id: string) => id.trim().toLowerCase().replace(/^@+/, "").replace(/\s+/g, "");

/** The private login name for a Wisdawn ID. */
export const loginAlias = (id: string) => `${cleanId(id)}@${LOGIN_DOMAIN}`;

/** What's wrong with a new password, in plain words, or null when it's fine. */
export function passwordProblem(pw: string, again?: string) {
  if (pw.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (pw.length > PASSWORD_MAX) return `Use at most ${PASSWORD_MAX} characters.`;
  if (!/[A-Za-z]/.test(pw) || !/[0-9\W_]/.test(pw)) return "Mix letters with a number or a symbol.";
  if (again !== undefined && pw !== again) return "The two passwords are different.";
  return null;
}

/**
 * Sets the signed-in account's password through Wisdawn's server. Returns the Wisdawn ID it's for. If the account's
 * Wisdawn ID isn't in the cloud yet (an older account, or setup finished offline), the server reserves it first (the
 * ID this device shows, if no other account has it) and saves the password straight after: no extra step for the
 * learner. If something stops it, the learner is told what and what to do, never just "check your connection".
 */
export async function setPassword(password: string, opts: { id?: string | null; name?: string | null; inCloud?: boolean } = {}): Promise<string> {
  const { cloud } = await import("./cloud");
  const c = cloud();
  if (!c) throw new Error("The Wisdawn cloud isn't reachable right now. Try again in a moment.");
  let token = (await c.auth.getSession()).data.session?.access_token ?? null;
  if (!token) {
    // An account already in the cloud but signed out here must sign in first (never a second, empty account);
    // an account that only ever lived on this device joins the cloud now.
    let wasCloud = Boolean(opts.inCloud);
    try {
      wasCloud ||= Boolean(JSON.parse(localStorage.getItem("wisdawn-last-signin") ?? "null"));
    } catch {}
    if (wasCloud) throw new Error("Sign in first: on the sign-in page, tap “Forgot password?” to get back in, then set your password.");
    const { data, error } = await c.auth.signInAnonymously();
    token = data.session?.access_token ?? null;
    if (error || !token) throw new Error("The Wisdawn cloud isn't reachable right now. Try again in a moment.");
  }
  // The server reserves the Wisdawn ID first if the cloud doesn't have it yet, then saves the password.
  const body = JSON.stringify({ password, id: opts.id ? cleanId(opts.id) : undefined, name: opts.name ?? undefined });
  const send = () => fetch("/api/password", { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body });
  let r: Response;
  try {
    r = await send();
  } catch {
    // One quiet retry for a dropped connection before telling the learner.
    await new Promise((res) => setTimeout(res, 900));
    r = await send().catch(() => {
      throw new Error("Wisdawn couldn't be reached. Check your connection and try again.");
    });
  }
  const j = (await r.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
  if (!r.ok || !j.ok || !j.id) throw new Error(j.error ?? "The password couldn't be saved. Try again.");
  return j.id;
}

/** Signs in to the Wisdawn cloud with a Wisdawn ID and password. */
export async function signInWithPassword(id: string, password: string) {
  const { cloud } = await import("./cloud");
  const c = cloud();
  if (!c) throw new Error("The Wisdawn cloud isn't available right now.");
  if (!cleanId(id)) throw new Error("Type your Wisdawn ID.");
  const { data, error } = await c.auth.signInWithPassword({ email: loginAlias(id), password });
  if (error || !data.session) {
    if (/invalid login|invalid credentials/i.test(error?.message ?? "")) throw new Error("That Wisdawn ID and password don't match.");
    if (/rate limit|too many/i.test(error?.message ?? "")) throw new Error("Too many tries. Wait a few minutes and try again.");
    throw new Error(error?.message ? `Couldn't sign in (${error.message}).` : "Couldn't sign in. Try again.");
  }
  return data.session;
}
