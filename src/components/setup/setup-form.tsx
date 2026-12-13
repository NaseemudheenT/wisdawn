"use client";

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
import { cn } from "@/lib/cn";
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
  type Look,
  type Profile,
  type StartLevel,
} from "@/lib/learner-store";
import { dailyGoals } from "@/lib/progress";

const levels: { id: StartLevel; title: string; body: string }[] = [
  { id: "zero", title: "I'm new to English", body: "Start with the alphabet" },
  { id: "few", title: "I know a few words", body: "Start with letter sounds" },
  {
    id: "simple",
    title: "I can say simple things",
    body: "Start with everyday words",
  },
  {
    id: "confident",
    title: "I can have a conversation",
    body: "Start with greetings and sentences",
  },
];

const goals: {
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

const countries = [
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

const MONTHS = [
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
type Gender = NonNullable<Profile["gender"]>;
const genders: { id: Gender; label: string }[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "nonbinary", label: "Non-binary" },
  { id: "unsaid", label: "Prefer not to say" },
];

/** A first avatar that fits the learner's gender and age; they can change every part. */
function autoLook(gender: Gender | "", age: number, seed: string): AvatarLook {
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
  return {
    age: a,
    style: a === 3 && gender === "male" && h % 3 === 0 ? 4 : style,
    hair: a === 3 ? 7 : [0, 1, 2, 3][h % 4],
    skin: (h >>> 4) % 8,
    shirt: (h >>> 7) % 10,
    top: a === 0 ? 1 : a === 3 ? 3 : (h >>> 9) % 5,
    eyes: a === 0 ? 2 : 0,
    mouth: 0,
    facial: gender === "male" && a >= 2 && h % 4 === 1 ? 3 : 0,
    glasses: a === 3 && h % 2 === 0 ? 1 : 0,
    bg: (h >>> 11) % 7,
  };
}

/** A real calendar date (no 31 February) that is not in the future. */
function validDate(y: string, m: string, d: string) {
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

function Form({ initial, edit }: { initial: Profile | null; edit: boolean }) {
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
  useEffect(() => {
    void passkeySupported().then(setPasskeyOk);
  }, []);
  const [native, setNative] = useState(initial?.nativeLanguage ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [level, setLevel] = useState<StartLevel | "">(initial?.level ?? "");
  const [picked, setPicked] = useState<string[]>(initial?.goals ?? []);
  const [minutes, setMinutes] = useState(initial?.dailyMinutes ?? 10);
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
  const ready =
    name.trim().length > 0 &&
    level !== "" &&
    Boolean(birthDate) &&
    !ageError &&
    gender !== "";
  const missing = [
    !name.trim() && "your first name",
    (!birthDate || ageError) && "your date of birth",
    !gender && "your gender",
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

  const finish = async () => {
    if (!ready) return;
    const acct = currentAccountId() || ensureAccounts()[0].id;
    fixId(acct, name.trim(), handle || previewId(acct, name.trim()));
    if (protect && passkeyOk && !hasPasskey) {
      try {
        await addFaceId(acct);
      } catch {
        // The learner closed the Face ID prompt: they can add a passkey later in Settings.
      }
    }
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
    });
    router.push(edit ? "/profile" : "/home");
  };

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        void finish();
      }}
    >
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
              <legend className="mb-1.5 text-small font-bold">Gender</legend>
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
                Used for your first avatar and how characters talk to you. It
                stays on this device.
              </span>
            </fieldset>
          </div>
        </div>
      </Section>

      <Section title="Your English" delay="0.2s">
        <div
          role="radiogroup"
          aria-label="Your English level"
          className="grid gap-3 sm:grid-cols-2"
        >
          {levels.map((l, i) => (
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
  );
}

/** New learners set up here; with `edit` (the /profile/edit page) the saved profile opens for changes. */
export function SetupForm({ edit = false }: { edit?: boolean }) {
  const state = useLearner();
  const router = useRouter();
  const done = state !== null && Boolean(state.profile) && !edit;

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
  return <Form initial={state.profile} edit={edit} />;
}
