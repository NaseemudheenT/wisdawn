"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, Clock, GraduationCap, Loader2, MessageCircleQuestion, Pause, Play, Send, Sparkles, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { readLearner } from "@/lib/learner-store";
import { courses } from "@/lib/courses";
import { canSpeak, speak, stopSpeech } from "@/lib/speech";
import { openWis } from "@/components/wis/wis";
import { isTeacherId, TEACHER_LIST, TEACHERS, teacherFor, type TeacherId } from "@/lib/teachers";
import { lessonRequest, parseLesson, readTasks, writeTasks, type ClassTask, type Lesson } from "@/lib/classroom";
import { TeacherPortrait, type TeacherMood } from "./teacher-portrait";
import "./classroom.css";

/** Asks the teacher (through the Wis AI route, with the learner's age so the same safety rules apply). */
async function askTeacher(teacher: TeacherId, prompt: string, history: { role: "user" | "assistant"; content: string }[] = []): Promise<string> {
  const p = readLearner()?.profile;
  const r = await fetch("/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      messages: [...history.slice(-8), { role: "user", content: prompt }],
      name: TEACHERS[teacher].name,
      teacher,
      mode: "teacher",
      search: false,
      learner: { name: p?.name, ageGroup: p?.ageGroup, native: p?.nativeLanguage, country: p?.country, course: p?.courses?.[0] },
    }),
  });
  if (!r.ok) throw new Error(r.status === 429 ? "The teachers are very busy right now. Try again in a minute." : "The class couldn't start just now. Check your connection and try again.");
  const out = await r.text();
  return out.split("\u001eSOURCES")[0].split("\u001eSUGGEST")[0].replace(/\u001eSEARCH/g, "").trim();
}

const IDEAS: Record<TeacherId, string[]> = {
  luna: ["Present perfect tense", "Ordering food politely", "Pronouncing the th sound", "Writing a short email"],
  nova: ["Newton's laws of motion", "Fractions made simple", "How the heart pumps blood", "What is an algorithm?"],
  ella: ["Making a monthly budget", "How a small business makes profit", "Setting goals that work", "Thinking through a decision"],
};

/**
 * The virtual classroom: an AI teacher stands in a lit studio beside a smart board and teaches a real lesson, part by
 * part, reading each part aloud (the portrait speaks while it does), then practice questions with feedback, a summary
 * and a revision task saved to your list. Questions can be asked at any time.
 */
