import { french } from "./french";
import { spanish } from "./spanish";
import { coding } from "./coding";
import type { ShortCourse } from "./content/lang-course";

/** Every short course, by its route key (/lesson/<key>/<id>). */
export const shortCourses: Record<string, ShortCourse> = {
  fr: french,
  es: spanish,
  code: coding,
};
