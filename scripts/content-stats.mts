/** Prints how much teaching content each course has (used by the audit). */
import * as cur from "../src/data/curriculum.ts";
import * as fr from "../src/data/french.ts";
import * as es from "../src/data/spanish.ts";
import * as code from "../src/data/coding.ts";
import * as chess from "../src/data/chess-lessons.ts";
const show = (name: string, mod: Record<string, unknown>) => {
  const parts = Object.entries(mod)
    .filter(([, v]) => Array.isArray(v))
    .map(([k, v]) => `${k}=${(v as unknown[]).length}`);
  console.log(name.padEnd(10), parts.join(" "));
};
show("english", cur);
show("french", fr);
show("spanish", es);
show("coding", code);
show("chess", chess);
