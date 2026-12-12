"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/overlays";

/** Keyboard shortcuts for the whole app. Press ? to see them. */
const GO: Record<string, [string, string]> = {
  h: ["/home", "Home"],
  l: ["/learn", "Learn"],
  p: ["/practice", "Practice"],
  s: ["/speak", "Speak"],
  b: ["/books", "Books"],
  t: ["/tools", "Tools"],
  r: ["/review", "Smart review"],
  w: ["/words", "My words"],
  n: ["/notebook", "Notebook"],
  o: ["/profile/stats", "Progress"],
  ",": ["/settings", "Settings"],
};

const typing = (el: EventTarget | null) => {
  const t = el as HTMLElement | null;
  return !!t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
};

function Key({ k }: { k: string }) {
  return <kbd className="inline-grid min-w-7 place-items-center rounded-md border border-line-strong bg-subtle px-1.5 py-0.5 font-mono text-small font-bold shadow-[0_2px_0_var(--line-strong)]">{k}</kbd>;
}

export function Shortcuts() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const pendingG = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "?" ) {
        if (typing(e.target) && e.isTrusted) return;
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (typing(e.target)) return;
      if (e.key === "/") {
        const search = document.getElementById("global-search") as HTMLInputElement | null;
        if (search) {
          e.preventDefault();
          search.focus();
        }
        return;
      }
      if (e.key === "g") {
        pendingG.current = e.timeStamp;
        return;
      }
      if (pendingG.current && e.timeStamp - pendingG.current < 1200 && GO[e.key]) {
        e.preventDefault();
        pendingG.current = 0;
        setOpen(false);
        router.push(GO[e.key][0]);
      } else pendingG.current = 0;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
  return (
    <Dialog open={open} onClose={() => setOpen(false)} title="Keyboard shortcuts" description="Work faster without the mouse." size="lg">
      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <h3 className="mb-2 font-bold">Go to (press g, then the letter)</h3>
          <ul className="grid gap-1.5">
            {Object.entries(GO).map(([k, [, label]]) => (
              <li key={k} className="flex items-center gap-2">
                <Key k="g" /> <Key k={k} /> <span className="font-semibold">{label}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="mb-2 font-bold">Anywhere</h3>
          <ul className="grid gap-1.5">
            <li className="flex items-center gap-2"><Key k="/" /> <span className="font-semibold">Search</span></li>
            <li className="flex items-center gap-2"><Key k="?" /> <span className="font-semibold">Show this list</span></li>
            <li className="flex items-center gap-2"><Key k="Esc" /> <span className="font-semibold">Close a panel</span></li>
          </ul>
          <h3 className="mb-2 mt-5 font-bold">In lessons and quizzes</h3>
          <ul className="grid gap-1.5">
            <li className="flex items-center gap-2"><Key k="1" />–<Key k="4" /> <span className="font-semibold">Choose an answer</span></li>
            <li className="flex items-center gap-2"><Key k="Enter" /> <span className="font-semibold">Check, then continue</span></li>
          </ul>
          <h3 className="mb-2 mt-5 font-bold">In books</h3>
          <ul className="grid gap-1.5">
            <li className="flex items-center gap-2"><Key k="←" /> <Key k="→" /> <span className="font-semibold">Turn the page</span></li>
          </ul>
        </section>
      </div>
    </Dialog>
  );
}
