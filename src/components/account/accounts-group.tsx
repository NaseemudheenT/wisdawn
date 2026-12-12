"use client";

import { useEffect, useState } from "react";
import { Lock, Plus, ScanFace, Trash2, UserRound, Users } from "lucide-react";
import { addPasskey, createAccount, ensureAccounts, lockNow, passkeySupported, removeAccount, removePasskey, switchAccount, useAccounts } from "@/lib/accounts";
import { useToast } from "@/components/ui/overlays";
import { FaceIdGlyph, type FaceState } from "./face-id";
import { cn } from "@/lib/cn";

/** Accounts on this device and Face ID / passkey protection, in the style of the Settings page. */
export function AccountsGroup() {
  const { toast } = useToast();
  const { list, current } = useAccounts();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [face, setFace] = useState<FaceState>("idle");
  useEffect(() => {
    ensureAccounts();
    void passkeySupported().then(setSupported);
  }, []);
  const me = list.find((a) => a.id === current);
  const protect = async () => {
    if (!me) return;
    setFace("scanning");
    try {
      await addPasskey(me.id);
      setFace("success");
      toast({ title: "Face ID is on", body: "Wisdawn will ask for it when it opens.", tone: "ok" });
    } catch {
      setFace("error");
      toast({ title: "Passkey not set", body: "Your device did not confirm. You can try again.", tone: "warn" });
    }
  };
  return (
    <section aria-labelledby="acc-h" className="grid gap-2">
      <h2 id="acc-h" className="px-4 text-small font-bold uppercase tracking-wide text-fg-3">
        Accounts and sign-in
      </h2>
      <div className="ios-group overflow-hidden rounded-2xl">
        <div className="flex items-center gap-4 p-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2234b8,#121a5c)]">
            <FaceIdGlyph state={me?.passkey ? "success" : face} size={40} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{me?.passkey ? "Protected with Face ID / passkey" : "Face ID, Touch ID or passkey"}</p>
            <p className="text-small text-fg-2">{supported === false ? "This device has no Face ID, Touch ID or Windows Hello. A security key still works." : "Unlock Wisdawn with your face, fingerprint or device PIN. Nothing leaves your device."}</p>
          </div>
          {me?.passkey ? (
            <button type="button" onClick={() => me && removePasskey(me.id)} className="h-10 rounded-xl border-2 border-line px-3 text-small font-bold">
              Turn off
            </button>
          ) : (
            <button type="button" onClick={protect} className="h-10 rounded-xl bg-brand px-3 text-small font-bold text-white">
              Turn on
            </button>
          )}
        </div>
        {me?.passkey ? (
          <button type="button" onClick={lockNow} className="ios-row flex w-full items-center gap-3 px-4 py-3 text-left font-semibold hover:bg-subtle">
            <Lock className="size-5 text-fg-2" aria-hidden /> Lock now
          </button>
        ) : null}
      </div>
      <div className="ios-group overflow-hidden rounded-2xl">
        <p className="flex items-center gap-2 px-4 pt-3 text-small font-bold text-fg-2">
          <Users className="size-4" aria-hidden /> People on this device
        </p>
        <ul>
          {list.map((a) => (
            <li key={a.id} className="ios-row flex items-center gap-3 px-4 py-3">
              <UserRound className="size-5 text-fg-2" aria-hidden />
              <span className="min-w-0 flex-1 truncate font-semibold">
                {a.name}
                {a.passkey ? <ScanFace className="ml-2 inline size-4 text-ok" aria-label="Face ID on" /> : null}
              </span>
              {a.id === current ? (
                <span className="text-small font-bold text-ink">This is you</span>
              ) : (
                <>
                  <button type="button" onClick={() => switchAccount(a.id)} className="h-9 rounded-xl bg-subtle px-3 text-small font-bold">
                    Switch
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (removeAccount(a.id)) toast({ title: `Removed ${a.name}`, tone: "info" });
                    }}
                    className="grid size-9 place-items-center rounded-xl text-fg-3 hover:text-bad"
                    aria-label={`Remove ${a.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        {adding ? (
          <form
            className="ios-row flex items-center gap-2 px-4 py-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) createAccount(name);
            }}
          >
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" maxLength={40} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-subtle px-3 font-semibold focus:border-ink focus:outline-none" />
            <button type="submit" disabled={!name.trim()} className="h-10 rounded-xl bg-brand px-4 text-small font-bold text-white disabled:opacity-50">
              Create
            </button>
          </form>
        ) : (
          <button type="button" onClick={() => setAdding(true)} className={cn("ios-row flex w-full items-center gap-3 px-4 py-3 text-left font-bold text-ink hover:bg-subtle")}>
            <Plus className="size-5" aria-hidden /> Add an account
          </button>
        )}
      </div>
      <p className="px-4 text-caption font-semibold text-fg-3">Each person gets their own progress, avatar and books. Accounts live on this device for now.</p>
    </section>
  );
}
