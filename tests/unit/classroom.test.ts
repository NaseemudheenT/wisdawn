import { describe, expect, it } from "vitest";
import { parseLesson } from "@/lib/classroom";

const sample = `TITLE: Newton's first law
DURATION: about 15 minutes
OBJECTIVES:
- Say what inertia is
- Spot it in everyday life
INTRO: Welcome! Today we look at why things keep moving.
PART: What inertia means
SAY: Objects keep doing what they are doing unless a force acts.
BOARD:
- At rest stays at rest
- Moving keeps moving
EXAMPLE: A book on a table stays put.
PART: Inertia on the bus
SAY: When the bus stops, you lean forward.
BOARD:
- Your body keeps moving
EXAMPLE: Seat belts stop you.
PRACTICE: Why do you lean forward when a bus brakes?
ANSWER: Your body keeps moving forward because of inertia.
SUMMARY:
- Inertia resists change
- Forces change motion
TASK: Find two examples of inertia at home.
CLOSE: Great work today!`;

describe("virtual classroom lessons", () => {
  it("turns the teacher's labelled lesson into board slides", () => {
    const l = parseLesson(sample, "Physics");
    expect(l.title).toBe("Newton's first law");
    expect(l.slides.map((s) => s.kind)).toEqual(["intro", "part", "part", "practice", "summary"]);
    const intro = l.slides[0];
    expect(intro.kind === "intro" && intro.objectives).toEqual(["Say what inertia is", "Spot it in everyday life"]);
    const p = l.slides[1];
    expect(p.kind === "part" && p.points).toEqual(["At rest stays at rest", "Moving keeps moving"]);
    const s = l.slides[4];
    expect(s.kind === "summary" && s.task).toBe("Find two examples of inertia at home.");
  });
  it("still shows something when the format is not followed", () => {
    const l = parseLesson("Here is some free text\nabout a topic", "Maths");
    expect(l.slides).toHaveLength(1);
    expect(l.slides[0].kind).toBe("part");
  });
});
