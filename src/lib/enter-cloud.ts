"use client";

/**
 * The one way into Wisdawn after signing in to the cloud (password, passkey from any device, a sign-in code): the
 * account's profile and progress come to this device first (at most a few seconds), then straight to Home. Only an
 * account with nothing saved yet goes to setup.
 */
export async function enterAfterCloudSignIn(handle?: string | null) {
  const { restoreAfterSignIn } = await import("./cloud");
  const { markCloudAccount } = await import("./passkey-account");
  let ok = false;
  try {
    ok = await Promise.race([restoreAfterSignIn(), new Promise<boolean>((res) => setTimeout(() => res(false), 7000))]);
  } catch {}
  markCloudAccount(handle ?? null);
  let hasProfile = ok;
  try {
    hasProfile ||= Boolean((JSON.parse(localStorage.getItem("wisdawn-learner") ?? "null") as { profile?: unknown } | null)?.profile);
  } catch {}
  window.location.assign(hasProfile ? "/home" : "/setup");
}
