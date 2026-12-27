/** The film's timing, shared by the picture (grand-intro.tsx) and the sound (film-sound.ts). Times are in ms. */
import { CT } from "./cosmos";

/**
 * After the space film: as the light of the big bang fades, the logo builds itself on a soft dark background, the name
 * rises, and with a swell the Start button arrives. Keep in step with scripts/intro-score/compose.py.
 */
export const F = { logo: CT.gone - 400, name: CT.gone + 1400, swell: CT.gone + 2500, start: CT.gone + 2900, end: CT.gone + 3900 };
