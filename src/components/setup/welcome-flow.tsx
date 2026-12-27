"use client";

import { WisdawnIdChip } from "@/components/account/wisdawn-id-chip";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { LockKeyhole, ArrowLeft, ArrowRight, Camera, Check, KeyRound, Loader2, Lock, Mic, ShieldCheck, Sparkles, Hand } from "lucide-react";
import { CameraFace } from "@/components/account/camera-face";
import { ageFrom, ageGroupFor } from "@/lib/audience";
import { COMBOS, courses, FREE_COURSE_LIMIT, KIND_INFO, ROYAL_COURSE_LIMIT } from "@/lib/courses";
import { APP_LANGUAGES } from "@/lib/languages";
import { setAppLanguage } from "@/lib/i18n";
import { explainThenAsk } from "@/lib/permissions";
import { setReminder } from "@/lib/reminders";
import { cn } from "@/lib/cn";
import { setActiveCourse } from "@/lib/active-course";
import { ENVIRONMENTS, envIdFor, lookFor, plateSrc } from "@/lib/environments";
import { currentLight } from "@/lib/light-phase";
import { SetupProgress, type SetupStep } from "./setup-progress";
import { IdReveal } from "./id-reveal";
import { SetPasswordForm } from "@/components/account/password-forms";
import { RecCtor } from "@/components/wis/brain";
import { WisOrb } from "@/components/wis/orb";
import { setWisWake } from "@/components/wis/wis";
import { AvatarEditor, fitToGender } from "@/components/art/avatar";
import { FaceIdGlyph } from "@/components/account/face-id";
import { currentAccountId, ensureAccounts, fixId, keyErrorMessage, previewId, setAccountName, setReservedId, useAccounts } from "@/lib/accounts";
import { idNamePart } from "@/lib/wisdawn-id";
import { assignWisdawnId, claimFounder, cloud } from "@/lib/cloud";
import { markCloudAccount, create, deviceKeyReady, prepare, type Created, type KeyKind } from "@/lib/passkey-account";
import { dayKey, saveProfile, type AboutMe, type Institution, type Look, type StartLevel } from "@/lib/learner-store";
import { autoLook, countries, genders, goals, languages, levelsFor, MONTHS, validDate, type Gender } from "./setup-form";
import { courseFor, DREAMS, HOBBIES } from "./about-pickers";
import { PlaceSearch } from "./place-search";
import { useWisGuide, WisFlyer } from "./wis-guide";
import type { VoiceAnswer, VoiceOptions } from "./wis-voice";
import { requestPermission } from "@/lib/permissions";
import { CourseIcon, Glyph } from "@/components/ui/glyph";

/**
 * Setup as a conversation with Wis: it starts by meeting Wis, who then flies beside every step as a small glowing orb
 * until setup is done. With voice on, Wis asks each question aloud, listens, fills in the answer and moves on, so the
 * whole setup can be done by talking (wis-guide.tsx, wis-voice.ts). One question at a time, so it is quick, calm and clear. Wisdawn learns who the
 * learner is (name, age, where they study, what they love, their dream) and fits everything to them. The account
 * is made with Face ID or a passkey only: no email, no password. Every step is needed (nothing is skipped), and the
 * learner is told plainly why each question is asked and who sees the answer.
 */

/** Which course fits a dream or a hobby best (the learner always chooses). */
const FIT: [RegExp, string][] = [
  [/astronaut|space|pilot/i, "space"],
  [/marine|ocean|swim/i, "oceans"],
  [/doctor|nurse|fitness|yoga|athlete|football|basket|cricket/i, "body"],
  [/software|coding|robot|gaming|engineer/i, "coding"],
  [/scientist|science/i, "technology"],
  [/entrepreneur|business|fashion/i, "business"],
  [/lawyer|leader|journalist/i, "civics"],
  [/planet|nature|animal/i, "climate"],
  [/chess|puzzle/i, "chess"],
  [/travel|language/i, "english"],
];

const STUDY = [
  { id: "school", label: "At school", icon: "🏫" },
  { id: "college", label: "At college", icon: "🎓" },
  { id: "university", label: "At university", icon: "🏛️" },
  { id: "working", label: "Working", icon: "💼" },
  { id: "self", label: "Learning on my own", icon: "🌱" },
] as const;

const TIMES = [
  { id: "morning", label: "Morning", icon: "🌅", time: "08:00" },
  { id: "afternoon", label: "Afternoon", icon: "☀️", time: "14:00" },
  { id: "evening", label: "Evening", icon: "🌇", time: "18:30" },
  { id: "night", label: "Night", icon: "🌙", time: "21:00" },
] as const;

type StepId = "hello" | "name" | "birthday" | "you" | "study" | "place" | "hobbies" | "dream" | "course" | "level" | "rhythm" | "look" | "account";

const field = "h-14 w-full rounded-2xl border-2 border-line bg-elevated/80 px-5 text-lead font-semibold text-fg outline-none transition-colors placeholder:font-medium placeholder:text-fg-3 focus:border-ink";
const chip = (on: boolean) =>
  cn(
    "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2 text-small font-bold transition-[background,border-color,transform] active:scale-95",
    on ? "border-ink bg-ink-soft text-fg shadow-[0_0_0_4px_rgb(124_104_255/0.14)]" : "border-line bg-elevated/70 text-fg-2 hover:border-line-strong hover:text-fg",
  );

/** Guess the learner's country from the device's time zone (they can change it). */
function guessCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const map: Record<string, string> = {
      "Asia/Kolkata": "India", "Asia/Calcutta": "India", "Europe/London": "United Kingdom", "America/New_York": "United States", "America/Chicago": "United States", "America/Los_Angeles": "United States", "America/Denver": "United States",
      "Asia/Dubai": "United Arab Emirates", "Asia/Riyadh": "Saudi Arabia", "Asia/Qatar": "Qatar", "Asia/Kuwait": "Kuwait", "Asia/Muscat": "Oman", "Asia/Bahrain": "Bahrain", "Australia/Sydney": "Australia", "Australia/Melbourne": "Australia",
      "America/Toronto": "Canada", "America/Vancouver": "Canada", "Europe/Paris": "France", "Europe/Madrid": "Spain", "Europe/Berlin": "Germany", "Europe/Rome": "Italy", "Asia/Tokyo": "Japan", "Asia/Singapore": "Singapore",
      "Asia/Karachi": "Pakistan", "Asia/Dhaka": "Bangladesh", "Asia/Colombo": "Sri Lanka", "Asia/Kathmandu": "Nepal", "Africa/Cairo": "Egypt", "Africa/Lagos": "Nigeria", "Africa/Nairobi": "Kenya", "Asia/Jakarta": "Indonesia", "Asia/Kuala_Lumpur": "Malaysia", "Asia/Manila": "Philippines",
    };
    return map[tz] ?? "";
  } catch {
    return "";
  }
}

