"use client";

import { outfitsFor } from "@/components/art/avatar";

import {
  ageFrom,
  ageGroupFor,
  audienceDefaults,
  audienceOf,
  avatarAgeFor,
} from "@/lib/audience";
import { setPref, TEXT_KEY } from "@/lib/prefs";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Briefcase,
  Compass,
  GraduationCap,
  Heart,
  Home as HomeIcon,
  Plane,
} from "lucide-react";
import { courses } from "@/lib/courses";
import { APP_LANGUAGES } from "@/lib/languages";
import { setAppLanguage } from "@/lib/i18n";
import { explainThenAsk } from "@/lib/permissions";
import { setReminder } from "@/lib/reminders";

import { cn } from "@/lib/cn";
import { setActiveCourse } from "@/lib/active-course";
import { ENVIRONMENTS, envIdFor, lookFor, plateSrc } from "@/lib/environments";
import { currentLight } from "@/lib/light-phase";
import { SetupProgress, type SetupStep } from "./setup-progress";
import { WelcomeFlow } from "./welcome-flow";
import { Chips, DREAMS, HobbyPicker, StudyPicker } from "./about-pickers";
import { RecCtor } from "@/components/wis/brain";
import { WisOrb } from "@/components/wis/orb";
import { setWisWake } from "@/components/wis/wis";
import { Button } from "@/components/ui/button";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { AvatarEditor, type AvatarLook } from "@/components/art/avatar";
import { addFaceId, currentAccountId, ensureAccounts, fixId, passkeySupported, previewId, useAccounts } from "@/lib/accounts";
import { idNamePart, OWNER_ID } from "@/lib/wisdawn-id";
import { FaceIdGlyph } from "@/components/account/face-id";
import {
  dayKey,
  saveProfile,
  useLearner,
  type AboutMe,
  type Look,
  type Profile,
  type StartLevel,
} from "@/lib/learner-store";
import { dailyGoals } from "@/lib/progress";
import { CourseIcon } from "@/components/ui/glyph";

/** Starting levels, worded for the chosen course. */
export function levelsFor(course: string): { id: StartLevel; title: string; body: string }[] {
  if (course === "chess")
    return [
      { id: "zero", title: "I'm new to chess", body: "Start with the board and the pieces" },
      { id: "few", title: "I know how the pieces move", body: "Start with check and checkmate" },
      { id: "simple", title: "I play casual games", body: "Start with tactics" },
      { id: "confident", title: "I play well", body: "Start with openings and endgames" },
    ];
  if (course === "coding")
    return [
      { id: "zero", title: "I have never coded", body: "Start with what a program is" },
      { id: "few", title: "I have tried a little", body: "Start with values and variables" },
      { id: "simple", title: "I can write small programs", body: "Start with loops and functions" },
      { id: "confident", title: "I code regularly", body: "Start with data and projects" },
    ];
  const lang = course === "french" ? "French" : course === "spanish" ? "Spanish" : "English";
  return [
    { id: "zero", title: `I'm new to ${lang}`, body: lang === "English" ? "Start with the alphabet" : "Start with sounds and greetings" },
    { id: "few", title: "I know a few words", body: lang === "English" ? "Start with letter sounds" : "Start with everyday words" },
    { id: "simple", title: "I can say simple things", body: "Start with everyday sentences" },
    { id: "confident", title: "I can have a conversation", body: "Start with real conversations" },
  ];
}

export const goals: {
  id: string;
  label: string;
  icon: typeof Briefcase;
  tone: GlowTone;
}[] = [
  { id: "work", label: "Career", icon: Briefcase, tone: "blue" },
  { id: "study", label: "Study", icon: GraduationCap, tone: "violet" },
  { id: "travel", label: "Travel", icon: Plane, tone: "cyan" },
  { id: "life", label: "Daily life", icon: HomeIcon, tone: "green" },
  { id: "move", label: "Moving abroad", icon: Compass, tone: "orange" },
  { id: "me", label: "Just for fun", icon: Heart, tone: "indigo" },
];

