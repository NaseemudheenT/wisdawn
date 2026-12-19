"use client";

import Link from "next/link";
import { SmartBoard, useLocalBoard } from "./smart-board";
import { useActiveCourse } from "@/lib/active-course";

/** A personal smart board, kept on this device: for working out problems, planning and practising writing. */
export function BoardHome() {
  const course = useActiveCourse();
  const { doc, dispatch } = useLocalBoard("mine");
  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 pb-24 pt-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-h1 font-[750]">Smart board</h1>
          <p className="text-fg-2">Write, draw and graph for {course.name}. Your pages stay on this device.</p>
        </div>
        <Link href="/live" className="inline-flex h-10 items-center rounded-full bg-subtle px-4 text-small font-bold">
          Use it in a live class
        </Link>
      </header>
      <SmartBoard doc={doc} dispatch={dispatch} title="My board" />
    </div>
  );
}
