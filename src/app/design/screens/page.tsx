import type { Metadata } from "next";
import Link from "next/link";
import { screens } from "@/data/screens";

export const metadata: Metadata = { title: "Screens" };

const stateKeys = ["loading", "empty", "error", "locked"] as const;

export default function ScreensPage() {
  const sections = Array.from(new Set(screens.map((s) => s.section)));
  return (
    <>
      <h1 className="font-display text-display font-[750]">Screen inventory</h1>
      <p className="mt-2 max-w-[64ch] text-lead text-fg-2">
        {screens.length} screens across {sections.length} areas, all implemented in this build with sample data. Open any screen, or jump
        straight to one of its states.
      </p>
      <div className="mt-10 flex flex-col gap-10">
        {sections.map((sec) => (
          <section key={sec} aria-labelledby={sec}>
            <h2 id={sec} className="mb-3 font-display text-h2 font-[700]">
              {sec}
            </h2>
            <div className="overflow-x-auto rounded-lg border border-line bg-surface">
              <table className="w-full min-w-[48rem] text-left text-small">
                <thead className="bg-subtle text-fg-2">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">Screen</th>
                    <th scope="col" className="px-4 py-3 font-bold">Purpose</th>
                    <th scope="col" className="px-4 py-3 font-bold">States</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {screens
                    .filter((s) => s.section === sec)
                    .map((s) => (
                      <tr key={s.name + s.route}>
                        <th scope="row" className="px-4 py-3 align-top">
                          <Link href={s.route} className="font-bold text-ink hover:underline">
                            {s.name}
                          </Link>
                          <span className="block text-caption font-normal text-fg-3">{s.route}</span>
                        </th>
                        <td className="max-w-md px-4 py-3 align-top text-fg-2">{s.purpose}</td>
                        <td className="px-4 py-3 align-top">
                          <span className="flex flex-wrap gap-1.5">
                            {stateKeys
                              .filter((k) => k === "loading" || k === "error" || !s.states[k].startsWith("Not applicable"))
                              .map((k) => (
                                <a key={k} href={`${s.route}?state=${k}`} className="rounded-full bg-subtle px-2.5 py-1 text-caption font-bold capitalize text-fg-2 hover:bg-ink-soft hover:text-ink-soft-fg">
                                  {k}
                                </a>
                              ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-small text-fg-3">Full per-screen specifications (layout, components, buttons, every state, responsive behaviour, navigation) are in docs/design/SCREEN_INVENTORY.md.</p>
    </>
  );
}
