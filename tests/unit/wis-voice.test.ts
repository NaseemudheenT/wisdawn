import { describe, expect, it } from "vitest";
import { birthdayOf, hear, nameOf, navOf, understood, type VoiceOptions } from "@/components/setup/wis-voice";

const o: VoiceOptions = {
  genders: [
    { id: "female", label: "Female" },
    { id: "male", label: "Male" },
    { id: "nonbinary", label: "Non-binary" },
    { id: "unsaid", label: "Prefer not to say" },
  ],
  countries: ["India", "Guinea", "Papua New Guinea", "United States", "United Kingdom", "Kenya"],
  languages: ["English", "Hindi", "Malayalam", "Swahili", "Chinese (Mandarin)"],
  study: [
    { id: "school", label: "At school" },
    { id: "college", label: "At college" },
    { id: "university", label: "At university" },
    { id: "working", label: "Working" },
    { id: "self", label: "Learning on my own" },
  ],
  hobbies: [
    { id: "football", label: "Football" },
    { id: "music", label: "Music" },
    { id: "drawing", label: "Drawing" },
  ],
  dreams: [
    { id: "doctor", label: "Doctor" },
    { id: "software", label: "Software developer" },
    { id: "unsure", label: "Not sure yet" },
  ],
  combos: [{ id: "science", name: "Science stream", courses: ["maths", "physics", "chemistry"] }],
  courses: [
    { id: "english", label: "English" },
    { id: "coding", label: "Coding" },
    { id: "maths", label: "Mathematics" },
  ],
  levels: [
    { id: "zero", title: "I'm new", label: "I'm new" },
    { id: "few", label: "A little" },
    { id: "simple", label: "Simple" },
    { id: "confident", label: "Confident" },
  ] as VoiceOptions["levels"],
  minutes: [5, 10, 15, 20, 30, 45],
  times: [
    { id: "morning", label: "Morning" },
    { id: "evening", label: "Evening" },
    { id: "night", label: "Night" },
  ],
  courseLimit: 3,
};

describe("setting up by voice", () => {
  it("understands moving on, going back, repeating and stopping", () => {
    expect(navOf("Next")).toBe("next");
    expect(navOf("okay continue please")).toBe("next");
    expect(navOf("go back")).toBe("back");
    expect(navOf("say that again")).toBe("repeat");
    expect(navOf("stop listening")).toBe("quiet");
    expect(navOf("next door neighbour")).toBeUndefined();
  });

  it("hears a name however it is said", () => {
    expect(nameOf("My name is aisha")).toBe("Aisha");
    expect(nameOf("I'm Rahul Kumar")).toBe("Rahul Kumar");
    expect(nameOf("call me sam")).toBe("Sam");
    expect(nameOf("Meera")).toBe("Meera");
    expect(nameOf("I want to learn many things today")).toBeUndefined();
  });

  it("hears a birthday in words or numbers", () => {
    expect(birthdayOf("12 March 2010", 2026)).toEqual({ day: "12", month: "3", year: "2010" });
    expect(birthdayOf("March 5th, 2012", 2026)).toEqual({ day: "5", month: "3", year: "2012" });
    expect(birthdayOf("the twenty-first of June two thousand and nine", 2026)).toEqual({ day: "21", month: "6", year: "2009" });
    expect(birthdayOf("nineteen ninety nine, the first of january", 2026)).toEqual({ day: "1", month: "1", year: "1999" });
    expect(birthdayOf("25/12/2008", 2026)).toEqual({ day: "25", month: "12", year: "2008" });
  });

  it("hears who someone is, where from and their language", () => {
    expect(hear("you", "I'm a boy from India and I speak Malayalam", o)).toEqual({ gender: "male", country: "India", native: "Malayalam" });
    expect(hear("you", "female, Papua New Guinea", o)).toEqual({ gender: "female", country: "Papua New Guinea" });
    expect(hear("you", "I live in the USA", o)).toEqual({ country: "United States" });
  });

  it("hears where they learn, what they love, their dream, courses, level and rhythm", () => {
    expect(hear("study", "I'm in college", o)).toEqual({ status: "college" });
    expect(hear("hobbies", "football and drawing", o)).toEqual({ hobbies: ["football", "drawing"] });
    expect(hear("dream", "I want to be a doctor and help my village", o)).toEqual({ dream: "doctor", dreamNote: "Doctor and help my village" });
    expect(hear("dream", "doctor", o)).toEqual({ dream: "doctor", dreamNote: "Become a doctor" });
    expect(hear("course", "the science stream", o)).toEqual({ picks: ["maths", "physics", "chemistry"] });
    expect(hear("course", "coding and English", o)).toEqual({ picks: ["coding", "english"] });
    expect(hear("level", "I'm completely new", o)).toEqual({ level: "zero" });
    expect(hear("rhythm", "fifteen minutes in the evening", o)).toEqual({ minutes: 15, studyTime: "evening" });
    expect(hear("rhythm", "25 minutes at night", o)).toEqual({ minutes: 20, studyTime: "night" });
  });

  it("says when it understood nothing", () => {
    expect(understood(hear("hobbies", "hmm let me think", o))).toBe(false);
    expect(understood(hear("study", "university", o))).toBe(true);
  });
});
