"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, Bell, Flame, Mail, Plus, Search, Trash2 } from "lucide-react";
import { Button, IconButton } from "@/components/ui/button";
import { Checkbox, ChoiceCard, Field, Input, PasswordInput, Segmented, Select, Switch, Tabs, Textarea } from "@/components/ui/fields";
import { Dialog, Tip, useToast } from "@/components/ui/overlays";
import { Avatar, Badge, Card, LevelBadge, Mark, ProgressBar, ProgressRing, SkillTag, Stat, type Tone } from "@/components/ui/primitives";
import { EmptyState, ErrorState, LockedState, SkeletonScreen } from "@/components/ui/states";
import { LessonTile } from "@/components/learn/path";
import { Logo, LogoMark } from "@/components/brand/logo";

function Demo({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="border-t border-line py-10 first:border-0 first:pt-0">
      <h2 className="font-display text-h2 font-[700]">{title}</h2>
      {note ? <p className="mt-1 max-w-[64ch] text-small text-fg-2">{note}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function ComponentGallery() {
  const [seg, setSeg] = useState<"day" | "week" | "month">("week");
  const [tab, setTab] = useState<"a" | "b" | "c">("a");
  const [choice, setChoice] = useState(1);
  const [dialog, setDialog] = useState(false);
  const { toast } = useToast();
  const tones: Tone[] = ["neutral", "ink", "ok", "bad", "warn", "info", "hl", "flame", "quill"];

  return (
    <div>
      <Demo title="Brand" note="Logo mark: a lowercase p whose bowl is a speech bubble, underlined by a highlighter stroke.">
        <div className="flex flex-wrap items-center gap-8">
          <Logo size={40} />
          <LogoMark size={64} />
          <LogoMark size={32} />
        </div>
      </Demo>

      <Demo title="Buttons" note="Pills, because anything pressable is a pill. One primary button per view.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="highlight">Highlight</Button>
          <Button variant="success">Success</Button>
          <Button variant="danger" icon={<Trash2 aria-hidden />}>
            Danger
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg" iconRight={<ArrowRight aria-hidden />}>
            Large
          </Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
          <IconButton label="Add" variant="secondary">
            <Plus className="size-5" aria-hidden />
          </IconButton>
          <IconButton label="Notifications">
            <Bell className="size-5" aria-hidden />
          </IconButton>
        </div>
      </Demo>

      <Demo title="Inputs" note="Labels always visible. Hints and errors are linked to the field for screen readers.">
        <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
          <Field label="Email" hint="We'll never share it.">
            {(p) => <Input {...p} icon={<Mail aria-hidden />} placeholder="name@example.com" />}
          </Field>
          <Field label="Email" error="Enter an email address like name@example.com.">
            {(p) => <Input {...p} defaultValue="sara@" />}
          </Field>
          <Field label="Password">{(p) => <PasswordInput {...p} defaultValue="secret-password-1" />}</Field>
          <Field label="Search">{(p) => <Input {...p} icon={<Search aria-hidden />} placeholder="Search a word" />}</Field>
          <Field label="Accent">
            {(p) => (
              <Select {...p}>
                <option>No preference</option>
                <option>British English</option>
              </Select>
            )}
          </Field>
          <Field label="Disabled">{(p) => <Input {...p} disabled defaultValue="Can't edit" />}</Field>
          <Field label="Your sentence" className="sm:col-span-2">
            {(p) => <Textarea {...p} placeholder="Write here" />}
          </Field>
        </div>
      </Demo>

      <Demo title="Selection controls">
        <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <div className="grid gap-4">
            <Checkbox defaultChecked label="Review reminders" description="When words are due" />
            <Checkbox label="Weekly email" />
            <Switch defaultChecked label="Sound effects" description="Right and wrong answer sounds" />
            <Switch label="Reduce motion" />
          </div>
          <div role="radiogroup" aria-label="Daily goal" className="grid gap-3">
            {["Casual", "Regular", "Serious"].map((t, i) => (
              <ChoiceCard key={t} title={t} description={`${(i + 1) * 5} minutes a day`} selected={choice === i} onSelect={() => setChoice(i)} />
            ))}
          </div>
          <Segmented
            label="Range"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
            ]}
          />
          <Tabs
            label="Example tabs"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "a", label: "Words", count: 8 },
              { value: "b", label: "Rules", count: 3 },
              { value: "c", label: "Notes" },
            ]}
          />
        </div>
      </Demo>

      <Demo title="Badges and tags">
        <div className="flex flex-wrap gap-2">
          {tones.map((t) => (
            <Badge key={t} tone={t}>
              {t}
            </Badge>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(["pre-a1", "a1", "a2", "b1", "b2", "c1", "c2"] as const).map((l) => (
            <LevelBadge key={l} level={l} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          {(["vocabulary", "grammar", "listening", "speaking"] as const).map((s) => (
            <SkillTag key={s} skill={s} />
          ))}
        </div>
      </Demo>

      <Demo title="Progress" note="Bars for linear progress, rings for goals. Every one has an accessible label and value.">
        <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <div className="grid gap-4">
            <ProgressBar value={40} label="Unit progress" />
            <ProgressBar value={6} max={10} tone="hl" label="Quest" />
            <ProgressBar value={100} tone="ok" label="Complete" />
            <ProgressBar value={62} color="var(--sk-vocabulary)" size="sm" label="Vocabulary" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <ProgressRing value={30} max={50} label="Daily goal" color="var(--hl-strong)" size={72} stroke={8}>
              <span className="font-display font-[750]">60%</span>
            </ProgressRing>
            <ProgressRing value={62} label="Vocabulary" color="var(--sk-vocabulary)" size={72} stroke={8}>
              <span className="font-display font-[750]">62</span>
            </ProgressRing>
            <Stat tone="flame" icon={<Flame aria-hidden />} value={12} label="Day streak" />
          </div>
        </div>
      </Demo>

      <Demo title="Lesson tiles" note="Status is shown by fill and icon, not colour alone: check, play, outline and lock.">
        <div className="flex flex-wrap items-end gap-4">
          {(["done", "current", "open", "locked"] as const).map((st) => (
            <div key={st} className="flex flex-col items-center gap-2">
              <LessonTile lesson={{ id: st, title: st, kind: "lesson", skills: [], minutes: 6, xp: 15, status: st }} />
              <span className="text-caption font-semibold capitalize text-fg-2">{st}</span>
            </div>
          ))}
          <div className="flex flex-col items-center gap-2">
            <LessonTile lesson={{ id: "m", title: "Mastery", kind: "mastery", skills: [], minutes: 8, xp: 30, status: "open" }} />
            <span className="text-caption font-semibold text-fg-2">Mastery</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <LessonTile lesson={{ id: "e", title: "Exam", kind: "exam", skills: [], minutes: 12, xp: 40, status: "locked" }} />
            <span className="text-caption font-semibold text-fg-2">Exam</span>
          </div>
        </div>
      </Demo>

      <Demo title="The highlighter" note="Marks what is being taught. Use it on learning content only, never on marketing headlines.">
        <p className="font-display text-[3rem] font-[800] tracking-[-0.03em]">
          c<Mark>a</Mark>t, b<Mark>e</Mark>d, <Mark animate>sh</Mark>ip
        </p>
        <p className="mt-2 text-lead">
          In English, <Mark>since</Mark> goes with a starting point and <Mark>for</Mark> goes with a length of time.
        </p>
      </Demo>

      <Demo title="Cards, avatars and tips">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <h3 className="font-display text-h3 font-[700]">Card</h3>
            <p className="mt-1 text-small text-fg-2">Border, no shadow. Radius 20px.</p>
          </Card>
          <Card className="flex items-center gap-3 p-5">
            <Avatar initials="SA" name="Sara Ahmed" />
            <Avatar initials="KW" name="Kenji Watanabe" size={48} />
            <Avatar initials="PN" name="Priya Nair" size={56} ring />
            <span className="text-small text-fg-2">
              Tap the <Tip label="dotted word">A short explanation appears here.</Tip>
            </span>
          </Card>
        </div>
      </Demo>

      <Demo title="Dialogs and toasts" note="Native dialog element: focus is trapped and Escape closes it. Toasts are announced politely.">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setDialog(true)}>
            Open dialog
          </Button>
          <Button variant="secondary" onClick={() => toast({ tone: "ok", title: "Saved to your notebook", body: "It joins tomorrow's review." })}>
            Show success toast
          </Button>
          <Button variant="secondary" onClick={() => toast({ tone: "warn", title: "You're offline", body: "Progress is kept on this device and syncs later." })}>
            Show warning toast
          </Button>
        </div>
        <Dialog
          open={dialog}
          onClose={() => setDialog(false)}
          title="Leave this lesson?"
          description="You'll start this lesson from the beginning next time."
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setDialog(false)}>
                Leave lesson
              </Button>
              <Button onClick={() => setDialog(false)}>Keep learning</Button>
            </>
          }
        />
      </Demo>

      <Demo title="Screen states" note="Every screen supports these. Use the Preview control (bottom corner) to switch any screen into each state.">
        <div className="grid gap-4 lg:grid-cols-2">
          <EmptyState title="No mistakes to fix" body="When you get something wrong, it lands here with an explanation." action={{ label: "Start a lesson", href: "/learn" }} />
          <ErrorState />
          <LockedState title="Unit 3 is locked" body="Lessons open once you pass the exam for the unit before it." requirement="Pass the Unit 2 exam" />
          <div className="rounded-lg border border-line bg-surface p-5">
            <SkeletonScreen layout="list" />
          </div>
        </div>
      </Demo>
    </div>
  );
}