export function Classroom() {
  const [teacher, setTeacher] = useState<TeacherId>("nova");
  const [topic, setTopic] = useState("");
  const [minutes, setMinutes] = useState(15);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [mood, setMood] = useState<TeacherMood>("idle");
  const [talking, setTalking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Record<number, string>>({});
  const [question, setQuestion] = useState("");
  const [replies, setReplies] = useState<{ q: string; a: string }[]>([]);
  const [tasks, setTasks] = useState<ClassTask[]>([]);
  const [saved, setSaved] = useState(false);
  const spoken = useRef(-1);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = new URLSearchParams(window.location.search);
      const who = q.get("teacher");
      const course = readLearner()?.profile?.courses?.[0];
      const c = courses.find((x) => x.id === course);
      setTeacher(isTeacherId(who) ? who : teacherFor(course, c?.kind).id);
      if (q.get("topic")) setTopic(q.get("topic")!.slice(0, 120));
      setTasks(readTasks());
      setVoiceOn(canSpeak());
    }, 0);
    return () => {
      window.clearTimeout(t);
      stopSpeech();
    };
  }, []);

  const T = TEACHERS[teacher];
  const say = useCallback(
    (text: string) => {
      if (!voiceOn || !text) return;
      setTalking(true);
      setMood("speaking");
      speak(text, {
        rate: T.voice.rate,
        pitch: T.voice.pitch,
        accent: "en-GB",
        label: `${T.name} is teaching`,
        // The board always shows the words, so a device without voices just reads along quietly.
        quiet: true,
        onEnd: () => {
          setTalking(false);
          setMood("idle");
        },
      });
    },
    [T, voiceOn],
  );

  // The teacher reads each new part of the board aloud.
  useEffect(() => {
    if (!lesson || spoken.current === step) return;
    spoken.current = step;
    const s = lesson.slides[step];
    const text = s.kind === "intro" ? `${s.say} ${s.objectives.length ? `Today you will: ${s.objectives.join("; ")}.` : ""}` : s.kind === "part" ? `${s.say}${s.example ? ` For example: ${s.example}` : ""}` : s.kind === "practice" ? `Your turn. ${s.question}` : `${s.points.join(". ")}. ${s.say}`;
    const t = window.setTimeout(() => say(text), 350);
    return () => window.clearTimeout(t);
  }, [lesson, step, say]);

  const start = async (subject: string) => {
    const what = subject.trim();
    if (!what || busy) return;
    setBusy(true);
    setErr("");
    setMood("thinking");
    stopSpeech();
    try {
      const p = readLearner()?.profile;
      const raw = await askTeacher(teacher, lessonRequest(what, minutes, p?.level));
      const l = parseLesson(raw, what);
      spoken.current = -1;
      setLesson(l);
      setStep(0);
      setFeedback({});
      setReplies([]);
      setAnswer("");
      setSaved(false);
      setMood("idle");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "The class couldn't start. Try again.");
      setMood("idle");
    } finally {
      setBusy(false);
    }
  };

  const go = (n: number) => {
    if (!lesson) return;
    stopSpeech();
    setTalking(false);
    setMood("idle");
    setAnswer("");
    setStep(Math.max(0, Math.min(lesson.slides.length - 1, n)));
  };

  const check = async () => {
    const s = lesson?.slides[step];
    if (!s || s.kind !== "practice" || !answer.trim() || busy) return;
    setBusy(true);
    setMood("thinking");
    try {
      const reply = await askTeacher(teacher, `In our class I answered a practice question. Question: "${s.question}". Model answer: "${s.answer}". My answer: "${answer.trim()}". Start with exactly "Correct." or "Not quite." then give feedback in at most three short sentences, kindly.`);
      setFeedback((f) => ({ ...f, [step]: reply }));
      const right = /^correct/i.test(reply);
      setMood(right ? "celebrating" : "idle");
      say(reply);
      if (right) window.dispatchEvent(new CustomEvent("wisdawn:wis-buddy", { detail: { mood: "celebrating" } }));
    } catch (e) {
      setFeedback((f) => ({ ...f, [step]: e instanceof Error ? e.message : "Couldn't check that just now." }));
      setMood("idle");
    } finally {
      setBusy(false);
    }
  };

  const ask = async () => {
    const q = question.trim();
    if (!q || busy || !lesson) return;
    setBusy(true);
    setMood("thinking");
    setQuestion("");
    try {
      const a = await askTeacher(teacher, `We are in the class "${lesson.title}". My question: ${q} Answer in at most four short sentences.`);
      setReplies((r) => [...r, { q, a }]);
      say(a);
    } catch (e) {
      setReplies((r) => [...r, { q, a: e instanceof Error ? e.message : "Couldn't answer just now." }]);
      setMood("idle");
    } finally {
      setBusy(false);
    }
  };

  const saveTask = (task: string) => {
    if (!lesson) return;
    const next = [...tasks, { id: `${Date.now()}`, teacher, topic: lesson.title, task, done: false, at: Date.now() }];
    setTasks(next);
    writeTasks(next);
    setSaved(true);
  };
  const toggleTask = (id: string) => {
    const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTasks(next);
    writeTasks(next);
  };

  const slide = lesson?.slides[step];
  const total = lesson?.slides.length ?? 0;

  return (
    <div className="grid gap-4">
      {/* the session bar: who teaches, what, how long, how far */}
      <header className="glass flex flex-wrap items-center gap-3 rounded-[24px] px-4 py-3">
        <span className="grid size-11 place-items-center overflow-hidden rounded-full bg-[#0c1033] ring-2 ring-white/20">
          <TeacherPortrait id={teacher} size={44} face />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-[19px] font-bold leading-tight">{lesson ? lesson.title : "Virtual classroom"}</span>
          <span className="block text-caption font-semibold text-fg-2">
            {T.name}, AI teacher · {T.role}
            {lesson && slide?.kind === "intro" ? ` · ${slide.duration}` : ""}
          </span>
        </span>
        {lesson ? (
          <span className="ml-auto flex items-center gap-1.5" aria-label={`Part ${step + 1} of ${total}`}>
            {lesson.slides.map((_, i) => (
              <button key={i} type="button" onClick={() => go(i)} className={cn("h-2 rounded-full transition-all", i === step ? "w-7 bg-brand" : i < step ? "w-2 bg-brand/60" : "w-2 bg-fg-3/40")} aria-label={`Go to part ${i + 1}`} />
            ))}
          </span>
        ) : (
          <span className="ml-auto flex gap-1.5">
            {TEACHER_LIST.map((t) => (
              <button key={t.id} type="button" onClick={() => setTeacher(t.id)} aria-pressed={teacher === t.id} className={cn("h-9 rounded-full px-3.5 text-small font-bold", teacher === t.id ? "bg-brand text-white" : "bg-subtle text-fg-2 hover:text-fg")}>
                {t.name}
              </button>
            ))}
          </span>
        )}
      </header>

      {/* the classroom: studio, light, teacher and smart board */}
      <section className="cr-room relative overflow-hidden rounded-[32px]" aria-label={`${T.name}'s classroom`}>
        <span className="cr-beam" aria-hidden />
        <span className="cr-floor" aria-hidden />
        <span className="cr-dust" aria-hidden />
        <div className="relative z-[2] grid gap-4 p-4 sm:p-6 lg:grid-cols-[280px_1fr] lg:items-end">
          {/* the teacher on a lit stage */}
          <div className="relative flex flex-col items-center">
            <span className="cr-stage" aria-hidden />
            <motion.div key={teacher} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 22 }} className="relative">
              <TeacherPortrait id={teacher} mood={busy ? "thinking" : mood} size={230} className="drop-shadow-[0_30px_40px_rgb(2_6_30/0.6)]" />
            </motion.div>
            <p className="relative mt-1 rounded-full bg-[#050a24]/70 px-3 py-1 text-caption font-bold text-white ring-1 ring-white/15 backdrop-blur" aria-live="polite">
              {busy ? `${T.name} is preparing…` : talking ? `${T.name} is teaching` : lesson ? "Listening" : `${T.name} is ready`}
            </p>
          </div>

          {/* the smart board */}
          <div className="cr-board relative min-h-[380px] overflow-hidden rounded-[22px] p-5 text-white sm:p-7">
            <span className="cr-board-sheen" aria-hidden />
            <AnimatePresence mode="wait">
              {!lesson ? (
                <motion.div key="pick" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="relative grid gap-4">
                  <p className="inline-flex items-center gap-2 text-small font-bold text-[#9ec5ff]">
                    <GraduationCap className="size-4" aria-hidden /> A real lesson with {T.name}
                  </p>
                  <h2 className="font-display text-[30px] font-bold leading-tight">What shall we learn today?</h2>
                  <form
                    className="flex flex-wrap gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void start(topic);
                    }}
                  >
                    <label className="min-w-[220px] flex-1">
                      <span className="sr-only">Topic</span>
                      <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={`A topic for ${T.name}, for example “${IDEAS[teacher][0]}”`} maxLength={120} className="h-12 w-full rounded-full border border-white/15 bg-[#050a24]/70 px-5 text-body font-semibold text-white placeholder:text-white/45 outline-none focus:border-[#8ab4ff]" />
                    </label>
                    <label className="flex h-12 items-center gap-2 rounded-full border border-white/15 bg-[#050a24]/70 px-4 text-small font-bold">
                      <Clock className="size-4 text-[#9ec5ff]" aria-hidden />
                      <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="bg-transparent outline-none" aria-label="Class length">
                        {[10, 15, 20, 30].map((m) => (
                          <option key={m} value={m} className="text-black">
                            {m} min
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="submit" disabled={busy || !topic.trim()} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-[#0b1026] disabled:opacity-50">
                      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Play className="size-4" aria-hidden />} Start class
                    </button>
                  </form>
                  <div className="flex flex-wrap gap-2">
                    {IDEAS[teacher].map((i) => (
                      <button key={i} type="button" onClick={() => (setTopic(i), void start(i))} disabled={busy} className="rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-small font-bold text-white/85 hover:bg-white/15 disabled:opacity-50">
                        {i}
                      </button>
                    ))}
                  </div>
                  {err ? <p className="text-small font-bold text-[#fca5a5]">{err}</p> : null}
                  <p className="text-caption font-semibold text-white/55">{T.name} is an AI teacher. Lessons are written by AI for you; check important facts with your course material.</p>
                </motion.div>
              ) : slide ? (
                <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: "spring", stiffness: 260, damping: 26 }} className="relative grid gap-4">
                  {slide.kind === "intro" ? (
                    <>
                      <p className="text-small font-bold text-[#9ec5ff]">Today&apos;s class · {slide.duration}</p>
                      <h2 className="font-display text-[34px] font-bold leading-tight">{slide.title}</h2>
                      <p className="text-body font-semibold text-white/80">{slide.say}</p>
                      {slide.objectives.length ? (
                        <div>
                          <p className="text-small font-extrabold text-white/70">By the end you will be able to</p>
                          <ul className="mt-2 grid gap-2">
                            {slide.objectives.map((o) => (
                              <li key={o} className="flex gap-2.5 text-body font-semibold">
                                <Sparkles className="mt-1 size-4 shrink-0 text-[#F5C451]" aria-hidden /> {o}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </>
                  ) : slide.kind === "part" ? (
                    <>
                      <p className="text-small font-bold text-[#9ec5ff]">Part {step} of {lesson.slides.filter((s) => s.kind === "part").length}</p>
                      <h2 className="font-display text-[30px] font-bold leading-tight">{slide.heading}</h2>
                      <ul className="grid gap-2.5">
                        {slide.points.map((p, i) => (
                          <motion.li key={p} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.12 }} className="flex gap-3 text-[18px] font-semibold leading-snug">
                            <span className="mt-2 size-2 shrink-0 rounded-full bg-[#60A5FA] shadow-[0_0_10px_#60A5FA]" aria-hidden /> {p}
                          </motion.li>
                        ))}
                      </ul>
                      {slide.example ? (
                        <p className="rounded-2xl border border-[#F5C451]/40 bg-[#F5C451]/10 px-4 py-3 text-body font-semibold">
                          <span className="font-extrabold text-[#F5C451]">Example · </span>
                          {slide.example}
                        </p>
                      ) : null}
                      <p className="text-small font-semibold text-white/60">{slide.say}</p>
                    </>
                  ) : slide.kind === "practice" ? (
                    <>
                      <p className="text-small font-bold text-[#9ec5ff]">Practice</p>
                      <h2 className="font-display text-[26px] font-bold leading-snug">{slide.question}</h2>
                      <form
                        className="flex flex-wrap gap-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void check();
                        }}
                      >
                        <label className="min-w-[220px] flex-1">
                          <span className="sr-only">Your answer</span>
                          <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer" maxLength={400} className="h-12 w-full rounded-full border border-white/15 bg-[#050a24]/70 px-5 font-semibold text-white placeholder:text-white/45 outline-none focus:border-[#8ab4ff]" />
                        </label>
                        <button type="submit" disabled={busy || !answer.trim()} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 font-bold text-[#0b1026] disabled:opacity-50">
                          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />} Check
                        </button>
                      </form>
                      {feedback[step] ? (
                        <p className={cn("rounded-2xl px-4 py-3 font-semibold", /^correct/i.test(feedback[step]) ? "bg-[#10b981]/15 text-[#a7f3d0] ring-1 ring-[#10b981]/40" : "bg-white/8 text-white/90 ring-1 ring-white/15")}>{feedback[step]}</p>
                      ) : null}
                      {feedback[step] && slide.answer ? <p className="text-small font-semibold text-white/60">Model answer: {slide.answer}</p> : null}
                    </>
                  ) : (
                    <>
                      <p className="text-small font-bold text-[#9ec5ff]">Summary</p>
                      <h2 className="font-display text-[30px] font-bold leading-tight">What you learned</h2>
                      <ul className="grid gap-2">
                        {slide.points.map((p) => (
                          <li key={p} className="flex gap-2.5 text-[17px] font-semibold">
                            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#34d399]" aria-hidden /> {p}
                          </li>
                        ))}
                      </ul>
                      <div className="rounded-2xl border border-white/15 bg-white/6 p-4">
                        <p className="text-small font-extrabold text-[#F5C451]">Revision task</p>
                        <p className="mt-1 font-semibold">{slide.task}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" onClick={() => saveTask(slide.task)} disabled={saved} className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-small font-bold text-[#0b1026] disabled:opacity-60">
                            {saved ? <Check className="size-4" aria-hidden /> : <Sparkles className="size-4" aria-hidden />} {saved ? "Saved to your tasks" : "Save to my tasks"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openWis(`Be my study advisor: I just finished a class with ${T.name} on "${lesson.title}". Plan my next sessions this week (with Luna, Nova or Ella as fits) and when to do this revision task: "${slide.task}". Ask me before anything is final.`, true)}
                            className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-small font-bold ring-1 ring-white/20 hover:bg-white/15"
                          >
                            Plan my next sessions with Wis
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {lesson ? (
              <div className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white/10 px-4 text-small font-bold ring-1 ring-white/15 disabled:opacity-40">
                  <ArrowLeft className="size-4" aria-hidden /> Back
                </button>
                {voiceOn ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (talking) {
                        stopSpeech();
                        setTalking(false);
                        setMood("idle");
                      } else {
                        spoken.current = -1;
                        setStep((s) => s);
                        const s = lesson.slides[step];
                        say(s.kind === "part" ? s.say : s.kind === "intro" ? s.say : s.kind === "practice" ? s.question : s.say);
                      }
                    }}
                    className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white/10 px-4 text-small font-bold ring-1 ring-white/15"
                  >
                    {talking ? <Pause className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />} {talking ? "Pause" : "Hear it again"}
                  </button>
                ) : null}
                {step < total - 1 ? (
                  <button type="button" onClick={() => go(step + 1)} className="ml-auto inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-small font-bold text-[#0b1026]">
                    Next <ArrowRight className="size-4" aria-hidden />
                  </button>
                ) : (
                  <button type="button" onClick={() => (stopSpeech(), setLesson(null), setTopic(""))} className="ml-auto inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-small font-bold text-[#0b1026]">
                    New class <ArrowRight className="size-4" aria-hidden />
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* questions during the class, and the revision tasks from all classes */}
      <div className="grid gap-4 lg:grid-cols-2">
        {lesson ? (
          <section className="glass rounded-[24px] p-4" aria-labelledby="ask-h">
            <h2 id="ask-h" className="inline-flex items-center gap-2 font-display text-h3 font-bold">
              <MessageCircleQuestion className="size-5" aria-hidden /> Ask {T.name}
            </h2>
            <ul className="mt-3 grid gap-2">
              {replies.map((r, i) => (
                <li key={i} className="rounded-2xl bg-subtle p-3 text-small">
                  <p className="font-bold">{r.q}</p>
                  <p className="mt-1 font-semibold text-fg-2">{r.a}</p>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void ask();
              }}
            >
              <label className="flex-1">
                <span className="sr-only">Your question</span>
                <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={`Ask ${T.name} about this class`} maxLength={300} className="h-11 w-full rounded-full border border-line bg-canvas/60 px-4 font-semibold outline-none focus:border-brand" />
              </label>
              <button type="submit" disabled={busy || !question.trim()} className="grid size-11 place-items-center rounded-full bg-brand text-white disabled:opacity-50" aria-label="Ask">
                <Send className="size-4" aria-hidden />
              </button>
            </form>
          </section>
        ) : null}
        <section className={cn("glass rounded-[24px] p-4", !lesson && "lg:col-span-2")} aria-labelledby="tasks-h">
          <h2 id="tasks-h" className="font-display text-h3 font-bold">
            Your revision tasks
          </h2>
          {tasks.length ? (
            <ul className="mt-3 grid gap-2">
              {tasks
                .slice()
                .reverse()
                .slice(0, 8)
                .map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => toggleTask(t.id)} aria-pressed={t.done} className="flex w-full items-start gap-3 rounded-2xl bg-subtle p-3 text-left">
                      {t.done ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-ok" aria-hidden /> : <Circle className="mt-0.5 size-5 shrink-0 text-fg-3" aria-hidden />}
                      <span className="min-w-0">
                        <span className={cn("block font-bold", t.done && "text-fg-3 line-through")}>{t.task}</span>
                        <span className="block text-caption font-semibold text-fg-3">
                          {TEACHERS[t.teacher].name} · {t.topic}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="mt-2 text-small font-semibold text-fg-2">Finish a class and save its revision task: it appears here, and Wis can fit it into your week.</p>
          )}
          <Link href="/wis" className="mt-3 inline-flex text-small font-bold text-brand">
            Chat with your teachers instead
          </Link>
        </section>
      </div>
    </div>
  );
}
