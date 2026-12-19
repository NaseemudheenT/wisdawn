/**
 * The parts of Wisdawn that have a world of their own. Moving between them changes the background, and the
 * accent colours of the menu, the cards and the Dynamic Island, with a transition. Everything else shows the
 * course's city.
 */
export type Section = "city" | "classroom" | "library" | "space" | "ocean" | "lab" | "business" | "earth" | "studio";

export function sectionOf(pathname: string): Section {
  if (/^\/(classes|live)(\/|$)/.test(pathname) || pathname === "/subjects" || /^\/subjects\/civics(\/|$)/.test(pathname)) return "classroom";
  if (/^\/reels(\/|$)/.test(pathname)) return "studio";
  if (/^\/(books|stories|dictionary|handbook|notebook|words)(\/|$)/.test(pathname)) return "library";
  if (/^\/subjects\/space(\/|$)/.test(pathname)) return "space";
  if (/^\/(subjects\/oceans|explore\/ocean)(\/|$)/.test(pathname)) return "ocean";
  if (/^\/subjects\/(money|business)(\/|$)/.test(pathname)) return "business";
  if (/^\/subjects\/(climate)(\/|$)/.test(pathname)) return "earth";
  if (/^\/subjects\/(body|thinking|technology)(\/|$)/.test(pathname)) return "lab";
  return "city";
}

export const SECTION_NAME: Record<Section, string> = {
  city: "City",
  classroom: "Classroom",
  library: "Library",
  space: "Space",
  ocean: "Ocean",
  lab: "Lab",
  business: "Business district",
  earth: "Planet Earth",
  studio: "Studio",
};
