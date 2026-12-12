import Link from "next/link";
import {
  BookOpenText,
  Check,
  Dumbbell,
  GraduationCap,
  Lock,
  Play,
  Star,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { LessonRef, Unit } from "@/data/types";
import { ButtonLink } from "@/components/ui/button";

const kindLabel: Record<LessonRef["kind"], string> = {
  lesson: "Lesson",
  practice: "Practice",
  story: "Story",
  mastery: "Mastery challenge",
  exam: "Unit test",
  task: "Real-world task",
};

function KindIcon({
  kind,
  className,
}: {
  kind: LessonRef["kind"];
  className?: string;
}) {
  const Icon =
    kind === "exam"
      ? GraduationCap
      : kind === "mastery"
        ? Star
        : kind === "story"
          ? BookOpenText
          : kind === "practice"
            ? Dumbbell
            : Play;
  return <Icon className={className} aria-hidden />;
}

/** The lesson tile: a squircle whose fill encodes status. */
export function LessonTile({
  lesson,
  size = 56,
}: {
  lesson: LessonRef;
  size?: number;
}) {
  const big = lesson.kind === "exam" || lesson.kind === "mastery";
  const s = big ? size + 8 : size;
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center rounded-[34%] [&_svg]:size-[42%]",
        lesson.status === "done" && "bg-brand glow text-on-ink",
        lesson.status === "current" &&
          "bg-gold ring-4 ring-hl/30 shadow-[0_0_24px_rgb(255_200_60/0.6)]",
        lesson.status === "open" && "border-2 border-ink bg-surface text-ink",
        (lesson.status === "locked" || lesson.status === "soon") &&
          "bg-muted text-fg-3",
      )}
      style={{ width: s, height: s }}
      aria-hidden
    >
      {lesson.status === "done" ? (
        lesson.kind === "lesson" ? (
          <Check strokeWidth={3} />
        ) : (
          <KindIcon kind={lesson.kind} />
        )
      ) : lesson.status === "locked" || lesson.status === "soon" ? (
        <Lock />
      ) : (
        <KindIcon kind={lesson.kind} />
      )}
    </span>
  );
}

export function LessonRow({
  lesson,
  href,
}: {
  lesson: LessonRef;
  href: string;
}) {
  const statusText =
    lesson.status === "done"
      ? "Completed"
      : lesson.status === "current"
        ? "Up next"
        : lesson.status === "open"
          ? "Open"
          : lesson.status === "soon"
            ? "In preparation"
            : "Locked";
  const content = (
    <>
      <LessonTile lesson={lesson} />
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block font-bold",
            lesson.status === "locked" && "text-fg-3",
          )}
        >
          {lesson.title}
        </span>
        <span className="block text-small text-fg-2">
          {kindLabel[lesson.kind]}, {lesson.minutes} min, {lesson.xp} XP
          <span className="sr-only">. {statusText}</span>
        </span>
      </span>
    </>
  );
  if (lesson.status === "soon") {
    return (
      <div className="flex items-center gap-4 rounded-lg p-3 opacity-70">
        {content}
        <span className="text-small font-semibold text-fg-3">
          In preparation
        </span>
      </div>
    );
  }
  if (lesson.status === "current") {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-[rgb(255_200_60/0.5)] bg-[linear-gradient(120deg,rgb(255_190_60/0.16),rgb(124_77_255/0.12))] p-3 pr-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-4">{content}</div>
        <ButtonLink href={href} className="sm:ml-auto">
          Start
        </ButtonLink>
      </div>
    );
  }
  return (
    <Link
      href={href}
      aria-disabled={lesson.status === "locked" || undefined}
      className={cn(
        "flex items-center gap-4 rounded-lg p-3 transition-colors",
        lesson.status === "locked" ? "hover:bg-subtle/60" : "hover:bg-subtle",
      )}
    >
      {content}
      {lesson.status === "done" ? (
        <span className="text-small font-semibold text-ok">Done</span>
      ) : null}
    </Link>
  );
}

/** A unit's chapters drawn along a vertical spine. */
export function UnitSpine({
  unit,
  hrefFor = (id) => `/lesson/${id}`,
}: {
  unit: Unit;
  hrefFor?: (id: string) => string;
}) {
  return (
    <div className="relative">
      <span
        className="absolute bottom-6 left-[2.15rem] top-6 w-0.5 rounded-full bg-gradient-to-b from-[#8f7bff]/70 via-line-strong to-line"
        aria-hidden
      />
      {unit.chapters.map((c) => (
        <div key={c.id} className="relative">
          <h3 className="relative ml-[4.75rem] mt-4 pb-1 text-small font-bold text-fg-3 first:mt-0">
            {c.title}
          </h3>
          <ol className="flex flex-col gap-1">
            {c.lessons.map((l) => (
              <li key={l.id}>
                <LessonRow lesson={l} href={hrefFor(l.id)} />
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

export function UnitNumber({ unit, size = 64 }: { unit: Unit; size?: number }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-[30%] font-display font-[800] tabular",
        unit.status === "done" && "bg-brand glow text-on-ink",
        unit.status === "current" &&
          "bg-gold shadow-[0_0_24px_rgb(255_200_60/0.55)]",
        (unit.status === "locked" || unit.status === "soon") &&
          "bg-muted text-fg-3",
      )}
      style={{ width: size, height: size, fontSize: size * 0.48 }}
      aria-hidden
    >
      {unit.number}
    </span>
  );
}