export const languages = [
  "Arabic",
  "Bengali",
  "Chinese (Mandarin)",
  "Dutch",
  "Farsi",
  "French",
  "German",
  "Gujarati",
  "Hindi",
  "Indonesian",
  "Italian",
  "Japanese",
  "Kannada",
  "Korean",
  "Malay",
  "Malayalam",
  "Marathi",
  "Nepali",
  "Polish",
  "Portuguese",
  "Punjabi",
  "Romanian",
  "Russian",
  "Sinhala",
  "Spanish",
  "Swahili",
  "Tagalog",
  "Tamil",
  "Telugu",
  "Thai",
  "Turkish",
  "Ukrainian",
  "Urdu",
  "Vietnamese",
  "Other",
];

export const countries = [
  "Afghanistan",
  "Algeria",
  "Argentina",
  "Australia",
  "Bangladesh",
  "Brazil",
  "Canada",
  "Chile",
  "China",
  "Colombia",
  "Egypt",
  "Ethiopia",
  "France",
  "Germany",
  "Ghana",
  "Greece",
  "Hong Kong",
  "India",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Italy",
  "Japan",
  "Jordan",
  "Kenya",
  "Kuwait",
  "Lebanon",
  "Malaysia",
  "Mexico",
  "Morocco",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nigeria",
  "Oman",
  "Pakistan",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Qatar",
  "Romania",
  "Russia",
  "Saudi Arabia",
  "Singapore",
  "South Africa",
  "South Korea",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tanzania",
  "Thailand",
  "Tunisia",
  "Turkey",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Vietnam",
  "Yemen",
];

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export type Gender = NonNullable<Profile["gender"]>;
export const genders: { id: Gender; label: string }[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "nonbinary", label: "Non-binary" },
  { id: "unsaid", label: "Prefer not to say" },
];

/** A first avatar that fits the learner's gender and age; they can change every part. */
export function autoLook(gender: Gender | "", age: number, seed: string): AvatarLook {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const styles =
    gender === "female"
      ? [1, 2, 8, 9, 3, 11]
      : gender === "male"
        ? [0, 6, 7, 5, 10, 4]
        : [0, 9, 3, 7, 2, 6];
  const a = avatarAgeFor(age);
  const style = styles[h % styles.length];
  // Dressed from the start in an outfit that fits the age and gender; accessories stay the learner's choice.
  const fits = outfitsFor(a, gender);
  const o = fits[(h >>> 9) % Math.max(1, fits.length)];
  return {
    age: a,
    style: a === 3 && gender === "male" && h % 3 === 0 ? 4 : style,
    hair: a === 3 ? 7 : [0, 1, 2, 3][h % 4],
    skin: (h >>> 4) % 8,
    shirt: o ? o.shirt : (h >>> 7) % 10,
    top: o ? o.top : a === 0 ? 1 : a === 3 ? 3 : (h >>> 9) % 5,
    bottom: o?.bottom ?? 0,
    legs: o?.legs ?? 0,
    eyes: a === 0 ? 2 : 0,
    mouth: 0,
    facial: gender === "male" && a >= 2 && h % 4 === 1 ? 3 : 0,
    glasses: a === 3 && h % 2 === 0 ? 1 : 0,
    bg: (h >>> 11) % 7,
  };
}

/** A real calendar date (no 31 February) that is not in the future. */
export function validDate(y: string, m: string, d: string) {
  if (!y || !m || !d) return null;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (date.getMonth() !== Number(m) - 1)
    return "That date does not exist. Check the day and month.";
  if (date > new Date()) return "Your date of birth can't be in the future.";
  return "";
}

const field =
  "h-12 w-full rounded-md border-2 border-line bg-subtle px-4 text-body font-semibold text-fg outline-none transition-colors placeholder:font-medium placeholder:text-fg-3 focus:border-ink";

function Section({
  title,
  children,
  delay,
  className,
}: {
  title: string;
  children: ReactNode;
  delay: string;
  className?: string;
}) {
  return (
    <section
      className={cn("glass animate-cine-up rounded-xl p-5 sm:p-6", className)}
      style={{ animationDelay: delay }}
    >
      <h2 className="mb-4 font-display text-h3 font-[600]">{title}</h2>
      {children}
    </section>
  );
}

