import { french } from "./french";
import { spanish } from "./spanish";
import { coding } from "./coding";
import { WORLD_LANGUAGES, worldCourses } from "./world-languages";
import type { ShortCourse } from "./content/lang-course";

/** Every short course, by its route key (/lesson/<key>/<id>). */
export const shortCourses: Record<string, ShortCourse> = {
  fr: french,
  es: spanish,
  code: coding,
  ...worldCourses,
};

/** The same courses by their course id (french, german, japanese...). */
const BY_ID: Record<string, ShortCourse> = {
  french,
  spanish,
  coding,
  ...Object.fromEntries(WORLD_LANGUAGES.map((l) => [l.id, worldCourses[l.key]])),
};
export const shortCourseForId = (id: string): ShortCourse | null => BY_ID[id] ?? null;
