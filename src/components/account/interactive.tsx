"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Award, Bell, Download, LogOut, ShieldCheck, Trash2, Trophy } from "lucide-react";
import { cn } from "@/lib/cn";
import { learner, notifications as initial } from "@/data/learner";
import { Button } from "@/components/ui/button";
import { Dialog, useToast } from "@/components/ui/overlays";
import { Field, Input, Segmented, Select, Switch } from "@/components/ui/fields";
import { useTheme } from "@/components/shell/preview";

export function SettingsSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5 sm:p-6" aria-label={title}>
      <h2 className="font-display text-h3 font-[700]">{title}</h2>
      {description ? <p className="mt-1 text-small text-fg-2">{description}</p> : null}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  );
}

export function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const [size, setSize] = useState<"s" | "m" | "l">("m");
  return (
    <SettingsSection title="Appearance">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-semibold">Theme</span>
        <Segmented
          label="Theme"
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "Device" },
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-semibold">Text size</span>
        <Segmented
          label="Text size"
          value={size}
          onChange={(v) => {
            setSize(v);
            document.documentElement.style.fontSize = v === "s" ? "93.75%" : v === "l" ? "112.5%" : "";
          }}
          options={[
            { value: "s", label: "Smaller" },
            { value: "m", label: "Default" },
            { value: "l", label: "Larger" },
          ]}
        />
      </div>
      <Switch label="Reduce motion" description="Turns off animations and celebrations" />
      <Switch defaultChecked label="Sound effects" description="Short sounds for right and wrong answers" />
    </SettingsSection>
  );
}

export function DangerZone() {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const { toast } = useToast();
  return (
    <section className="rounded-lg border border-bad/40 bg-surface p-5 sm:p-6" aria-label="Your data">
      <h2 className="font-display text-h3 font-[700]">Your data</h2>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button
          variant="secondary"
          icon={<Download aria-hidden />}
          onClick={() => toast({ tone: "info", title: "Export requested", body: "Exports are emailed as a .zip once accounts are connected (Phase 02)." })}
        >
          Download my data
        </Button>
        <Button variant="ghost" icon={<LogOut aria-hidden />} onClick={() => toast({ tone: "info", title: "Logged out (preview)", body: "Sessions arrive in Phase 02." })}>
          Log out
        </Button>
        <Button variant="ghost" className="text-bad hover:bg-bad-soft hover:text-bad sm:ml-auto" icon={<Trash2 aria-hidden />} onClick={() => setOpen(true)}>
          Delete account
        </Button>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete your account?"
        description="This permanently deletes your progress, recordings, notes and certificates after 14 days. Log in before then to cancel."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Keep my account
            </Button>
            <Button
              variant="danger"
              disabled={confirmText !== "DELETE"}
              onClick={() => {
                setOpen(false);
                setConfirmText("");
                toast({ tone: "warn", title: "Not deleted", body: "This is a design preview, so no account exists yet." });
              }}
            >
              Delete account
            </Button>
          </>
        }
      >
        <div className="pb-2">
          <Field label="Type DELETE to confirm">{(p) => <Input {...p} value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />}</Field>
        </div>
      </Dialog>
    </section>
  );
}

export function RecordingsControl() {
  const [count, setCount] = useState(23);
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold">Voice recordings</p>
          <p className="text-small text-fg-2">{count} recordings stored, used only to give you feedback</p>
        </div>
        <Button size="sm" variant="secondary" disabled={count === 0} onClick={() => setOpen(true)}>
          Delete all recordings
        </Button>
      </div>
      <Field label="Keep recordings for">
        {(p) => (
          <Select {...p} defaultValue="30">
            <option value="0">Delete right after feedback</option>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
          </Select>
        )}
      </Field>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete all recordings?"
        description="Your speaking scores and feedback stay. The audio itself is removed and can't be recovered."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setCount(0);
                setOpen(false);
              }}
            >
              Delete recordings
            </Button>
          </>
        }
      />
    </>
  );
}

const kindIcon = { streak: Bell, review: Bell, achievement: Award, league: Trophy, security: ShieldCheck } as const;

export function NotificationInbox() {
  const [items, setItems] = useState(initial);
  const unread = items.filter((n) => n.unread).length;
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-small font-semibold text-fg-2" aria-live="polite">
          {unread ? `${unread} unread` : "All caught up"}
        </p>
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" disabled={!unread} onClick={() => setItems((x) => x.map((n) => ({ ...n, unread: false })))}>
            Mark all as read
          </Button>
          <Link href="/settings/notifications" className="inline-flex h-9 items-center rounded-full px-4 text-small font-bold text-ink hover:bg-ink-soft">
            Settings
          </Link>
        </div>
      </div>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {items.map((n) => {
          const Icon = kindIcon[n.kind as keyof typeof kindIcon] ?? Bell;
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => setItems((x) => x.map((y) => (y.id === n.id ? { ...y, unread: false } : y)))}
                className={cn("flex w-full items-start gap-4 px-5 py-4 text-left hover:bg-subtle/60", n.unread && "bg-ink-soft/30")}
              >
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", n.kind === "security" ? "bg-warn-soft text-warn" : "bg-ink-soft text-ink-soft-fg")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{n.title}</span>
                  <span className="block text-small text-fg-2">{n.body}</span>
                  <span className="mt-1 block text-caption text-fg-3">{n.when}</span>
                </span>
                {n.unread ? <span className="mt-2 size-2.5 shrink-0 rounded-full bg-brand" aria-label="Unread" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function AccountFields() {
  const [saved, setSaved] = useState(false);
  return (
    <SettingsSection title="Account">
      <Field label="Display name">{(p) => <Input {...p} defaultValue={learner.name} onChange={() => setSaved(false)} />}</Field>
      <Field label="Email" hint="We'll send a code to confirm a new address.">
        {(p) => <Input {...p} type="email" defaultValue={learner.email} onChange={() => setSaved(false)} />}
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setSaved(true)}>Save changes</Button>
        <Link href="/forgot-password" className="text-small font-bold text-ink hover:underline">
          Change password
        </Link>
        {saved ? (
          <span role="status" className="text-small font-semibold text-ok">
            Changes saved on this device (preview)
          </span>
        ) : null}
      </div>
    </SettingsSection>
  );
}
