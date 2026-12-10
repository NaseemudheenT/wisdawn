"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, Mail, MailCheck, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { learner } from "@/data/learner";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, PasswordInput } from "@/components/ui/fields";
import { useToast } from "@/components/ui/overlays";
import { Avatar, avatarHues } from "@/components/ui/primitives";

/**
 * Phase 01: these forms validate input for real and move through the flow,
 * but no account is created yet. Phase 02 connects them to authentication.
 */

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

function AuthHeading({ title, body }: { title: string; body?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="font-display text-h1 font-[750] sm:text-display">{title}</h1>
      {body ? <p className="mt-2 text-lead text-fg-2">{body}</p> : null}
    </div>
  );
}

function ProviderButtons() {
  const { toast } = useToast();
  const soon = (p: string) =>
    toast({ tone: "info", title: `${p} sign-in isn't connected yet`, body: "It's added with accounts in Phase 02. Use email for now." });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Button variant="secondary" onClick={() => soon("Google")}>
        Continue with Google
      </Button>
      <Button variant="secondary" onClick={() => soon("Apple")}>
        Continue with Apple
      </Button>
    </div>
  );
}

function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-small text-fg-3" role="separator">
      <span className="h-px flex-1 bg-line" />
      or with email
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

function passwordChecks(pw: string) {
  return [
    { label: "At least 10 characters", ok: pw.length >= 10 },
    { label: "A letter and a number", ok: /[a-z]/i.test(pw) && /\d/.test(pw) },
    { label: "Not a common password", ok: pw.length > 0 && !/^(password|12345|qwerty)/i.test(pw) },
  ];
}

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const checks = passwordChecks(pw);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your name.";
    if (!emailOk(email)) next.email = "Enter an email address like name@example.com.";
    if (!checks.every((c) => c.ok)) next.password = "Choose a stronger password using the checklist.";
    if (!terms) next.terms = "Agree to the terms to create your account.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    router.push(`/verify-email?email=${encodeURIComponent(email)}`);
  };

  return (
    <>
      <AuthHeading title="Create your account" body="Free to start. Your progress syncs across your phone and computer." />
      <ProviderButtons />
      <OrDivider />
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Field label="Your name" error={errors.name}>
          {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" icon={<UserRound aria-hidden />} />}
        </Field>
        <Field label="Email" error={errors.email}>
          {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" icon={<Mail aria-hidden />} />}
        </Field>
        <Field label="Password" error={errors.password}>
          {(p) => <PasswordInput {...p} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />}
        </Field>
        <ul className="-mt-2 grid gap-1" aria-label="Password checklist">
          {checks.map((c) => (
            <li key={c.label} className={cn("flex items-center gap-2 text-small", c.ok ? "text-ok" : "text-fg-3")}>
              <Check className={cn("size-4", !c.ok && "opacity-40")} aria-hidden />
              {c.label}
              <span className="sr-only">{c.ok ? "(met)" : "(not met)"}</span>
            </li>
          ))}
        </ul>
        <div>
          <Checkbox
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            label="I agree to the Terms of Service and Privacy Policy"
            description="We never sell your data. You can export or delete it at any time."
          />
          {errors.terms ? <p className="mt-1.5 text-small font-semibold text-bad">{errors.terms}</p> : null}
        </div>
        <Button type="submit" size="lg" block loading={busy}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-fg-2">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-ink hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!emailOk(email) || pw.length === 0) {
      setError("Enter your email and password.");
      return;
    }
    setError("");
    setBusy(true);
    router.push("/home");
  };

  return (
    <>
      <AuthHeading title="Welcome back" body="Log in to continue your course." />
      <ProviderButtons />
      <OrDivider />
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        {error ? (
          <p role="alert" className="rounded-md bg-bad-soft px-4 py-3 text-small font-semibold text-bad">
            {error}
          </p>
        ) : null}
        <Field label="Email">
          {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" icon={<Mail aria-hidden />} />}
        </Field>
        <Field label="Password">
          {(p) => <PasswordInput {...p} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />}
        </Field>
        <div className="-mt-2 flex justify-end">
          <Link href="/forgot-password" className="text-small font-bold text-ink hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" block loading={busy}>
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-fg-2">
        New to Proverba?{" "}
        <Link href="/signup" className="font-bold text-ink hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="text-center">
        <span className="mx-auto mb-5 grid size-16 place-items-center rounded-full bg-ok-soft text-ok">
          <MailCheck className="size-8" aria-hidden />
        </span>
        <AuthHeading title="Check your inbox" body={<>If an account uses <b className="text-fg">{email}</b>, a reset link is on its way. It works for 30 minutes.</>} />
        <div className="flex flex-col gap-3">
          <Button variant="secondary" onClick={() => setSent(false)}>
            Use a different email
          </Button>
          <Link href="/login" className="font-bold text-ink hover:underline">
            Back to log in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Reset your password" body="Enter the email you signed up with and we'll send you a link." />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!emailOk(email)) return setError("Enter an email address like name@example.com.");
          setError("");
          setSent(true);
        }}
        className="flex flex-col gap-5"
      >
        <Field label="Email" error={error}>
          {(p) => <Input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" icon={<Mail aria-hidden />} />}
        </Field>
        <Button type="submit" size="lg" block>
          Send reset link
        </Button>
        <Link href="/login" className="text-center font-bold text-ink hover:underline">
          Back to log in
        </Link>
      </form>
    </>
  );
}