function Form({ initial, edit, onStart }: { initial: Profile | null; edit: boolean; onStart?: () => void }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [look, setLook] = useState<Look>(initial?.look ?? {});
  const [by, bm, bd] = (initial?.birthDate ?? "--").split("-");
  const [year, setYear] = useState(by ?? "");
  const [month, setMonth] = useState(bm ? String(Number(bm)) : "");
  const [day, setDay] = useState(bd ? String(Number(bd)) : "");
  const [gender, setGender] = useState<Gender | "">(initial?.gender ?? "");
  const [lookTouched, setLookTouched] = useState(Boolean(initial));
  const accounts = useAccounts();
  const me = accounts.list.find((a) => a.id === accounts.current);
  // The Wisdawn ID is made by Wisdawn from the first name and two words; it cannot be edited.
  const namePart = idNamePart(name || initial?.name || me?.name || "");
  const handle = useMemo(
    () => (me ? previewId(me.id, namePart) : ""),
    // A new ID only when the first name itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [me?.id, me?.handle, me?.idReserved, namePart],
  );
  const hasPasskey = Boolean(me?.faceId);
  const [passkeyOk, setPasskeyOk] = useState(false);
  // When editing, Face ID is set up in Settings, not by surprise on Save.
  const [protect, setProtect] = useState(!edit);
  const [heyWis, setHeyWis] = useState(!edit);
  // Whether this browser can listen for "Hey Wis" is known only in the browser (after hydration).
  const [canHear, setCanHear] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setCanHear(Boolean(RecCtor())), 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    void passkeySupported().then(setPasskeyOk);
  }, []);
  const [native, setNative] = useState(initial?.nativeLanguage ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [level, setLevel] = useState<StartLevel | "">(initial?.level ?? "");
  const [picked, setPicked] = useState<string[]>(initial?.goals ?? []);
  // Duolingo-style: the learner picks a course; only their courses appear in the app.
  const [course, setCourse] = useState<string>(initial?.courses?.[0] ?? (initial ? "english" : ""));
  const [appLang, setAppLang] = useState<string>(initial?.appLanguage ?? "en");
  const chosen = courses.find((c) => c.id === course);
  const [minutes, setMinutes] = useState(initial?.dailyMinutes ?? 10);
  const [about, setAbout] = useState<AboutMe>(initial?.about ?? {});
  const dateError = validDate(year, month, day);
  const birthDate =
    dateError === ""
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : "";
  const age = birthDate ? ageFrom(birthDate) : null;
  const ageError =
    age !== null && age < 4
      ? "Wisdawn is for learners aged 4 and over."
      : age !== null && age > 110
        ? "Please check the year of birth."
        : "";
  const audience =
    age !== null && !ageError
      ? audienceOf({ ageGroup: ageGroupFor(age) })
      : null;
  // Gender is optional: it only shapes the first avatar.
  const ready =
    course !== "" &&
    name.trim().length > 0 &&
    level !== "" &&
    Boolean(birthDate) &&
    !ageError;
  const missing = [
    !course && "a course",
    !name.trim() && "your first name",
    (!birthDate || ageError) && "your date of birth",
    !level && "your level",
  ].filter(Boolean) as string[];

  /** When the age or gender changes, fit the app (and an untouched avatar) to the learner. */
  const fit = (
    nextYear: string,
    nextMonth: string,
    nextDay: string,
    nextGender: Gender | "",
  ) => {
    if (validDate(nextYear, nextMonth, nextDay) !== "") return;
    const a = ageFrom(
      `${nextYear}-${nextMonth.padStart(2, "0")}-${nextDay.padStart(2, "0")}`,
    );
    if (a < 4 || a > 110) return;
    const d = audienceDefaults[audienceOf({ ageGroup: ageGroupFor(a) })];
    if (!initial) {
      setMinutes(d.minutes);
      if (d.largeText) setPref(TEXT_KEY, true);
    }
    setLook((l) =>
      lookTouched
        ? { ...l, age: avatarAgeFor(a) }
        : autoLook(nextGender, a, name || "learner"),
    );
  };

  // After a new learner presses Start, each step below really runs, in order, and the screen shows it.
  const [steps, setSteps] = useState<SetupStep[] | null>(null);
  const finish = async () => {
    if (!ready) return;
    const c = courses.find((x) => x.id === course);
    const envId = c?.env ? envIdFor(c.env) : null;
    const langName = APP_LANGUAGES.find((l) => l.code === appLang)?.english ?? "English";
    const plan: SetupStep[] = [
      ...(protect && passkeyOk && !hasPasskey ? [{ id: "face", label: "Securing your account with Face ID", state: "todo" as const }] : []),
      { id: "id", label: "Creating your Wisdawn ID", state: "todo" },
      { id: "profile", label: `Saving your profile${age !== null ? ` and adjusting Wisdawn for age ${age}` : ""}`, state: "todo" },
      { id: "lang", label: `Configuring Wisdawn in ${langName}`, state: "todo" },
      { id: "course", label: `Organizing your course: ${c?.name ?? "English"}`, state: "todo" },
      ...(envId ? [{ id: "world", label: `Loading your learning environment: ${ENVIRONMENTS[envId].name}`, state: "todo" as const }] : []),
      ...(heyWis && canHear ? [{ id: "wis", label: "Waking up Wis for “Hey Wis”", state: "todo" as const }] : []),
      { id: "reminder", label: "Setting up your daily reminder", state: "todo" },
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
      // keep each line on screen long enough to read
      const left = 260 - (performance.now() - t0);
      if (left > 0) await new Promise((r) => window.setTimeout(r, left));
      mark(id, "done", note);
    };
    if (!edit) {
      onStart?.();
      setSteps(plan);
    }
    const acct = currentAccountId() || ensureAccounts()[0].id;
    // Face ID must be asked for straight from the Start tap: Safari (iPad, iPhone, Mac) refuses the Face ID prompt
    // once anything else has been awaited first. So the request starts here, before every other step.
    const wantFace = protect && passkeyOk && !hasPasskey;
    const face = wantFace
      ? addFaceId(acct).then(
          () => undefined,
          // The learner closed the prompt or the device refused: they can turn it on later in Settings.
          () => "Not set up: turn on Face ID later in Settings",
        )
      : null;
    if (face && !edit) await step("face", () => face);
    else if (face) await face;
    await step("id", () => fixId(acct, name.trim(), handle || previewId(acct, name.trim())));
    await step("profile", () =>
      saveProfile({
        name: name.trim(),
        look,
        ageGroup: age !== null ? ageGroupFor(age) : (initial?.ageGroup ?? ""),
        birthDate,
        gender: gender || undefined,
        nativeLanguage: native,
        country: country.trim(),
        level: level as StartLevel,
        goals: picked,
        dailyMinutes: minutes,
        joined: initial?.joined ?? dayKey(),
        placedUnit: initial?.placedUnit,
        courses: [course, ...(initial?.courses ?? []).filter((c) => c !== course)],
        appLanguage: appLang,
        about,
      }),
    );
    if (edit) {
      router.push("/profile");
      return;
    }
    await step("lang", () => setAppLanguage(appLang));
    await step("course", () => setActiveCourse(course));
    // Download the course world's picture for the learner's light now, so Home opens with it in place.
    await step(
      "world",
      () =>
        new Promise<void>((resolve) => {
          const img = new Image();
          if (!envId) return resolve();
          const plate = lookFor(ENVIRONMENTS[envId], currentLight()).plate;
          img.onload = img.onerror = () => resolve();
          img.src = plateSrc(envId, plate, window.innerWidth > 1300 ? 2048 : 1600, "avif");
        }),
    );
    await step("wis", async () => {
      // The browser asks for the microphone now, so "Hey Wis" can listen from the first page.
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        setWisWake(true);
        return "Say “Hey Wis” any time";
      } catch {
        return "Microphone not allowed: tap the orb in the corner, or turn it on later on the Wis AI page";
      }
    });
    // Like Duolingo: after setup, offer the daily reminder (Wisdawn explains first; the browser asks on Allow).
    await step("reminder", async () => {
      if (await explainThenAsk("notifications")) {
        setReminder({ on: true });
        return "On";
      }
      return "Not now";
    });
    router.push("/home");
  };

  return (
    <>
    {steps ? <SetupProgress steps={steps} name={name.trim().split(" ")[0]} /> : null}
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        void finish();
      }}
    >
      <Section title={edit ? "Your main course" : "What do you want to learn?"} delay="0.05s">
        <div role="radiogroup" aria-label="Course" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {courses
            .filter((c) => c.live)
            .map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={course === c.id}
                onClick={() => setCourse(c.id)}
                className={cn(
                  "card-lift flex flex-col items-center gap-2 rounded-lg border-2 px-3 py-4 text-center transition-colors",
                  course === c.id ? "border-ink bg-ink-soft shadow-[0_0_0_4px_rgb(124_104_255/0.15)]" : "border-line bg-subtle hover:border-line-strong",
                )}
              >
                <span className="text-[40px] leading-none" aria-hidden>
                  <CourseIcon id={c.id} size={22} />
                </span>
                <span className="font-display text-lead font-[650] leading-tight">{c.name}</span>
                <span className="text-caption font-semibold text-fg-2">{c.note === "Your course" ? "A1 to C2, in London" : c.note}</span>
              </button>
            ))}
        </div>
        <p className="mt-3 text-small text-fg-3">Only the courses you choose appear in Wisdawn. You can add another course at any time.</p>
      </Section>
      {edit ? (
        <Section title="Where you learn, what you love, your dream" delay="0.08s">
          <div className="grid gap-6">
            <StudyPicker value={about} onChange={setAbout} country={country} lang={appLang} young={age !== null && age < 13} />
            <div className="grid gap-2">
              <span className="text-small font-bold">Hobbies</span>
              <HobbyPicker value={about.hobbies ?? []} onChange={(hobbies) => setAbout((a) => ({ ...a, hobbies }))} />
            </div>
            <div className="grid gap-2">
              <span className="text-small font-bold">Your dream</span>
              <Chips items={DREAMS} value={about.dream ? [about.dream] : []} onChange={(v) => setAbout((a) => ({ ...a, dream: v[v.length - 1] }))} max={1} />
              <input className={field} value={about.dreamWords ?? ""} onChange={(e) => setAbout((a) => ({ ...a, dreamWords: e.target.value.slice(0, 140) }))} placeholder="In your own words (optional)" aria-label="Your dream in your own words" />
            </div>
          </div>
        </Section>
      ) : null}
      <Section title="Your avatar" delay="0.1s">
        <AvatarEditor
          name={name || "You"}
          value={look}
          gender={gender}
          onChange={(l) => {
            setLook(l);
            setLookTouched(true);
          }}
        />
      </Section>
      <Section title="About you" delay="0.15s">
        <div className="grid gap-6">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 sm:col-span-2">
              <span className="text-small font-bold">First name</span>
              <input
                className={field}
                value={name}
                onChange={(e) => {
                  setName(e.target.value.slice(0, 24));
                }}
                autoComplete="given-name"
                placeholder="Your first name"
                required
              />
            </label>
            <div className="grid gap-1.5 sm:col-span-2">
              <span className="text-small font-bold">Your Wisdawn ID</span>
              <span className="flex items-center gap-2 rounded-md border-2 border-line bg-subtle px-4 py-2.5" aria-live="polite">
                <span className="font-bold text-ink" aria-hidden>
                  @
                </span>
                <span className="min-w-0 flex-1 truncate text-body font-bold text-fg">{handle || "made from your first name"}</span>
                {handle === OWNER_ID ? <span className="rounded-full bg-[#ffd36b] px-2 py-0.5 text-caption font-bold text-[#5a3a00]">Owner</span> : null}
              </span>
              <span className="text-small text-fg-3">
                Made for you by Wisdawn from your first name and two words, so nobody else has the same one. It never changes.
                {me?.idReserved ? " Reserved for you on every device." : " It is reserved worldwide when you sign in to your Wisdawn account."}
              </span>
            </div>
            {passkeyOk && !hasPasskey ? (
              <label className="flex items-center gap-3 rounded-xl border-2 border-line bg-subtle p-3 sm:col-span-2">
                <FaceIdGlyph state="idle" size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">Lock Wisdawn with Face ID</span>
                  <span className="block text-small text-fg-2">Your face or fingerprint opens Wisdawn on this device. You can add a passkey for other devices in Settings.</span>
                </span>
                <input type="checkbox" checked={protect} onChange={(e) => setProtect(e.target.checked)} className="size-6 accent-[#3552f0]" />
              </label>
            ) : null}
            {!edit ? (
              <label className="flex items-center gap-3 rounded-xl border-2 border-line bg-subtle p-3 sm:col-span-2">
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#0b0820]" aria-hidden>
                  <WisOrb state="idle" size={40} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">Meet Wis: say “Hey Wis” to call it</span>
                  <span className="block text-small text-fg-2">
                    {canHear ? "Wis is your assistant in every part of Wisdawn. With this on, the browser asks for the microphone once and Wis wakes when you say “Hey Wis”." : "Wis is your assistant in every part of Wisdawn. This browser can't listen for “Hey Wis”; tap the orb in the corner instead."}
                  </span>
                </span>
                <input type="checkbox" checked={heyWis && canHear} disabled={!canHear} onChange={(e) => setHeyWis(e.target.checked)} className="size-6 accent-[#3552f0]" />
              </label>
            ) : null}
            <label className="grid gap-1.5">
              <span className="text-small font-bold">Your language</span>
              <select
                className={field}
                value={native}
                onChange={(e) => setNative(e.target.value)}
              >
                <option value="">Choose…</option>
                {languages.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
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
                  <option key={l.code} value={l.code} disabled={l.screens === "none"}>
                    {l.native === l.english ? l.english : `${l.native} (${l.english})`}
                    {l.screens === "core" ? " · menus and lessons" : l.screens === "none" ? " · translation in progress" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-small font-bold">Country</span>
              <input
                className={field}
                list="setup-countries"
                value={country}
                onChange={(e) => setCountry(e.target.value.slice(0, 40))}
                autoComplete="country-name"
                placeholder="Start typing…"
              />
              <datalist id="setup-countries">
                {countries.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
            <fieldset className="grid gap-1.5 sm:col-span-2">
              <legend className="mb-1.5 text-small font-bold">
                Date of birth
              </legend>
              <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
                <select
                  aria-label="Day"
                  className={field}
                  value={day}
                  onChange={(e) => {
                    setDay(e.target.value);
                    fit(year, month, e.target.value, gender);
                  }}
                >
                  <option value="">Day</option>
                  {Array.from({ length: 31 }, (_, i) => (
                    <option key={i} value={String(i + 1)}>
                      {i + 1}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Month"
                  className={field}
                  value={month}
                  onChange={(e) => {
                    setMonth(e.target.value);
                    fit(year, e.target.value, day, gender);
                  }}
                >
                  <option value="">Month</option>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={String(i + 1)}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Year"
                  className={field}
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value);
                    fit(e.target.value, month, day, gender);
                  }}
                >
                  <option value="">Year</option>
                  {Array.from({ length: 107 }, (_, i) =>
                    String(new Date().getFullYear() - 4 - i),
                  ).map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>
              {dateError || ageError ? (
                <span role="alert" className="text-small font-bold text-bad">
                  {dateError || ageError}
                </span>
              ) : age !== null && audience ? (
                <span className="text-small font-semibold text-fg-2">
                  <b className="text-fg">
                    You are {age} {age === 1 ? "year" : "years"} old.
                  </b>{" "}
                  {audienceDefaults[audience].note}
                </span>
              ) : (
                <span className="text-small text-fg-3">
                  We use your age to choose lessons, books and the right pace
                  for you.
                </span>
              )}
              {audience === "child" ? (
                <span className="rounded-md bg-hl-soft px-3 py-2 text-small font-bold">
                  Ask a parent or guardian to help you finish setting up.
                </span>
              ) : null}
            </fieldset>
            <fieldset className="grid gap-1.5 sm:col-span-2">
              <legend className="mb-1.5 text-small font-bold">
                Gender <span className="font-semibold text-fg-3">(optional)</span>
              </legend>
              <div
                role="radiogroup"
                aria-label="Gender"
                className="flex flex-wrap gap-2"
              >
                {genders.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="radio"
                    aria-checked={gender === g.id}
                    onClick={() => {
                      setGender(g.id);
                      if (!lookTouched && birthDate && !ageError)
                        setLook(autoLook(g.id, age ?? 25, name || "learner"));
                    }}
                    className={cn(
                      "h-10 rounded-full border-2 px-4 text-small font-bold transition-colors",
                      gender === g.id
                        ? "border-ink bg-ink-soft text-fg"
                        : "border-line text-fg-2 hover:border-line-strong",
                    )}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <span className="text-small text-fg-3">
                Optional. It only helps make your first avatar, and it stays on
                this device.
              </span>
            </fieldset>
          </div>
        </div>
      </Section>

      <Section title={chosen ? `Your ${chosen.id === "coding" ? "coding" : chosen.id === "chess" ? "chess" : chosen.name}` : "Your level"} delay="0.2s">
        <div
          role="radiogroup"
          aria-label={`Your ${chosen?.name ?? ""} level`}
          className="grid gap-3 sm:grid-cols-2"
        >
          {levelsFor(course).map((l, i) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={level === l.id}
              onClick={() => setLevel(l.id)}
              data-tilt="6"
              className={cn(
                "flex items-center gap-4 rounded-lg border-2 p-4 text-left transition-colors",
                level === l.id
                  ? "border-ink bg-ink-soft shadow-[0_0_0_4px_rgb(124_104_255/0.15)]"
                  : "border-line bg-subtle hover:border-line-strong",
              )}
            >
              <span className="flex h-8 shrink-0 items-end gap-1" aria-hidden>
                {[0, 1, 2, 3].map((b) => (
                  <span
                    key={b}
                    className={cn(
                      "w-1.5 rounded-full",
                      b <= i ? "bg-ink" : "bg-muted",
                    )}
                    style={{ height: 8 + b * 7 }}
                  />
                ))}
              </span>
              <span>
                <span className="block font-bold">{l.title}</span>
                <span className="block text-small text-fg-2">{l.body}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Why are you learning?" delay="0.3s">
          <div
            role="group"
            aria-label="Goals"
            className="grid grid-cols-2 gap-2.5"
          >
            {goals.map((g) => {
              const on = picked.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() =>
                    setPicked((p) =>
                      on ? p.filter((x) => x !== g.id) : [...p, g.id],
                    )
                  }
                  className={cn(
                    "flex items-center gap-3 rounded-lg border-2 p-2.5 text-left font-bold transition-colors",
                    on
                      ? "border-ink bg-ink-soft"
                      : "border-line bg-subtle hover:border-line-strong",
                  )}
                >
                  <GlowIcon tone={g.tone} size={34}>
                    <g.icon className="size-full" aria-hidden />
                  </GlowIcon>
                  {g.label}
                </button>
              );
            })}
          </div>
        </Section>
        <Section title="Daily goal" delay="0.4s">
          <div
            role="radiogroup"
            aria-label="Daily goal"
            className="grid gap-2.5"
          >
            {dailyGoals.map((t) => (
              <button
                key={t.minutes}
                type="button"
                role="radio"
                aria-checked={minutes === t.minutes}
                onClick={() => setMinutes(t.minutes)}
                className={cn(
                  "flex items-center justify-between rounded-lg border-2 px-4 py-3 transition-colors",
                  minutes === t.minutes
                    ? "border-ink bg-ink-soft"
                    : "border-line bg-subtle hover:border-line-strong",
                )}
              >
                <span className="font-bold">{t.label}</span>
                <span className="text-small font-semibold text-fg-2 tabular">
                  {t.minutes} min a day · {t.xp} XP
                </span>
              </button>
            ))}
          </div>
        </Section>
      </div>

      <div
        className="flex animate-cine-up flex-col items-center gap-2 pt-2"
        style={{ animationDelay: "0.5s" }}
      >
        <Button
          type="submit"
          size="lg"
          disabled={!ready}
          iconRight={<ArrowRight aria-hidden />}
          className="h-14 min-w-72 text-lead"
        >
          {edit ? "Save changes" : "Start learning"}
        </Button>
        {!ready ? (
          <p className="text-small text-fg-3">
            Still needed: {missing.join(", ")}.
          </p>
        ) : null}
      </div>
    </form>
    </>
  );
}

/** New learners set up here; with `edit` (the /profile/edit page) the saved profile opens for changes. */
export function SetupForm({ edit = false }: { edit?: boolean }) {
  const state = useLearner();
  const router = useRouter();
  // While a new learner's setup is running, the profile already exists but the remaining steps must finish.
  const [settingUp, setSettingUp] = useState(false);
  const done = state !== null && Boolean(state.profile) && !edit && !settingUp;

  useEffect(() => {
    if (done) router.replace("/home");
    // Editing with no profile yet: there is nothing to edit, so set one up.
    if (edit && state !== null && !state.profile) router.replace("/setup");
  }, [done, edit, state, router]);

  if (!state || done || (edit && !state.profile)) {
    return (
      <div className="grid h-96 place-items-center" aria-busy="true">
        <span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" />
      </div>
    );
  }
  // New learners get the guided setup with Wis; the profile editor keeps the full form.
  if (!edit) return <WelcomeFlow onStart={() => setSettingUp(true)} />;
  return <Form initial={state.profile} edit={edit} onStart={() => setSettingUp(true)} />;
}
