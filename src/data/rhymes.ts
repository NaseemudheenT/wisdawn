/**
 * Sing-along nursery rhymes. Words and tunes are traditional and long out of copyright
 * (all from the 18th and 19th centuries). Each line is a list of syllables, each with its
 * note (MIDI number) and length in beats, so the words light up exactly as they are sung.
 */
export type Syllable = { t: string; n: number; d: number; space?: boolean };
export type Rhyme = { id: string; title: string; scene: "star" | "boat" | "bridge" | "sheep"; tempo: number; lines: Syllable[][] };

const C = 60, D = 62, E = 64, F = 65, G = 67, A = 69, B = 71, C5 = 72;

/** Build a line from "syl syl- syl" text and notes: a trailing hyphen joins a syllable to the next. */
function line(text: string, notes: number[], lengths: number[]): Syllable[] {
  const parts = text.split(" ");
  if (parts.length !== notes.length || notes.length !== lengths.length) throw new Error(`Rhyme line mismatch: ${text}`);
  return parts.map((p, i) => ({ t: p.endsWith("-") ? p.slice(0, -1) : p, n: notes[i], d: lengths[i], space: !p.endsWith("-") }));
}

const q = (n: number, last = 2) => [...Array(n - 1).fill(1), last];

export const rhymes: Rhyme[] = [
  {
    id: "twinkle",
    title: "Twinkle, Twinkle, Little Star",
    scene: "star",
    tempo: 92,
    lines: [
      line("Twin- kle, twin- kle, lit- tle star,", [C, C, G, G, A, A, G], q(7)),
      line("How I won- der what you are!", [F, F, E, E, D, D, C], q(7)),
      line("Up a- bove the world so high,", [G, G, F, F, E, E, D], q(7)),
      line("Like a dia- mond in the sky.", [G, G, F, F, E, E, D], q(7)),
      line("Twin- kle, twin- kle, lit- tle star,", [C, C, G, G, A, A, G], q(7)),
      line("How I won- der what you are!", [F, F, E, E, D, D, C], q(7, 3)),
    ],
  },
  {
    id: "row-your-boat",
    title: "Row, Row, Row Your Boat",
    scene: "boat",
    tempo: 100,
    lines: [
      line("Row, row, row your boat", [C, C, C, D, E], [1.5, 1.5, 1, 0.5, 1.5]),
      line("Gent- ly down the stream.", [E, D, E, F, G], [1, 0.5, 1, 0.5, 3]),
      line("Mer- ri- ly, mer- ri- ly, mer- ri- ly, mer- ri- ly,", [C5, C5, C5, G, G, G, E, E, E, C, C, C], Array(12).fill(0.5)),
      line("Life is but a dream.", [G, F, E, D, C], [1, 0.5, 1, 0.5, 3]),
    ],
  },
  {
    id: "london-bridge",
    title: "London Bridge Is Falling Down",
    scene: "bridge",
    tempo: 104,
    lines: [
      line("Lon- don Bridge is fall- ing down,", [G, A, G, F, E, F, G], [1.5, 0.5, 1, 1, 1, 1, 2]),
      line("Fall- ing down, fall- ing down.", [D, E, F, E, F, G], [1, 1, 2, 1, 1, 2]),
      line("Lon- don Bridge is fall- ing down,", [G, A, G, F, E, F, G], [1.5, 0.5, 1, 1, 1, 1, 2]),
      line("My fair la- dy.", [D, G, E, C], [2, 2, 1, 3]),
    ],
  },
  {
    id: "baa-baa",
    title: "Baa, Baa, Black Sheep",
    scene: "sheep",
    tempo: 96,
    lines: [
      line("Baa, baa, black sheep, have you an- y wool?", [C, C, G, G, A, B, C5, A, G], [1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 2]),
      line("Yes sir, yes sir, three bags full;", [F, F, E, E, D, D, C], q(7)),
      line("One for the mas- ter, and one for the dame,", [G, G, G, F, F, E, E, E, E, D], [1, 0.5, 0.5, 1, 1, 1, 0.5, 0.5, 1, 2]),
      line("And one for the lit- tle boy who lives down the lane.", [G, G, G, G, F, F, F, F, E, E, E, D], [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 3]),
    ],
  },
];
