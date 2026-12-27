/**
 * Reads a photo of a timetable or test schedule with the Wisdawn AI service and returns it as plain lines
 * ("Monday 9:00 Physics", "15/01 Maths unit test") for the planner's import. 503 when the AI service isn't set up;
 * the app then reads the photo on the device instead. The photo is not stored.
 */
import { askAI } from "@/lib/server/ai";
import { guardAI } from "@/lib/server/rate-limit";

export async function POST(req: Request) {
  const blocked = guardAI(req, "timetable", { perMinute: 6, perDay: 40, maxBytes: 7_500_000 });
  if (blocked) return blocked;
  let body: { image?: string; type?: string };
  try {
    body = (await req.json()) as { image?: string; type?: string };
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const type = /^image\/(png|jpeg|webp|gif)$/.test(body.type ?? "") ? body.type! : "image/jpeg";
  const data = (body.image ?? "").replace(/^data:[^,]+,/, "");
  if (!data || data.length > 7_000_000) return Response.json({ error: "Send a photo under 5 MB." }, { status: 400 });
  const out = await askAI({
    system:
      "You read photos of school and university timetables and exam schedules. Write every class as one line: '<Weekday> <HH:MM> <Subject>' (for example 'Monday 09:00 Physics'). Write every dated test or exam as '<DD/MM/YYYY> <HH:MM if shown> <Subject> <exam or test>'. Use 24-hour times. One item per line, nothing else. If the photo is not a timetable, reply with NONE.",
    content: [
      { type: "image", source: { type: "base64", media_type: type, data } },
      { type: "text", text: "Read this timetable." },
    ],
    maxTokens: 1500,
    feature: "timetable",
    signal: req.signal,
  });
  if (out === null) return Response.json({ error: "AI service not set up" }, { status: 503 });
  return Response.json({ text: out.trim() === "NONE" ? "" : out });
}