export function VerifyForm() {
  const router = useRouter();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [email, setEmail] = useState(learner.email);
  const [wait, setWait] = useState(30);
  const [error, setError] = useState("");
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("email");
    // Read the address passed from sign-up once the page is in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (e) setEmail(e);
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const setAt = (i: number, v: string) => {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      const next = clean.slice(0, 6).split("");
      setDigits([...next, ...Array(6 - next.length).fill("")]);
      refs.current[Math.min(next.length, 5)]?.focus();
      return;
    }
    const copy = [...digits];
    copy[i] = clean;
    setDigits(copy);
    if (clean && i < 5) refs.current[i + 1]?.focus();
  };

  return (
    <>
      <AuthHeading title="Check your email" body={<>We sent a 6-digit code to <b className="text-fg">{email}</b>.</>} />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (digits.join("").length < 6) return setError("Enter all 6 digits.");
          router.push("/create-profile");
        }}
        className="flex flex-col gap-6"
      >
        <fieldset>
          <legend className="mb-2 text-small font-bold">Verification code</legend>
          <div className="flex gap-2 sm:gap-3">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                value={d}
                onChange={(e) => setAt(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
                }}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                aria-label={`Digit ${i + 1}`}
                className="h-16 w-full min-w-0 rounded-md border-2 border-line-strong bg-surface text-center font-display text-h1 font-[700] focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/15"
              />
            ))}
          </div>
          {error ? <p className="mt-2 text-small font-semibold text-bad">{error}</p> : null}
        </fieldset>
        <Button type="submit" size="lg" block>
          Verify email
        </Button>
      </form>
      <p className="mt-6 text-center text-fg-2">
        Didn&apos;t get it? Check spam, or{" "}
        <button
          type="button"
          disabled={wait > 0}
          onClick={() => {
            setWait(30);
            toast({ tone: "ok", title: "Code sent again", body: `Check ${email}.` });
          }}
          className="font-bold text-ink hover:underline disabled:text-fg-3 disabled:no-underline"
        >
          {wait > 0 ? `resend in ${wait}s` : "send a new code"}
        </button>
      </p>
    </>
  );
}

const avatarSet = avatarHues.slice(0, 6);

export function ProfileForm() {
  const router = useRouter();
  const [display, setDisplay] = useState(learner.name);
  const [handle, setHandle] = useState(learner.handle);
  const [avatar, setAvatar] = useState(0);
  const handleError = /^[a-z0-9._]{3,20}$/.test(handle) ? "" : "Use 3–20 lowercase letters, numbers, dots or underscores.";

  return (
    <>
      <AuthHeading title="Set up your profile" body="Friends and league members see this. You can change it later." />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!handleError && display.trim()) router.push("/onboarding/goals");
        }}
        className="flex flex-col gap-6"
      >
        <fieldset>
          <legend className="mb-3 text-small font-bold">Profile picture</legend>
          <div role="radiogroup" aria-label="Profile picture" className="flex flex-wrap gap-3">
            {avatarSet.map((hue, i) => (
              <button
                key={hue}
                type="button"
                role="radio"
                aria-checked={avatar === i}
                aria-label={`Colour ${i + 1}`}
                onClick={() => setAvatar(i)}
                className={cn("rounded-full p-1 ring-2 transition", avatar === i ? "ring-ink" : "ring-transparent hover:ring-line-strong")}
              >
                <Avatar initials={learner.initials} name={display || learner.name} color={hue} size={52} />
              </button>
            ))}
          </div>
          <p className="mt-2 text-small text-fg-3">More avatar styles unlock with rewards. They never affect learning.</p>
        </fieldset>
        <Field label="Display name">
          {(p) => <Input {...p} value={display} onChange={(e) => setDisplay(e.target.value)} autoComplete="nickname" />}
        </Field>
        <Field label="Username" hint="Shown on leaderboards as @username." error={handle && handleError ? handleError : undefined}>
          {(p) => <Input {...p} value={handle} onChange={(e) => setHandle(e.target.value.toLowerCase())} autoComplete="username" autoCapitalize="none" />}
        </Field>
        <Button type="submit" size="lg" block>
          Continue
        </Button>
      </form>
    </>
  );
}
