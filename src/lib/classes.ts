"use client";

import { cloud } from "./cloud";

/**
 * Classrooms over the Wisdawn cloud (Supabase). The rules in supabase/migrations/20261219000000_classrooms.sql
 * decide who sees what: only members see a class; only teachers post and mark; students see only their own work.
 */
export type ClassRow = { id: string; owner: string; name: string; subject: string | null; description: string | null; code: string; created_at: string };
export type Member = { class_id: string; user_id: string; role: "teacher" | "student" | "guardian"; display_name: string | null };
export type Post = { id: string; class_id: string; author: string; kind: "post" | "material" | "project" | "live"; title: string | null; body: string | null; link: string | null; due: string | null; created_at: string };
export type Submission = { id: string; post_id: string; class_id: string; student: string; body: string | null; link: string | null; submitted_at: string; grade: string | null; feedback: string | null; graded_at: string | null };

/** Turns a database error into words a person can act on. */
export function classError(e: unknown): string {
  const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  if (/relation .* does not exist|function .* does not exist|schema cache/i.test(m)) return "Classes are not switched on yet: the owner needs to run the latest RUN_ME.sql in Supabase.";
  if (/no class with that code/i.test(m)) return "No class has that code. Check it with your teacher.";
  if (/sign in first|JWT|not authenticated/i.test(m)) return "Sign in to the Wisdawn cloud first (Settings → Wisdawn cloud).";
  if (/fetch|network/i.test(m)) return "Wisdawn could not reach the cloud. Check your connection.";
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

export async function myClasses() {
  const { data, error } = await timed(db().from("classes").select("*").order("created_at", { ascending: false }));
  if (error) throw error;
  return (data ?? []) as ClassRow[];
}
export async function myRoles(userId: string) {
  const { data, error } = await timed(db().from("class_members").select("class_id, role").eq("user_id", userId));
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((r) => [r.class_id, r.role])) as Record<string, Member["role"]>;
}
export async function createClass(name: string, subject: string, description: string, display: string) {
  const { data, error } = await db().rpc("create_class", { p_name: name, p_subject: subject, p_description: description, p_display: display });
  if (error) throw error;
  return data as ClassRow;
}
export async function joinClass(code: string, role: "student" | "guardian", display: string) {
  const { data, error } = await db().rpc("join_class", { p_code: code, p_role: role, p_display: display });
  if (error) throw error;
  return data as string;
}
export async function classInfo(id: string) {
  const c = db();
  const [k, m, p] = await timed(Promise.all([
    c.from("classes").select("*").eq("id", id).maybeSingle(),
    c.from("class_members").select("*").eq("class_id", id),
    c.from("class_posts").select("*").eq("class_id", id).order("created_at", { ascending: false }),
  ]));
  if (k.error) throw k.error;
  if (m.error) throw m.error;
  if (p.error) throw p.error;
  return { klass: k.data as ClassRow | null, members: (m.data ?? []) as Member[], posts: (p.data ?? []) as Post[] };
}
export async function addPost(post: { class_id: string; kind: Post["kind"]; title: string; body: string; link?: string; due?: string }) {
  const { error } = await db().from("class_posts").insert({ ...post, link: post.link || null, due: post.due || null });
  if (error) throw error;
}
export async function deletePost(id: string) {
  const { error } = await db().from("class_posts").delete().eq("id", id);
  if (error) throw error;
}
export async function submissions(classId: string) {
  const { data, error } = await db().from("class_submissions").select("*").eq("class_id", classId);
  if (error) throw error;
  return (data ?? []) as Submission[];
}
export async function handIn(postId: string, classId: string, body: string, link: string) {
  const { error } = await db().from("class_submissions").upsert({ post_id: postId, class_id: classId, body, link: link || null }, { onConflict: "post_id,student" });
  if (error) throw error;
}
export async function grade(id: string, g: string, feedback: string) {
  const { error } = await db().rpc("grade_submission", { p_id: id, p_grade: g, p_feedback: feedback });
  if (error) throw error;
}
export async function leaveClass(classId: string, userId: string) {
  const { error } = await db().from("class_members").delete().eq("class_id", classId).eq("user_id", userId);
  if (error) throw error;
}