export function WelcomeFlow({ onStart }: { onStart?: () => void }) {
  const router = useRouter();
  const accounts = useAccounts();
  const me = accounts.list.find((a) => a.id === accounts.current);

  const [appLang, setAppLang] = useState("en");
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [country, setCountry] = useState("");
  const [native, setNative] = useState("");
  const [status, setStatus] = useState<NonNullable<AboutMe["status"]> | "">("");
  const [place, setPlace] = useState<Institution | null>(null);
  const [studyYear, setStudyYear] = useState("");
  const [subject, setSubject] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [section, setSection] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [termSystem, setTermSystem] = useState<"semesters" | "trimesters" | "quarters" | "years" | "none">("semesters");
  const [term, setTerm] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [hobbies, setHobbies] = useState<string[]>([]);
  const [dream, setDream] = useState("");
  const [dreamNote, setDreamNote] = useState("");
  // Up to 3 courses; the first one chosen is where Wisdawn starts.
  const [picks, setPicks] = useState<string[]>([]);
  const course = picks[0] ?? "";
  const togglePick = (id: string) => setPicks((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length < FREE_COURSE_LIMIT ? [...l, id] : l));
  const [level, setLevel] = useState<StartLevel | "">("");
  const [picked, setPicked] = useState<string[]>([]);
  const [minutes, setMinutes] = useState(10);
  const [studyTime, setStudyTime] = useState<NonNullable<AboutMe["studyTime"]>>("evening");
  const [look, setLook] = useState<Look>({});
  const [lookTouched, setLookTouched] = useState(false);
  const [heyWis, setHeyWis] = useState(true);
  // Setting up by talking to Wis (chosen on the first step; Wis can be tapped to talk at any step).
  const [voice, setVoice] = useState(false);
  const [canHear, setCanHear] = useState(false);
  const [keys, setKeys] = useState({ face: false, passkey: false });
  const [account, setAccount] = useState<Created | null>(null);
  const [camOpen, setCamOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [keyBusy, setKeyBusy] = useState<KeyKind | null>(null);
  const [keyError, setKeyError] = useState("");
  const [cloudReady, setCloudReady] = useState<boolean | null>(null);
  // The Wisdawn ID, reserved in the cloud as the last step opens (before the face or passkey is made, so the key
  // is made for, and named with, this exact ID).
  const [reserved, setReserved] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [steps, setSteps] = useState<SetupStep[] | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setCanHear(Boolean(RecCtor()));
      setCountry((c) => c || guessCountry());
    }, 0);
    void deviceKeyReady().then(setKeys);
    return () => window.clearTimeout(t);
  }, []);

  const dateError = validDate(year, month, day);
  const birthDate = dateError === "" ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : "";
  const age = birthDate ? ageFrom(birthDate) : null;
  const ageError = age !== null && age < 4 ? "Wisdawn is for learners aged 4 and over." : age !== null && age > 110 ? "Please check the year of birth." : "";
  const child = age !== null && age < 13;
  const first = name.trim().split(/\s+/)[0] ?? "";
  const handle = useMemo(() => (me ? previewId(me.id, idNamePart(first)) : ""), [me, first]);

  const order: StepId[] = useMemo(() => {
    const list: StepId[] = ["hello", "name", "birthday", "you", "study"];
    if (status && status !== "working" && status !== "self") list.push("place");
    list.push("hobbies", "dream", "course");
    if (["english", "french", "spanish", "coding", "chess"].includes(course)) list.push("level");
    list.push("rhythm", "look", "account");
    return list;
  }, [status, course]);
  const [at, setAt] = useState<StepId>("hello");
  const index = Math.max(0, order.indexOf(at));
  const [dir, setDir] = useState(1);
  const go = (delta: number) => {
    const next = order[Math.min(order.length - 1, Math.max(0, index + delta))];
    setDir(delta);
    setAt(next);
  };

  // The account step fetches the cloud challenge as soon as it opens, so the tap goes straight to Face ID.
  useEffect(() => {
    if (at !== "account" || account) return;
    let alive = true;
    void (async () => {
      setOrigin(window.location.origin);
      const p = await prepare().catch(() => null);
      if (!alive) return;
      setCloudReady(Boolean(p));
      const acct = currentAccountId() || ensureAccounts()[0].id;
      const session = (await cloud()?.auth.getSession().catch(() => null))?.data.session;
      if (session) {
        try {
          // The founder (name "Wisdawn", while the founder claim is open) receives wisdawn.founder here.
          const founder = await claimFounder(first).catch(() => null);
          const id = founder ?? (await assignWisdawnId(first, handle || previewId(acct, first)));
          if (alive) setReserved(id);
          return;
        } catch {}
      }
      if (alive) setReserved(handle || previewId(acct, first));
    })();
    return () => {
      alive = false;
    };
    // The step reserves once, with the name given earlier in setup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, account]);

  // Fit the avatar to the age and gender until the learner changes it themselves.
  const fitLook = (g: Gender | "", a: number | null) => {
    if (a === null || lookTouched) return;
    setLook(autoLook(g, a, first || "learner"));
  };

  const label = (list: { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? id;
  const recommended = useMemo(() => {
    const hits = new Map<string, number>();
    const best = courseFor({ dream, hobbies });
    if (dream || hobbies.length) hits.set(best, 3);
    for (const text of [label(DREAMS, dream), dreamNote, ...hobbies.map((h) => label(HOBBIES, h))]) for (const [re, id] of FIT) if (text && re.test(text)) hits.set(id, (hits.get(id) ?? 0) + 1);
    return [...hits.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id).slice(0, 3);
  }, [dream, dreamNote, hobbies]);

  const can: Record<StepId, boolean> = {
    hello: true,
    name: first.length > 0,
    birthday: Boolean(birthDate) && !ageError,
    you: Boolean(country) && Boolean(gender),
    study: Boolean(status),
    place: Boolean(place) && (role === "teacher" ? subject.trim().length > 0 : studyYear.trim().length > 0),
    hobbies: hobbies.length > 0,
    dream: Boolean(dream) && dreamNote.trim().length >= 3,
    course: picks.length > 0,
    level: Boolean(level),
    rhythm: Boolean(studyTime) && minutes > 0,
    look: true,
    account: Boolean(account),
  };

  const wisLine: Record<StepId, string> = {
    hello: "Hi, I'm Wis, your guide. Let's set up Wisdawn together. You can talk to me, or tap, whichever is easier.",
    name: "First things first: what should I call you?",
    birthday: first ? `Nice to meet you, ${first}! When is your birthday? It lets me fit lessons to your age.` : "When is your birthday?",
    you: age !== null ? `${age} years young. Tell me a little more about you.` : "Tell me a little more about you.",
    study: "Where are you learning right now?",
    place: status === "university" ? "Which university? I'll find it so Wisdawn matches your studies." : status === "college" ? "Which college? I'll look it up." : "Which school? I'll look it up.",
    hobbies: "What do you love doing? Pick as many as you like.",
    dream: hobbies.length ? `${hobbies.slice(0, 2).map((h) => label(HOBBIES, h).toLowerCase()).join(" and ")}, great taste! Now the big one: what's your dream?` : "Now the big one: what's your dream?",
    course: dream && dream !== "unsure" ? `${label(DREAMS, dream)}, what a dream! Here's where I'd start, but you choose.` : "What would you like to learn first?",
    level: "How much do you know already?",
    rhythm: "How do you like to learn?",
    look: "Make your avatar. It's how friends will see you.",
    account: reserved ? `This is your Wisdawn ID, ${first}. Choose how you'll sign in on other devices: your face, a passkey or a password. On this device, Wisdawn then opens straight away. No email.` : "Making your Wisdawn ID…",
  };

  // Everything Wis can understand on each step, from the same lists the screen shows.
  const voiceOptions: VoiceOptions = useMemo(
    () => ({
      genders: genders.map((g) => ({ id: g.id, label: g.label })),
      countries,
      languages,
      study: STUDY.map((x) => ({ id: x.id, label: x.label })),
      hobbies: HOBBIES.map((h) => ({ id: h.id, label: h.label })),
      dreams: DREAMS.map((d) => ({ id: d.id, label: d.label })),
      combos: COMBOS.map((c) => ({ id: c.id, name: c.name, courses: c.courses })),
      courses: courses.filter((c) => c.live).map((c) => ({ id: c.id, label: c.name })),
      levels: levelsFor(course).map((l) => ({ id: l.id, label: l.title })),
      minutes: [5, 10, 15, 20, 30, 45],
      times: TIMES.map((t) => ({ id: t.id, label: t.label })),
      courseLimit: FREE_COURSE_LIMIT,
    }),
    [course],
  );
  /** Puts what Wis heard into the step, exactly as the matching taps would. */
  const applyVoice = (a: VoiceAnswer) => {
    if (a.name) setName(a.name.slice(0, 40));
    if (a.day || a.month || a.year) {
      const d = a.day ?? day;
      const m = a.month ?? month;
      const y = a.year ?? year;
      setDay(d);
      setMonth(m);
      setYear(y);
      if (validDate(y, m, d) === "") fitLook(gender, ageFrom(`${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`));
    }
    if (a.gender) {
      const g = a.gender as Gender;
      setGender(g);
      if (lookTouched) setLook((l) => fitToGender(l, g));
      else fitLook(g, age);
    }
    if (a.country) setCountry(a.country);
    if (a.native) setNative(a.native);
    if (a.status) {
      if (a.status !== status) setPlace(null);
      setStatus(a.status as NonNullable<AboutMe["status"]>);
    }
    if (a.hobbies) setHobbies((l) => [...new Set([...l, ...a.hobbies!])].slice(0, 10));
    if (a.dream) setDream(a.dream);
    if (a.dreamNote) setDreamNote(a.dreamNote);
    if (a.picks) setPicks(a.picks);
    if (a.level) setLevel(a.level as StartLevel);
    if (a.minutes) setMinutes(a.minutes);
    if (a.studyTime) setStudyTime(a.studyTime as NonNullable<AboutMe["studyTime"]>);
  };
  const guide = useWisGuide({ step: at, index, line: wisLine[at], complete: can[at], options: voiceOptions, voice: voice && !steps, setVoice, apply: applyVoice, go });

  const finish = async (made: Created) => {
    const c = courses.find((x) => x.id === course) ?? courses[0];
    const envId = c.env ? envIdFor(c.env) : null;
    const langName = APP_LANGUAGES.find((l) => l.code === appLang)?.english ?? "English";
    const acct = currentAccountId() || ensureAccounts()[0].id;
    const plan: SetupStep[] = [
      { id: "id", label: made.where === "cloud" ? "Reserving your Wisdawn ID worldwide" : "Creating your Wisdawn ID", state: "todo" },
      { id: "profile", label: `Saving your profile${age !== null ? ` and fitting Wisdawn to age ${age}` : ""}`, state: "todo" },
      ...(place ? [{ id: "place", label: place.verified ? `Confirming ${place.name}` : `Adding ${place.name}`, state: "todo" as const }] : []),
      { id: "wis", label: "Telling Wis about you", state: "todo" },
      { id: "lang", label: `Configuring Wisdawn in ${langName}`, state: "todo" },
      { id: "course", label: `Preparing your course: ${c.name}`, state: "todo" },
      ...(envId ? [{ id: "world", label: `Loading your world: ${ENVIRONMENTS[envId].name}`, state: "todo" as const }] : []),
      ...(heyWis && canHear ? [{ id: "hey", label: "Waking up Wis for “Hey Wis”", state: "todo" as const }] : []),
      { id: "reminder", label: `Your daily reminder (${TIMES.find((t) => t.id === studyTime)?.label.toLowerCase()})`, state: "todo" },
    ];
    const mark = (id: string, state: SetupStep["state"], note?: string) => setSteps((list) => (list ?? plan).map((x) => (x.id === id ? { ...x, state, note: note ?? x.note } : x)));
    const step = async (id: string, work: () => unknown | Promise<unknown>) => {
      if (!plan.some((x) => x.id === id)) return;
      mark(id, "doing");
      const t0 = performance.now();
      let note: string | undefined;
      try {
        const r = await work();
        if (typeof r === "string") note = r;
      } catch {
        note = "Skipped";
      }
      const left = 300 - (performance.now() - t0);
      if (left > 0) await new Promise((r) => window.setTimeout(r, left));
      mark(id, "done", note);
    };
    onStart?.();
    setSteps(plan);
    await step("id", async () => {
      // The account on this device takes the person's name with its ID (it was "Learner" until now), so the
      // sign-in page, the account list and the card all show who it is.
      setAccountName(acct, name.trim() || first);
      if (made.where === "cloud" && reserved) {
        setReservedId(acct, reserved);
        return `${reserved}, yours on every device`;
      }
      if (made.where === "cloud") {
        try {
          // The founder (name "Wisdawn", while the founder claim is open) receives wisdawn.founder here.
          const founder = await claimFounder(first).catch(() => null);
          const id = founder ?? (await assignWisdawnId(first, handle || previewId(acct, first)));
          setReservedId(acct, id);
          return `${id}, yours on every device`;
        } catch {
          fixId(acct, name.trim() || first, handle || previewId(acct, first));
          return `${handle}`;
        }
      }
      fixId(acct, name.trim() || first, handle || previewId(acct, first));
      return `${handle}`;
    });
    const about: AboutMe = {
      status: status || undefined,
      institution: place ?? undefined,
      year: studyYear.trim() || undefined,
      subject: subject.trim() || undefined,
      role,
      section: status === "school" ? section.trim() || undefined : undefined,
      department: status !== "school" ? section.trim() || undefined : undefined,
      academicYear: academicYear.trim() || undefined,
      termSystem: status !== "school" ? termSystem : undefined,
      term: status !== "school" && termSystem !== "none" ? term.trim() || undefined : undefined,
      graduationYear: role === "student" ? gradYear.trim() || undefined : undefined,
      hobbies,
      dream: dream || undefined,
      dreamWords: dreamNote.trim() || undefined,
      studyTime,
    };
    await step("profile", () =>
      saveProfile({
        name: name.trim(),
        look,
        ageGroup: age !== null ? ageGroupFor(age) : "",
        birthDate,
        gender: gender || undefined,
        nativeLanguage: native,
        country,
        level: (level || "zero") as StartLevel,
        goals: picked,
        dailyMinutes: minutes,
        joined: dayKey(),
        courses: picks.length ? picks : [c.id],
        appLanguage: appLang,
        about,
      }),
    );
    await step("place", () => (place?.verified ? `Found on ${place.source}` : "Saved as you typed it"));
    await step("wis", () => "Wis knows your name, your interests and your goals");
    await step("lang", () => setAppLanguage(appLang));
    await step("course", () => setActiveCourse(c.id));
    await step(
      "world",
      () =>
        new Promise<void>((resolve) => {
          if (!envId) return resolve();
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = plateSrc(envId, lookFor(ENVIRONMENTS[envId], currentLight()).plate, window.innerWidth > 1300 ? 2048 : 1600, "avif");
        }),
    );
    await step("hey", async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        setWisWake(true);
        return "Say “Hey Wis” any time";
      } catch {
        return "Microphone not allowed: tap Wis in the top bar instead";
      }
    });
    await step("reminder", async () => {
      if (await explainThenAsk("notifications")) {
        setReminder({ on: true, time: TIMES.find((t) => t.id === studyTime)?.time ?? "19:00" });
        return "On";
      }
      return "Not now";
    });
    // The new profile goes into the Wisdawn account straight away, so signing in on any other device (with the
    // password, a passkey or a code) brings it there at once.
    if (made.where === "cloud") void import("@/lib/cloud").then(({ pushProgress }) => pushProgress(true)).catch(() => {});
    // The account card is shown next (SetupProgress); "Start Wisdawn" opens the intro film once, then Home.
  };

  /**
   * Wisdawn Face: the account is made in the Wisdawn cloud straight away (no phone, no QR code) and locked on
   * this device with the camera face check. A passkey can be added later in Settings to open it on other devices.
   */
  const madeWithCamera = async () => {
    setCamOpen(false);
    setKeyError("");
    // prepare() opens the cloud account (anonymous sign-in); the account exists once a session does.
    await prepare().catch(() => null);
    const cloudOk = Boolean((await cloud()?.auth.getSession().catch(() => null))?.data.session);
    const made: Created = cloudOk
      ? { where: "cloud", note: "Locked with Wisdawn Face on this device. Add Face ID or a passkey in Settings to open it on your other devices too." }
      : { where: "device", note: "Locked with Wisdawn Face on this device." };
    setAccount(made);
    void finish(made);
  };

  // A password for the account: needs the cloud (the password is kept there), so a session is opened first.
  const cloudForPassword = async () => {
    if (!(await cloud()?.auth.getSession().catch(() => null))?.data.session) await prepare().catch(() => null);
    if (!(await cloud()?.auth.getSession().catch(() => null))?.data.session) throw new Error("The Wisdawn cloud isn't reachable right now, so a password can't be saved yet. Use Face ID or a passkey for now.");
  };
  const madeWithPassword = (id: string) => {
    markCloudAccount(id, name.trim() || first);
    setPwOpen(false);
    setKeyError("");
    const made: Created = { where: "cloud", note: "Locked with your password. Sign in anywhere with your Wisdawn ID and this password." };
    setAccount(made);
    void finish(made);
  };

  const makeKey = async (kind: KeyKind) => {
    setKeyError("");
    setKeyBusy(kind);
    try {
      // The passkey is labelled with the Wisdawn ID shown on screen (the one the cloud keeps for this account).
      const made = await create(kind, { id: reserved || handle || null, name: first || null });
      setAccount(made);
      void finish(made);
    } catch (e) {
      setKeyError(keyErrorMessage(e));
    } finally {
      setKeyBusy(null);
    }
  };

  const body: Record<StepId, ReactNode> = {
    hello: (
      <div className="grid gap-5">
        <div className="grid justify-items-center gap-5 rounded-[28px] bg-[radial-gradient(120%_100%_at_50%_0%,#2f2bb4_0%,#160f52_60%,#0b0820_100%)] px-5 pb-6 pt-7 text-center text-white">
          <motion.span className="grid place-items-center rounded-full shadow-[0_0_0_10px_rgb(140_120_255/0.12),0_24px_60px_-12px_rgb(110_90_255/0.9)]" animate={{ y: [0, -8, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}>
            <WisOrb state={guide.orb} size={128} />
          </motion.span>
          <p className="max-w-md text-body font-semibold text-white/85">I&apos;ll fly beside you through every step. Say your answers and I&apos;ll fill them in, or tap them yourself.</p>
          <div className="grid w-full max-w-md gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={async () => {
                if (canHear) await requestPermission("microphone");
                setVoice(true);
                go(1);
              }}
              className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-[#1b1670] shadow-[0_14px_30px_-12px_rgb(255_255_255/0.6)] transition-transform active:scale-95"
            >
              <Mic className="size-5" aria-hidden /> {canHear ? "Talk to Wis" : "Wis reads to me"}
            </button>
            <button type="button" onClick={() => go(1)} className="inline-flex h-13 items-center justify-center gap-2 rounded-full border-2 border-white/30 px-5 py-3 font-bold text-white transition-transform active:scale-95">
              <Hand className="size-5" aria-hidden /> I&apos;ll tap
            </button>
          </div>
          {canHear ? <p className="max-w-md text-caption font-semibold text-white/55">Your browser turns your voice into text. Wisdawn keeps only your answers, never a recording.</p> : null}
        </div>
        {canHear ? (
          <label className="flex items-center gap-3 rounded-2xl border-2 border-line bg-elevated/70 p-3">
            <span className="min-w-0 flex-1 text-small"><span className="block font-bold">Say “Hey Wis” to call Wis any time</span><span className="block text-fg-2">The browser asks for the microphone once.</span></span>
            <input type="checkbox" checked={heyWis} onChange={(e) => setHeyWis(e.target.checked)} className="size-6 accent-[#3552f0]" />
          </label>
        ) : null}
        <p className="text-small font-semibold text-fg-2">Wisdawn will fit your age, your school, your interests and your dream. Only you and Wis see what you tell us.</p>
        <label className="grid gap-2">
          <span className="text-small font-bold">Wisdawn&apos;s language</span>
          <select
            className={field}
            value={appLang}
            onChange={(e) => {
              setAppLang(e.target.value);
              setAppLanguage(e.target.value);
            }}
          >
            {APP_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} {l.native !== l.english ? `(${l.english})` : ""}
              </option>
            ))}
          </select>
        </label>
        <ul className="grid gap-2 text-small font-semibold text-fg-2">
          <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-ok" aria-hidden /> No email: your face, fingerprint, device PIN or a password is your key.</li>
          <li className="flex items-center gap-2"><Lock className="size-4 text-ok" aria-hidden /> Your details stay private. Wisdawn never sells or shows them.</li>
        </ul>
      </div>
    ),
    name: (
      <div className="grid gap-4">
        <input autoFocus className={field} value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} onKeyDown={(e) => e.key === "Enter" && can.name && go(1)} autoComplete="given-name" placeholder="Your first name" aria-label="Your first name" />
        <WisdawnIdChip id={first ? handle : null} label="Your permanent Wisdawn ID" placeholder="Type your name to see your Wisdawn ID" />
        <p className="text-small text-fg-3">This is yours for good: it is kept for you when setup finishes and never changes. It is made from your first name and two words, so nobody else has the same one. Friends find you by it.</p>
      </div>
    ),
    birthday: (
      <div className="grid gap-4">
        <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-3">
          <select className={field} aria-label="Day" value={day} onChange={(e) => { setDay(e.target.value); const d = validDate(year, month, e.target.value) === "" ? ageFrom(`${year}-${month.padStart(2, "0")}-${e.target.value.padStart(2, "0")}`) : null; fitLook(gender, d); }}>
            <option value="">Day</option>
            {Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1)}>{i + 1}</option>)}
          </select>
          <select className={field} aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
          </select>
          <select className={field} aria-label="Year" value={year} onChange={(e) => { setYear(e.target.value); const d = validDate(e.target.value, month, day) === "" ? ageFrom(`${e.target.value}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`) : null; fitLook(gender, d); }}>
            <option value="">Year</option>
            {Array.from({ length: 100 }, (_, i) => String(2026 - 3 - i)).map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        {dateError || ageError ? <p className="text-small font-bold text-bad">{dateError || ageError}</p> : null}
        {age !== null && !ageError ? (
          <p className="rounded-2xl bg-ink-soft px-4 py-3 text-small font-semibold">
            {child ? "Wisdawn will be extra friendly and safe for you. Ask a parent or guardian to sit with you for the rest of setup." : age < 18 ? "Wisdawn will fit lessons and friends to teens." : "Wisdawn will fit everything to you."}
          </p>
        ) : null}
      </div>
    ),
    you: (
      <div className="grid gap-5">
        <div className="grid gap-2">
          <span className="text-small font-bold">I am <span className="font-semibold text-fg-3">(your avatar follows this)</span></span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Gender">
            {genders.map((g) => (
              <button key={g.id} type="button" role="radio" aria-checked={gender === g.id} onClick={() => { setGender(g.id); if (lookTouched) setLook((l) => fitToGender(l, g.id)); else fitLook(g.id, age); }} className={chip(gender === g.id)}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-small font-bold">Country</span>
            <select className={field} value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">Choose…</option>
              {countries.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="grid gap-2">
            <span className="text-small font-bold">First language</span>
            <select className={field} value={native} onChange={(e) => setNative(e.target.value)}>
              <option value="">Choose…</option>
              {languages.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
        </div>
      </div>
    ),
    study: (
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Where you learn">
        {STUDY.filter((x) => !(child && (x.id === "working" || x.id === "university"))).map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={status === x.id} onClick={() => { setStatus(x.id); if (x.id !== status) setPlace(null); }} className={cn("flex items-center gap-3 rounded-2xl border-2 p-4 text-left font-bold transition-colors", status === x.id ? "border-ink bg-ink-soft" : "border-line bg-elevated/70 hover:border-line-strong")}>
            <Glyph e={x.icon} size={26} className="text-ink" />
            {x.label}
          </button>
        ))}
      </div>
    ),
    place: (
      <div className="grid gap-4">
        <PlaceSearch kind={status === "school" ? "school" : "university"} country={country} lang={appLang} value={place} onChange={setPlace} />
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="I am a">
          {(["student", "teacher"] as const).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)} className={chip(role === r)}>
              {r === "student" ? "Student" : "Teacher or staff"}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-small font-bold">{status === "school" ? (role === "teacher" ? "Classes you teach" : "Class or grade") : role === "teacher" ? "Years you teach" : "Year of study"}</span>
            <input className={field} value={studyYear} onChange={(e) => setStudyYear(e.target.value.slice(0, 30))} placeholder={status === "school" ? "e.g. Class 12, Year 10, Grade 7" : "e.g. 2nd year"} />
          </label>
          <label className="grid gap-2">
            <span className="text-small font-bold">{role === "teacher" ? "Subjects you teach" : status === "school" ? "Stream, board or curriculum" : "Course or programme"}</span>
            <input className={field} value={subject} onChange={(e) => setSubject(e.target.value.slice(0, 60))} placeholder={role === "teacher" ? "e.g. Physics, English" : status === "school" ? "e.g. Science, IB, GCSE, CBSE" : "e.g. B.Tech Computer Science"} />
          </label>
          <label className="grid gap-2">
            <span className="text-small font-bold">{status === "school" ? "Section or division (optional)" : "Department or faculty (optional)"}</span>
            <input className={field} value={section} onChange={(e) => setSection(e.target.value.slice(0, 60))} placeholder={status === "school" ? "e.g. B" : "e.g. Engineering"} />
          </label>
          <label className="grid gap-2">
            <span className="text-small font-bold">Academic year (optional)</span>
            <input className={field} value={academicYear} onChange={(e) => setAcademicYear(e.target.value.slice(0, 20))} placeholder="e.g. 2026–27" />
          </label>
          {status !== "school" ? (
            <>
              <label className="grid gap-2">
                <span className="text-small font-bold">How your year is divided</span>
                <select className={field} value={termSystem} onChange={(e) => setTermSystem(e.target.value as typeof termSystem)}>
                  <option value="semesters">Semesters</option>
                  <option value="trimesters">Trimesters or terms</option>
                  <option value="quarters">Quarters</option>
                  <option value="years">Whole years</option>
                  <option value="none">Not divided / not sure</option>
                </select>
              </label>
              {termSystem !== "none" && termSystem !== "years" ? (
                <label className="grid gap-2">
                  <span className="text-small font-bold">Current {termSystem === "semesters" ? "semester" : termSystem === "quarters" ? "quarter" : "term"} (optional)</span>
                  <input className={field} value={term} onChange={(e) => setTerm(e.target.value.slice(0, 20))} placeholder="e.g. 3" />
                </label>
              ) : null}
            </>
          ) : null}
          {role === "student" ? (
            <label className="grid gap-2">
              <span className="text-small font-bold">Graduation year (optional)</span>
              <input className={field} inputMode="numeric" value={gradYear} onChange={(e) => setGradYear(e.target.value.replace(/[^\d]/g, "").slice(0, 4))} placeholder="e.g. 2030" />
            </label>
          ) : null}
        </div>
        <p className="flex items-center gap-2 text-caption font-semibold text-fg-3"><Lock className="size-3.5" aria-hidden /> Only you see where you study. It helps Wis match your syllabus and level.</p>
      </div>
    ),
    hobbies: (
      <div className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          {HOBBIES.map(({ id: h, icon: e, label: t }) => (
            <button key={h} type="button" aria-pressed={hobbies.includes(h)} onClick={() => setHobbies((l) => (l.includes(h) ? l.filter((x) => x !== h) : l.length < 10 ? [...l, h] : l))} className={chip(hobbies.includes(h))}>
              <Glyph e={e} size={17} className="text-ink" /> {t}
            </button>
          ))}
        </div>
        <AddOwn placeholder="Something else? Type it and press Enter" onAdd={(t) => setHobbies((l) => (l.includes(t) || l.length >= 10 ? l : [...l, t]))} />
        {hobbies.filter((h) => !HOBBIES.some((x) => x.id === h)).length ? (
          <div className="flex flex-wrap gap-2">
            {hobbies.filter((h) => !HOBBIES.some((x) => x.id === h)).map((h) => (
              <button key={h} type="button" onClick={() => setHobbies((l) => l.filter((x) => x !== h))} className={chip(true)}>{h} ×</button>
            ))}
          </div>
        ) : null}
      </div>
    ),
    dream: (
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DREAMS.map(({ id: d, icon: e, label: t }) => (
            <button key={d} type="button" role="radio" aria-checked={dream === d} onClick={() => setDream(dream === d ? "" : d)} className={cn("flex items-center gap-2 rounded-2xl border-2 px-3 py-3 text-left text-small font-bold transition-colors", dream === d ? "border-ink bg-ink-soft" : "border-line bg-elevated/70 hover:border-line-strong")}>
              <Glyph e={e} size={20} className="text-ink" /> {t}
            </button>
          ))}
        </div>
        <label className="grid gap-2">
          <span className="text-small font-bold">In your own words</span>
          <input className={field} value={dreamNote} onChange={(e) => setDreamNote(e.target.value.slice(0, 140))} placeholder="e.g. Build robots that help people" />
        </label>
      </div>
    ),
    course: (
      <div className="grid gap-6">
        <p className="flex items-center justify-between gap-3 rounded-2xl bg-ink-soft px-4 py-3 text-small font-bold" aria-live="polite">
          <span>Choose up to {FREE_COURSE_LIMIT} courses. Your first choice is where you start.</span>
          <span className="tabular-nums">{picks.length} / {FREE_COURSE_LIMIT}</span>
        </p>
        <CourseGroup title="Combos" note="Courses that belong together, in one tap">
          {COMBOS.map((c) => {
            const on = c.courses.every((x) => picks.includes(x)) && picks.length === c.courses.length;
            return (
              <button key={c.id} type="button" aria-pressed={on} onClick={() => setPicks(on ? [] : c.courses.slice(0, FREE_COURSE_LIMIT))} className={cn("flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors", on ? "border-ink bg-ink-soft" : "border-line bg-elevated/70 hover:border-line-strong")}>
                <Glyph e={c.icon} size={24} className="text-ink" />
                <span className="min-w-0"><span className="block font-bold leading-tight">{c.name}</span><span className="block text-caption font-semibold text-fg-2">{c.note}</span></span>
              </button>
            );
          })}
        </CourseGroup>
        {KIND_INFO.map((k) => [k.title, k.line, courses.filter((c) => c.live && c.kind === k.kind)] as const).filter(([, , list]) => list.length).map(([title, note, list]) => (
          <CourseGroup key={title} title={title} note={note}>
            {[...list].sort((a, b) => Number(recommended.includes(b.id)) - Number(recommended.includes(a.id))).map((c) => {
              const at = picks.indexOf(c.id);
              const full = at < 0 && picks.length >= FREE_COURSE_LIMIT;
              return (
                <button key={c.id} type="button" aria-pressed={at >= 0} disabled={full} onClick={() => togglePick(c.id)} className={cn("relative flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors disabled:opacity-45", at >= 0 ? "border-ink bg-ink-soft" : "border-line bg-elevated/70 hover:border-line-strong")}>
                  <CourseIcon id={c.id} size={26} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-tight">{c.name}</span>
                    <span className="block text-caption font-semibold text-fg-2">{c.note}</span>
                  </span>
                  {at >= 0 ? (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-small font-bold text-white">{at + 1}</span>
                  ) : recommended.includes(c.id) ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold text-white"><Sparkles className="size-3" aria-hidden /> For you</span>
                  ) : null}
                </button>
              );
            })}
          </CourseGroup>
        ))}
        <p className="text-caption font-semibold text-fg-3">Wisdawn One will let you take up to {ROYAL_COURSE_LIMIT} courses at once. You can change your courses any time.</p>
      </div>
    ),
    level: (
      <div className="grid gap-3" role="radiogroup" aria-label="Your level">
        {levelsFor(course).map((l) => (
          <button key={l.id} type="button" role="radio" aria-checked={level === l.id} onClick={() => setLevel(l.id)} className={cn("rounded-2xl border-2 p-4 text-left transition-colors", level === l.id ? "border-ink bg-ink-soft" : "border-line bg-elevated/70 hover:border-line-strong")}>
            <span className="block font-bold">{l.title}</span>
            <span className="block text-small text-fg-2">{l.body}</span>
          </button>
        ))}
      </div>
    ),
    rhythm: (
      <div className="grid gap-5">
        <div className="grid gap-2">
          <span className="text-small font-bold">Why are you learning?</span>
          <div className="flex flex-wrap gap-2">
            {goals.map((g) => (
              <button key={g.id} type="button" aria-pressed={picked.includes(g.id)} onClick={() => setPicked((l) => (l.includes(g.id) ? l.filter((x) => x !== g.id) : [...l, g.id]))} className={chip(picked.includes(g.id))}>
                <g.icon className="size-4" aria-hidden /> {g.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <span className="text-small font-bold">Minutes a day</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Minutes a day">
            {[5, 10, 15, 20, 30, 45].map((m) => (
              <button key={m} type="button" role="radio" aria-checked={minutes === m} onClick={() => setMinutes(m)} className={chip(minutes === m)}>{m} min</button>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <span className="text-small font-bold">Best time for you</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Best time">
            {TIMES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={studyTime === t.id} onClick={() => setStudyTime(t.id)} className={cn("rounded-2xl border-2 px-3 py-3 text-center text-small font-bold", studyTime === t.id ? "border-ink bg-ink-soft" : "border-line bg-elevated/70")}>
                <span className="mb-1 grid place-items-center"><Glyph e={t.icon} size={22} className="text-ink" /></span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    ),
    look: (
      <AvatarEditor
        name={first || "You"}
        value={look}
        gender={gender}
        onChange={(l) => {
          setLook(l);
          setLookTouched(true);
        }}
      />
    ),
    account: (
      <div className="grid gap-4">
        <IdReveal id={reserved} name={name.trim() || first} look={look} cloud={Boolean(cloudReady)} origin={origin} />
        <LockSteps reserved={Boolean(reserved)} locked={Boolean(account)} />
        {(() => {
          const off = !reserved || Boolean(keyBusy) || Boolean(account);
          const face = {
            key: "face",
            icon: <FaceIdGlyph state={keyBusy === "face" ? "scanning" : account ? "success" : keyError ? "error" : "idle"} size={30} />,
            title: "Face ID",
            body: keyBusy === "face" ? "Look at your device…" : keys.face ? "Your face or fingerprint on this device is the key. Fastest every time." : "This device has no face or fingerprint sensor here. Use a passkey instead.",
            busy: false,
            disabled: off || !keys.face,
            run: () => void makeKey("face"),
          };
          const pass = {
            key: "passkey",
            icon: <KeyRound className="size-7" aria-hidden />,
            title: "Passkey",
            body: "Saved in your password manager, so you can also sign in on your other devices.",
            busy: keyBusy === "passkey",
            disabled: off || !keys.passkey,
            run: () => void makeKey("passkey"),
          };
          const cam = {
            key: "camera",
            icon: <Camera className="size-7" aria-hidden />,
            title: "Wisdawn Face",
            body: "Look at the camera and blink. Works on any device with a camera.",
            busy: false,
            disabled: off,
            run: () => setCamOpen(true),
          };
          const pwd = {
            key: "password",
            icon: <LockKeyhole className="size-7" aria-hidden />,
            title: "Password",
            body: "Sign in on any device with your Wisdawn ID and a password you choose.",
            busy: false,
            disabled: off,
            run: () => setPwOpen((o) => !o),
          };
          const [main, ...rest] = keys.face ? [face, pass, cam, pwd] : [pass, cam, pwd, face];
          return (
            <div className="grid gap-3">
              <BigKey {...main} recommended={Boolean(reserved) && !account} />
              <div className="grid gap-2 sm:grid-cols-2">
                {rest.map((k) => (
                  <KeyCard key={k.key} icon={k.icon} title={k.title} body={k.body} busy={k.busy} disabled={k.disabled} onClick={k.run} />
                ))}
              </div>
              {pwOpen && !account ? (
                <div className="rounded-[22px] border-2 border-line bg-elevated/80 p-4">
                  <SetPasswordForm id={reserved} submitLabel="Lock my account with this password" before={cloudForPassword} onDone={madeWithPassword} />
                </div>
              ) : null}
            </div>
          );
        })()}
        {keyError ? <p className="text-small font-bold text-bad" role="alert">{keyError}</p> : null}
        <AnimatePresence>
          {camOpen ? (
            <CameraFace mode={{ kind: "enrol", accountId: currentAccountId() || ensureAccounts()[0].id }} onClose={() => setCamOpen(false)} onDone={() => void madeWithCamera()} />
          ) : null}
        </AnimatePresence>
        <p className="flex items-start gap-2 rounded-2xl bg-subtle px-4 py-3 text-small font-semibold text-fg-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
          {cloudReady === null
            ? "Getting your account ready…"
            : cloudReady
              ? "Your account is permanent: it lives in the Wisdawn cloud and opens on any device with your passkey. Your key never leaves your device."
              : "Your account is made on this device and locked with your key. It becomes permanent on every device when the Wisdawn cloud's passkeys are switched on."}
        </p>
      </div>
    ),
  };

  const titles: Record<StepId, string> = {
    hello: "Meet Wis",
    name: "Your name",
    birthday: "Your birthday",
    you: "About you",
    study: "Where you learn",
    place: status === "university" ? "Your university" : status === "college" ? "Your college" : "Your school",
    hobbies: "What you love",
    dream: "Your dream",
    course: "Your courses",
    level: "Your level",
    rhythm: "Your rhythm",
    look: "Your avatar",
    account: "Your Wisdawn account",
  };

  return (
    <>
      {steps ? <SetupProgress steps={steps} name={first} handle={handle} onStart={() => router.push("/welcome")} /> : null}
      {at !== "hello" && !steps ? <WisFlyer orb={guide.orb} caption={guide.caption} tap={guide.tap} index={index} voice={voice} /> : null}
      <div className="welcome-flow mx-auto grid w-full max-w-2xl gap-5">
        {/* progress */}
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Back" className="glass grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-0">
            <ArrowLeft className="size-5" aria-hidden />
          </button>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10" role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={order.length} aria-valuenow={index + 1}>
            <div className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out" style={{ width: `${((index + 1) / order.length) * 100}%` }} />
          </div>
          <span className="w-14 text-right text-caption font-bold tabular-nums text-fg-2">{index + 1} / {order.length}</span>
        </div>

        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.section
            key={at}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            aria-labelledby="flow-title"
            className="glass grid gap-5 rounded-[32px] p-6 sm:p-8"
          >
            <div className="flex items-start gap-4">
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[#0b0820] shadow-[0_10px_30px_-8px_rgb(80_60_255/0.7)]" aria-hidden>
                <WisOrb state={at === "account" && keyBusy ? "thinking" : guide.orb} size={56} />
              </span>
              <div className="min-w-0">
                <h1 id="flow-title" className="font-display text-h2 font-[700] leading-tight">{titles[at]}</h1>
                <p className="mt-1 text-body font-semibold text-fg-2" aria-live="polite">{wisLine[at]}</p>
              </div>
            </div>
            {body[at]}
          </motion.section>
        </AnimatePresence>

        {at !== "account" && at !== "hello" ? (
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => go(1)} disabled={!can[at]} className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-7 font-bold text-white shadow-[0_14px_30px_-12px_var(--brand-solid)] transition-transform active:scale-95 disabled:opacity-40">
              Continue <ArrowRight className="size-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

function KeyCard({ icon, title, body, busy, disabled, onClick }: { icon: ReactNode; title: string; body: string; busy: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="group flex items-start gap-3 rounded-[22px] border-2 border-line bg-elevated/80 p-4 text-left transition-[border-color,transform] hover:border-ink active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white">{busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : icon}</span>
      <span className="min-w-0">
        <span className="block font-display text-[1.05rem] font-[700]">Use {title}</span>
        <span className="block text-caption font-semibold text-fg-2">{body}</span>
      </span>
    </button>
  );
}

/** The way to lock the account that suits this device best: one big, clear button. */
function BigKey({ icon, title, body, busy, disabled, run, recommended }: { icon: ReactNode; title: string; body: string; busy: boolean; disabled: boolean; run: () => void; recommended: boolean }) {
  return (
    <button
      type="button"
      onClick={run}
      disabled={disabled}
      className="group relative flex items-center gap-4 overflow-hidden rounded-[26px] bg-[linear-gradient(135deg,#2a3be0,#151c7a_60%,#0d1150)] p-5 text-left text-white shadow-[0_18px_40px_-18px_rgb(21_28_122/0.9),inset_0_1px_0_rgb(255_255_255/0.25)] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[#62e0ff]/25 blur-2xl transition-transform duration-500 group-hover:scale-125" />
      <span className="relative grid size-16 shrink-0 place-items-center rounded-[20px] bg-white/14 ring-1 ring-white/25">
        {busy ? <Loader2 className="size-7 animate-spin" aria-hidden /> : icon}
        {recommended && !disabled ? <span aria-hidden className="absolute inset-0 animate-ping rounded-[20px] ring-2 ring-[#62e0ff]/60 [animation-duration:2.4s]" /> : null}
      </span>
      <span className="relative min-w-0 flex-1">
        {recommended ? <span className="mb-1 inline-block rounded-full bg-[#62e0ff]/20 px-2.5 py-0.5 text-caption font-bold text-[#bff3ff]">Best for this device</span> : null}
        <span className="block font-display text-[1.35rem] font-[750] leading-tight">Lock with {title}</span>
        <span className="block text-small font-semibold text-white/80">{body}</span>
      </span>
    </button>
  );
}

/** Where the learner is in making their account: ID reserved, locked with their face, ready to learn. */
function LockSteps({ reserved, locked }: { reserved: boolean; locked: boolean }) {
  const steps = [
    { label: "ID reserved", done: reserved },
    { label: "Locked with your face", done: locked },
    { label: "Ready to learn", done: locked },
  ];
  const at = steps.findIndex((x) => !x.done);
  return (
    <ol className="flex items-center gap-2" aria-label="Making your account">
      {steps.map((x, i) => (
        <li key={x.label} className="flex min-w-0 flex-1 items-center gap-2">
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-caption font-black transition-colors", x.done ? "bg-ok text-white" : i === at ? "bg-[#2a3be0] text-white ring-4 ring-[#2a3be0]/25" : "bg-subtle text-fg-3")}>
            {x.done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
          </span>
          <span className={cn("truncate text-caption font-bold", x.done || i === at ? "text-fg" : "text-fg-3")}>{x.label}</span>
          {i < steps.length - 1 ? <span aria-hidden className={cn("h-0.5 min-w-3 flex-1 rounded-full", x.done ? "bg-ok" : "bg-line")} /> : null}
        </li>
      ))}
    </ol>
  );
}

function AddOwn({ placeholder, onAdd }: { placeholder: string; onAdd: (t: string) => void }) {
  const [v, setV] = useState("");
  return (
    <input
      value={v}
      onChange={(e) => setV(e.target.value.slice(0, 40))}
      onKeyDown={(e) => {
        if (e.key === "Enter" && v.trim()) {
          e.preventDefault();
          onAdd(v.trim());
          setV("");
        }
      }}
      placeholder={placeholder}
      aria-label="Add your own"
      className={field}
    />
  );
}

function CourseGroup({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="grid gap-2" aria-label={title}>
      <h2 className="flex items-baseline gap-2"><span className="font-display text-h3 font-[700]">{title}</span><span className="text-caption font-semibold text-fg-3">{note}</span></h2>
      <div className="grid gap-2 sm:grid-cols-2">{children}</div>
    </section>
  );
}

