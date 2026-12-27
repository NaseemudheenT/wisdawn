/** The film's timing, shared by the picture (grand-intro.tsx) and the sound (film-sound.ts). Times are in ms. */
import { CT } from "./cosmos";

/** The film's clock (ms). The orb scene below uses its own times, shifted by ORB_SHIFT. */
export const ORB_SHIFT = CT.bang - 700;
export const F = { logo: ORB_SHIFT + 5900, name: ORB_SHIFT + 7200, swell: ORB_SHIFT + 8400, start: ORB_SHIFT + 8800, end: ORB_SHIFT + 9800 };
/** Orb scene times (its clock = film clock - ORB_SHIFT); `lift` and `end` are when the film ends. */
export const T = { orb: 1400, implode: 5000, flash: 5800, logo: 5900, lift: F.end - ORB_SHIFT, end: F.end - ORB_SHIFT };
