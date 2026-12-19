"use client";

import { cloud } from "./cloud";

/** Wisdawn credentials in the cloud: records with a public check page, downloadable as signed Open Badges 3.0. */
export type Credential = {
  id: string;
  holder: string;
  holder_name: string;
  kind: "self-paced" | "teacher";
  title: string;
  description: string | null;
  criteria: string | null;
  evidence: Record<string, unknown>;
  class_id: string | null;
  issued_by: string | null;
  issued_at: string;
  revoked_at: string | null;
};
export type PublicCredential = Omit<Credential, "holder" | "class_id" | "issued_by"> & { class_name: string | null; issuer_name: string | null };

export function credentialError(e: unknown): string {
  const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  if (/relation .* does not exist|function .* does not exist|schema cache/i.test(m)) return "Checkable certificates are not switched on yet: the owner needs to run the latest RUN_ME.sql in Supabase.";
  if (/fetch|network|timeout/i.test(m)) return "Wisdawn could not reach the cloud. Check your connection.";
  return m;
}
function timed<T>(p: PromiseLike<T>, ms = 12000): Promise<T> {
  return Promise.race([Promise.resolve(p), new Promise<never>((_, no) => setTimeout(() => no(new Error("network timeout")), ms))]);
}
function db() {
  const c = cloud();
  if (!c) throw new Error("The Wisdawn cloud is not set up.");
  return c;
}

export async function myCredentials(uid: string) {
  const { data, error } = await timed(db().from("credentials").select("*").eq("holder", uid).order("issued_at", { ascending: false }));
  if (error) throw error;
  return (data ?? []) as Credential[];
}
export async function recordSelfPaced(name: string, item: { title: string; description: string; criteria: string; evidence: Record<string, unknown> }) {
  const { data, error } = await db().rpc("record_self_paced_credential", { p_name: name, p_title: item.title, p_description: item.description, p_criteria: item.criteria, p_evidence: item.evidence });
  if (error) throw error;
  return data as Credential;
}
export async function issueToStudent(classId: string, student: string, title: string, description: string) {
  const { data, error } = await db().rpc("issue_class_credential", { p_class: classId, p_student: student, p_title: title, p_description: description, p_criteria: "" });
  if (error) throw error;
  return data as Credential;
}
export async function withdrawCredential(id: string) {
  const { error } = await db().rpc("revoke_credential", { p_id: id });
  if (error) throw error;
}
export async function checkCredential(id: string) {
  const { data, error } = await timed(db().rpc("verify_credential", { p_id: id }));
  if (error) throw error;
  return ((data ?? []) as PublicCredential[])[0] ?? null;
}

/** Download a signed copy (Open Badges 3.0, VC-JWT). */
export async function downloadSigned(c: Pick<Credential, "id" | "title">) {
  const { data } = await db().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sign in to the Wisdawn cloud first.");
  const r = await fetch("/api/credentials/sign", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ id: c.id }) });
  if (r.status === 503) throw new Error("Signed badges need the owner to add CREDENTIAL_SIGNING_KEY on Vercel. The check page works without it.");
  if (r.status === 410) throw new Error("This certificate was withdrawn.");
  if (!r.ok) throw new Error("Wisdawn couldn't sign this certificate right now.");
  const j = (await r.json()) as { jwt: string; credential: unknown };
  const file = new Blob([JSON.stringify({ format: "Open Badges 3.0 (VC-JWT)", jwt: j.jwt, credential: j.credential }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Wisdawn badge ${c.title}.json`.replace(/[^\p{L}\p{N} ._-]/gu, "");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
