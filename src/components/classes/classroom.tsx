"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Award, BookOpen, Calendar, ClipboardList, Copy, Megaphone, Plus, School, Trash2, Users, Video } from "lucide-react";
import { credentialError, issueToStudent } from "@/lib/credentials";
import { useCloud } from "@/lib/cloud";
import { useLearner } from "@/lib/learner-store";
import { addPost, classError, classInfo, createClass, deletePost, grade, handIn, joinClass, myClasses, myRoles, submissions, type ClassRow, type Member, type Post, type Submission } from "@/lib/classes";
import { CloudGroup } from "@/components/account/cloud-group";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";

const field = "h-11 w-full rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink";

/**
 * Classes, like Google Classroom: teachers make a class and share its code; students (and guardians) join with
 * the code. Inside: the stream of announcements and materials, projects with due dates that students hand in,
 * marking with grades and feedback, and a button to start a live class.
 */
export function Classroom() {
  const c = useCloud();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id) {
      const t = window.setTimeout(() => setOpen(id), 0);
      return () => window.clearTimeout(t);
    }
  }, []);
  const show = (id: string | null) => {
    setOpen(id);
    const u = new URL(window.location.href);
    if (id) u.searchParams.set("id", id);
    else u.searchParams.delete("id");
    window.history.replaceState(null, "", u);
  };

  if (!c.configured) return <p className="glass rounded-xl p-6 font-semibold">The Wisdawn cloud is not connected on this site yet, so classes can&apos;t open here.</p>;
  if (!c.ready) return <div className="glass h-64 animate-pulse rounded-xl" aria-busy="true" />;
  if (!c.id)
    return (
      <div className="grid gap-5">
        <Hero />
        <section className="glass rounded-xl p-5">
          <h2 className="font-display text-h3 font-[650]">Sign in to join or teach a class</h2>
          <p className="mb-4 mt-1 text-small font-semibold text-fg-2">Classes are shared between teachers and students on different devices, so they live in the Wisdawn cloud. Sign in with your email code:</p>
          <CloudGroup />
        </section>
        <LiveCard />
      </div>
    );
  return (
    <AnimatePresence mode="wait">
      {open ? (
        <motion.div key="one" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <ClassView id={open} me={c.id} onBack={() => show(null)} />
        </motion.div>
      ) : (
        <motion.div key="list" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}>
          <ClassList me={c.id} onOpen={show} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Hero() {
  return (
    <section className="glass rounded-xl p-6 sm:p-8">
      <p className="text-small font-bold text-ink">Classes</p>
      <h1 className="font-display text-h1 font-[700]">Your classroom, anywhere</h1>
      <p className="mt-1 max-w-[60ch] text-lead font-semibold text-fg-2">
        Teachers post lessons and projects, students hand in their work and get feedback, and the whole class can meet live with
        video, a shared whiteboard and chat.
      </p>
    </section>
  );
}

function LiveCard() {
  return (
    <Link href="/live" className="glass flex items-center gap-4 rounded-xl p-5 transition-colors hover:border-line-strong">
      <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2f8f5c,#1f4d3a)] text-white">
        <Video className="size-6" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-h3 font-[650]">Live class</span>
        <span className="block text-small font-semibold text-fg-2">Start or join a video lesson with a room code. No account needed to join.</span>
      </span>
    </Link>
  );
}

function ClassList({ me, onOpen }: { me: string; onOpen: (id: string) => void }) {
  const s = useLearner();
  const { toast } = useToast();
  const [list, setList] = useState<ClassRow[] | null>(null);
  const [roles, setRoles] = useState<Record<string, Member["role"]>>({});
  const [err, setErr] = useState("");
  const [mode, setMode] = useState<null | "create" | "join">(null);
  const [form, setForm] = useState({ name: "", subject: "", description: "", code: "", role: "student" as "student" | "guardian" });
  const name = s?.profile?.name ?? "Learner";

  const load = useCallback(async () => {
    try {
      const [l, r] = await Promise.all([myClasses(), myRoles(me)]);
      setList(l);
      setRoles(r);
      setErr("");
    } catch (e) {
      setErr(classError(e));
      setList([]);
    }
  }, [me]);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const submit = async () => {
    try {
      if (mode === "create") {
        const k = await createClass(form.name, form.subject, form.description, name);
        toast({ title: `Class “${k.name}” made`, body: `Share the code ${k.code} with your students.`, tone: "ok" });
        onOpen(k.id);
      } else {
        const id = await joinClass(form.code, form.role, name);
        toast({ title: "You joined the class", tone: "ok" });
        onOpen(id);
      }
    } catch (e) {
      setErr(classError(e));
    }
  };

  return (
    <div className="grid gap-5">
      <Hero />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode(mode === "join" ? null : "join")} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-4 font-bold text-white">
          <Users className="size-4" aria-hidden /> Join with a code
        </button>
        <button type="button" onClick={() => setMode(mode === "create" ? null : "create")} className="inline-flex h-11 items-center gap-2 rounded-xl bg-subtle px-4 font-bold">
          <Plus className="size-4" aria-hidden /> Teach a class
        </button>
      </div>
      <AnimatePresence>
        {mode ? (
          <motion.form
            key={mode}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
            className="glass grid gap-3 overflow-hidden rounded-xl p-5"
          >
            {mode === "create" ? (
              <>
                <input className={field} required minLength={2} maxLength={80} placeholder="Class name, e.g. Grade 9 Science" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className={field} maxLength={60} placeholder="Subject (optional)" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                <textarea className={cn(field, "h-24 py-2")} maxLength={600} placeholder="What the class is about (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <button className="h-11 rounded-xl bg-brand font-bold text-white">Make the class</button>
              </>
            ) : (
              <>
                <input className={cn(field, "text-center font-display text-h2 uppercase tracking-[0.3em]")} required pattern="[A-Za-z0-9]{6}" maxLength={6} placeholder="CODE12" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} aria-label="Class code" />
                <div className="flex gap-2" role="radiogroup" aria-label="Join as">
                  {(["student", "guardian"] as const).map((r) => (
                    <button key={r} type="button" role="radio" aria-checked={form.role === r} onClick={() => setForm({ ...form, role: r })} className={cn("h-10 flex-1 rounded-xl font-bold", form.role === r ? "bg-ink-soft text-ink" : "bg-subtle")}>
                      {r === "student" ? "I'm a student" : "I'm a parent or guardian"}
                    </button>
                  ))}
                </div>
                <button className="h-11 rounded-xl bg-brand font-bold text-white">Join</button>
              </>
            )}
          </motion.form>
        ) : null}
      </AnimatePresence>
      {err ? <p className="rounded-xl bg-warn/15 p-3 text-small font-semibold">{err}</p> : null}
      {list === null ? (
        <div className="glass h-40 animate-pulse rounded-xl" />
      ) : list.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((k) => (
            <li key={k.id}>
              <button type="button" onClick={() => onOpen(k.id)} className="glass flex w-full items-center gap-4 rounded-xl p-4 text-left">
                <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2f8f5c,#1f4d3a)] text-white">
                  <School className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-h3 font-[650]">{k.name}</span>
                  <span className="block text-small font-semibold text-fg-2">
                    {k.subject ?? "Class"} · {roles[k.id] === "teacher" || k.owner === me ? "Teacher" : roles[k.id] === "guardian" ? "Guardian" : "Student"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : !err ? (
        <p className="glass rounded-xl p-5 text-small font-semibold text-fg-2">No classes yet. Join one with your teacher&apos;s code, or make your own class.</p>
      ) : null}
      <LiveCard />
    </div>
  );
}

function ClassView({ id, me, onBack }: { id: string; me: string; onBack: () => void }) {
  const { toast } = useToast();
  const [data, setData] = useState<{ klass: ClassRow | null; members: Member[]; posts: Post[] } | null>(null);
  const [work, setWork] = useState<Submission[]>([]);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"stream" | "projects" | "people">("stream");
  const [draft, setDraft] = useState({ kind: "post" as Post["kind"], title: "", body: "", link: "", due: "" });
  const [giving, setGiving] = useState<string | null>(null);
  const [award, setAward] = useState({ title: "", description: "" });

  const load = useCallback(async () => {
    try {
      const [d, w] = await Promise.all([classInfo(id), submissions(id)]);
      setData(d);
      setWork(w);
      setErr("");
    } catch (e) {
      setErr(classError(e));
    }
  }, [id]);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  if (err) return <p className="glass rounded-xl p-5 font-semibold">{err}</p>;
  if (!data) return <div className="glass h-64 animate-pulse rounded-xl" aria-busy="true" />;
  if (!data.klass) return <p className="glass rounded-xl p-5 font-semibold">This class is not available.</p>;
  const k = data.klass;
  const teacher = k.owner === me || data.members.some((m) => m.user_id === me && m.role === "teacher");
  const projects = data.posts.filter((p) => p.kind === "project");
  const nameOf = (uid: string) => data.members.find((m) => m.user_id === uid)?.display_name ?? "Member";

  const post = async () => {
    try {
      await addPost({ class_id: id, ...draft });
      setDraft({ kind: "post", title: "", body: "", link: "", due: "" });
      toast({ title: "Posted to the class", tone: "ok" });
      void load();
    } catch (e) {
      setErr(classError(e));
    }
  };

  return (
    <div className="grid gap-5">
      <section className="relative overflow-hidden rounded-xl bg-[linear-gradient(135deg,#2f8f5c,#1f4d3a)] p-6 text-white">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-small font-bold text-white/85 hover:text-white">
          <ArrowLeft className="size-4" aria-hidden /> All classes
        </button>
        <h1 className="mt-2 font-display text-h1 font-[750]">{k.name}</h1>
        <p className="text-small font-semibold text-white/85">{k.subject ?? ""}{k.description ? ` · ${k.description}` : ""}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {teacher ? (
            <button type="button" onClick={() => void navigator.clipboard?.writeText(k.code).then(() => toast({ title: "Code copied", tone: "ok" }))} className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-3 font-bold">
              Class code <span className="font-display tracking-[0.2em]">{k.code}</span> <Copy className="size-4" aria-hidden />
            </button>
          ) : null}
          <Link href={`/live?room=${k.id.slice(0, 8)}&name=${encodeURIComponent(k.name)}${teacher ? "&host=1" : ""}`} className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 font-bold text-[#1f4d3a]">
            <Video className="size-4" aria-hidden /> {teacher ? "Start live class" : "Join live class"}
          </Link>
        </div>
      </section>

      <div role="tablist" className="glass no-card-in grid grid-cols-3 rounded-full p-1">
        {(["stream", "projects", "people"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("h-10 rounded-full text-small font-bold capitalize", tab === t ? "bg-brand text-white" : "text-fg-2")}>
            {t === "stream" ? "Stream" : t === "projects" ? `Projects (${projects.length})` : `People (${data.members.length})`}
          </button>
        ))}
      </div>

      {tab === "stream" ? (
        <div className="grid gap-3">
          {teacher ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void post();
              }}
              className="glass grid gap-2 rounded-xl p-4"
            >
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["post", "Announcement", Megaphone],
                    ["material", "Material", BookOpen],
                    ["project", "Project", ClipboardList],
                  ] as const
                ).map(([kk, label, Icon]) => (
                  <button key={kk} type="button" onClick={() => setDraft({ ...draft, kind: kk })} className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-small font-bold", draft.kind === kk ? "bg-ink-soft text-ink" : "bg-subtle")}>
                    <Icon className="size-4" aria-hidden /> {label}
                  </button>
                ))}
              </div>
              <input className={field} maxLength={120} placeholder="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required />
              <textarea className={cn(field, "h-24 py-2")} maxLength={4000} placeholder={draft.kind === "project" ? "What to make, and how it will be marked" : "Write to your class"} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
              <div className="grid gap-2 sm:grid-cols-2">
                <input className={field} type="url" maxLength={500} placeholder="Link (optional), e.g. a Wisdawn lesson" value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} />
                {draft.kind === "project" ? <input className={field} type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} aria-label="Due date" /> : null}
              </div>
              <button className="h-11 rounded-xl bg-brand font-bold text-white">Post to the class</button>
            </form>
          ) : null}
          {data.posts.length ? (
            data.posts.map((p) => <PostCard key={p.id} p={p} author={nameOf(p.author)} teacher={teacher} me={me} work={work} onChange={load} />)
          ) : (
            <p className="glass rounded-xl p-5 text-small font-semibold text-fg-2">Nothing posted yet.</p>
          )}
        </div>
      ) : tab === "projects" ? (
        <div className="grid gap-3">
          {projects.length ? projects.map((p) => <PostCard key={p.id} p={p} author={nameOf(p.author)} teacher={teacher} me={me} work={work} onChange={load} nameOf={nameOf} />) : <p className="glass rounded-xl p-5 text-small font-semibold text-fg-2">No projects yet.</p>}
        </div>
      ) : (
        <ul className="glass grid gap-1 rounded-xl p-3">
          {data.members.map((m) => (
            <li key={m.user_id} className="grid gap-2 rounded-lg px-2 py-2">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-ink-soft font-bold text-ink">{(m.display_name ?? "?").slice(0, 1).toUpperCase()}</span>
                <span className="flex-1 font-semibold">{m.display_name ?? "Member"}</span>
                <span className="rounded-full bg-subtle px-2 py-0.5 text-caption font-bold capitalize">{m.role}</span>
                {teacher && m.role === "student" ? (
                  <button type="button" onClick={() => setGiving(giving === m.user_id ? null : m.user_id)} className="inline-flex h-8 items-center gap-1 rounded-full bg-ink-soft px-3 text-caption font-bold text-ink">
                    <Award className="size-3.5" aria-hidden /> Certificate
                  </button>
                ) : null}
              </div>
              {giving === m.user_id ? (
                <form
                  className="grid gap-2 rounded-xl bg-subtle p-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void issueToStudent(id, m.user_id, award.title, award.description)
                      .then(() => {
                        toast({ title: `Certificate given to ${m.display_name ?? "the student"}`, body: "It has a public check page and appears in their Certificates.", tone: "ok" });
                        setGiving(null);
                        setAward({ title: "", description: "" });
                      })
                      .catch((er) => toast({ title: "Not given", body: credentialError(er), tone: "warn" }));
                  }}
                >
                  <input className={field} required minLength={2} maxLength={120} placeholder="What for, e.g. Space mission planner" value={award.title} onChange={(e) => setAward({ ...award, title: e.target.value })} />
                  <textarea className={cn(field, "h-20 py-2")} maxLength={600} placeholder="What they did and learnt" value={award.description} onChange={(e) => setAward({ ...award, description: e.target.value })} />
                  <p className="text-caption font-semibold text-fg-3">Your name and this class appear on the certificate&apos;s check page. You can withdraw it later.</p>
                  <button className="h-10 rounded-xl bg-brand font-bold text-white">Give certificate</button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PostCard({ p, author, teacher, me, work, onChange, nameOf }: { p: Post; author: string; teacher: boolean; me: string; work: Submission[]; onChange: () => void; nameOf?: (id: string) => string }) {
  const { toast } = useToast();
  const mine = work.find((w) => w.post_id === p.id && w.student === me);
  const all = work.filter((w) => w.post_id === p.id);
  const [answer, setAnswer] = useState({ body: mine?.body ?? "", link: mine?.link ?? "" });
  const [marks, setMarks] = useState<Record<string, { g: string; f: string }>>({});
  const Icon = p.kind === "project" ? ClipboardList : p.kind === "material" ? BookOpen : Megaphone;
  return (
    <article className="glass grid gap-2 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-soft text-ink">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-h3 font-[650]">{p.title}</p>
          <p className="text-caption font-semibold text-fg-3">
            {author} · {new Date(p.created_at).toLocaleDateString()}
            {p.due ? (
              <span className="ml-2 inline-flex items-center gap-1 text-ink">
                <Calendar className="size-3.5" aria-hidden /> due {p.due}
              </span>
            ) : null}
          </p>
        </div>
        {teacher ? (
          <button type="button" aria-label="Delete post" onClick={() => void deletePost(p.id).then(onChange)} className="grid size-9 place-items-center rounded-full hover:bg-subtle">
            <Trash2 className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
      {p.body ? <p className="whitespace-pre-wrap">{p.body}</p> : null}
      {p.link ? (
        <a href={p.link} className="text-small font-bold text-ink underline" target={p.link.startsWith("/") ? undefined : "_blank"} rel="noreferrer">
          {p.link}
        </a>
      ) : null}
      {p.kind === "project" && !teacher ? (
        <div className="mt-2 grid gap-2 rounded-xl bg-subtle p-3">
          {mine?.graded_at ? (
            <p className="font-bold text-ok">
              Marked: {mine.grade} · {mine.feedback}
            </p>
          ) : null}
          <textarea className={cn(field, "h-24 py-2")} maxLength={8000} placeholder="Your work, or what you made and what you learnt" value={answer.body} onChange={(e) => setAnswer({ ...answer, body: e.target.value })} disabled={Boolean(mine?.graded_at)} />
          <input className={field} type="url" placeholder="Link to your work (a doc, a video, a reel)" value={answer.link} onChange={(e) => setAnswer({ ...answer, link: e.target.value })} disabled={Boolean(mine?.graded_at)} />
          {!mine?.graded_at ? (
            <button
              type="button"
              onClick={() =>
                void handIn(p.id, p.class_id, answer.body, answer.link)
                  .then(() => {
                    toast({ title: mine ? "Work updated" : "Handed in", tone: "ok" });
                    onChange();
                  })
                  .catch((e) => toast({ title: "Not handed in", body: classError(e), tone: "warn" }))
              }
              className="h-11 rounded-xl bg-brand font-bold text-white"
            >
              {mine ? "Update my work" : "Hand in"}
            </button>
          ) : null}
        </div>
      ) : null}
      {p.kind === "project" && teacher ? (
        <div className="mt-2 grid gap-2">
          <p className="text-small font-bold">{all.length} handed in</p>
          {all.map((w) => (
            <div key={w.id} className="grid gap-2 rounded-xl bg-subtle p-3">
              <p className="font-bold">{nameOf ? nameOf(w.student) : "Student"}</p>
              {w.body ? <p className="whitespace-pre-wrap text-small">{w.body}</p> : null}
              {w.link ? (
                <a href={w.link} target="_blank" rel="noreferrer" className="text-small font-bold text-ink underline">
                  {w.link}
                </a>
              ) : null}
              <div className="grid gap-2 sm:grid-cols-[120px_1fr_auto]">
                <input className={field} placeholder="Grade" maxLength={20} value={marks[w.id]?.g ?? w.grade ?? ""} onChange={(e) => setMarks({ ...marks, [w.id]: { g: e.target.value, f: marks[w.id]?.f ?? w.feedback ?? "" } })} />
                <input className={field} placeholder="Feedback" maxLength={2000} value={marks[w.id]?.f ?? w.feedback ?? ""} onChange={(e) => setMarks({ ...marks, [w.id]: { g: marks[w.id]?.g ?? w.grade ?? "", f: e.target.value } })} />
                <button
                  type="button"
                  onClick={() =>
                    void grade(w.id, marks[w.id]?.g ?? w.grade ?? "", marks[w.id]?.f ?? w.feedback ?? "")
                      .then(() => {
                        toast({ title: "Marked", tone: "ok" });
                        onChange();
                      })
                      .catch((e) => toast({ title: "Not marked", body: classError(e), tone: "warn" }))
                  }
                  className="h-11 rounded-xl bg-brand px-4 font-bold text-white"
                >
                  Save mark
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </article>
  );
}
