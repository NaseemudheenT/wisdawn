/**
 * How Wis talks when the Wisdawn AI service isn't connected: everyday conversation (greetings, feelings, thanks,
 * jokes, encouragement, exam nerves), safe arithmetic, and a clear line between a real knowledge question (which
 * gets a short, sourced encyclopedia answer) and ordinary talk (which never does). With the AI service on, Wis
 * answers everything itself and this file is only a fallback.
 */

export type ChatContext = { name?: string; child?: boolean; hour?: number };

const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed) % list.length];
const seedOf = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7);

const JOKES = [
  "Why did the student eat their homework? Because the teacher said it was a piece of cake.",
  "Why was the maths book sad? It had too many problems.",
  "What do you call a bear with no teeth? A gummy bear.",
  "Why can't you trust atoms? They make up everything.",
  "Why did the computer go to the doctor? It had a virus.",
  "What did one wall say to the other? I'll meet you at the corner.",
  "Why did the scarecrow win an award? He was outstanding in his field.",
];

const clean = (q: string) =>
  q
    .toLowerCase()
    .replace(/^(hey|hi|hello|ok|okay)[,\s]+wis[,\s]*/i, "")
    .replace(/^wis[,\s]+/i, "")
    .replace(/[!.?]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** A friendly answer to everyday talk, or null when it isn't small talk. */
export function smallTalk(raw: string, ctx: ChatContext = {}): string | null {
  const t = clean(raw);
  const n = ctx.name ? ctx.name.split(" ")[0] : "";
  const you = n ? `, ${n}` : "";
  const s = seedOf(t) + (ctx.hour ?? 0);
  if (!t) return null;

  // Safety first: someone who may be in danger gets care and a way to reach people right now.
  if (/\b(kill myself|suicide|end my life|want to die|hurt myself|self[- ]harm)\b/.test(t))
    return "I'm really sorry you're feeling this way, and I'm glad you said it. Please talk to someone you trust right now: a parent, a friend, a teacher. If you might be in danger, call your local emergency number or a crisis helpline. You don't have to go through this alone.";

  if (/^(how are you|how r u|how are u|how('?s| is) it going|how do you do|how have you been|you ok|are you ok(ay)?)( today| doing)?$/.test(t))
    return pick([`I'm doing great, thanks for asking${you}! How are you feeling today?`, `All good here${you}. How's your day going?`, `Feeling bright and ready to learn. How about you${you}?`], s);
  if (/^(i'?m|i am|feeling|i feel) (good|fine|great|ok|okay|well|happy|awesome|amazing|not bad|alright)\b/.test(t))
    return pick(["Love to hear it! What shall we do: a lesson, some revision, or a question on your mind?", "Brilliant. Want to keep the streak going with a quick lesson?"], s);
  if (/^(i'?m|i am|feeling|i feel) (so |really |very |a bit |kind of )?(sad|down|upset|lonely|unhappy)\b/.test(t))
    return `I'm sorry you're feeling that way${you}. It can help a lot to talk to someone you trust. If you'd like, we can do something calm together: some quiet music, a short story, or a five-minute lesson.`;
  if (/^(i'?m|i am|feeling|i feel) (so |really |very |a bit |kind of )?(tired|sleepy|exhausted)\b/.test(t))
    return "Rest matters as much as study. Try a short break, some water and a stretch. If it's late, sleep will help you remember today's work better than another hour of study.";
  if (/^(i'?m|i am|feeling|i feel) (so |really |very |a bit |kind of )?(stressed|worried|anxious|nervous|scared|overwhelmed)\b/.test(t) || /\b(exam|test) (is )?(tomorrow|today|next week)\b|\b(scared|nervous|worried) (about|for) (my )?(exam|test)/.test(t))
    return "Let's make it smaller. Pick the three topics that matter most, study each for 25 minutes with a short break, then test yourself. In Campus you can tick topics off in your syllabus and set reminders in the planner. Want me to open it?";
  if (/^(i'?m|i am) bored$|^bored$/.test(t)) return pick(["Let's fix that! Try a Reel, a quick game of chess, or explore the Solar System in 3D.", "How about a five-minute challenge in your course? Or ask me something you've always wondered about."], s);

  if (/^(who are you|what are you|what('?s| is) your name|tell me about yourself|introduce yourself)$/.test(t))
    return "I'm Wis, your guide inside Wisdawn. I can open anything in the app, explain a topic step by step, quiz you, tell you the weather, set focus timers and reminders, or just chat.";
  if (/^are you (real|human|a (person|human|robot|bot)|an? ai|alive)$/.test(t)) return "I'm an AI, not a person. But I'm here whenever you want to learn, plan or talk something through.";
  if (/^(i love you|love you|you('?re| are) (great|awesome|amazing|the best|smart|cool|nice|funny|good))$/.test(t)) return pick(["That's kind of you! Now let's make you awesome at something new.", "Thank you! You're doing great yourself."], s);
  if (/^(you('?re| are) (bad|stupid|dumb|useless|wrong))$/.test(t)) return "Sorry I got that wrong. Tell me again in other words and I'll do better.";
  if (/^(good night|goodnight|night night|gn)$/.test(t)) return `Good night${you}. Sleep well; your brain saves today's learning while you sleep.`;
  if (/^(good morning|morning)$/.test(t)) return `Good morning${you}! Ready for today's lesson?`;
  if (/\b(tell me a joke|say something funny|make me laugh|a joke)\b/.test(t)) return pick(JOKES, s);
  if (/^(motivate me|i can'?t do (it|this)|i give up|i'?m (so )?bad at (this|it|maths|math|english)|i('?m| am) (not smart|stupid|dumb))$/.test(t))
    return pick([
      "You're not bad at it; you're new at it. Every expert was a beginner who kept going. One small step now: a five-minute lesson.",
      "Hard means you're learning. Do one question, then another. Progress counts, not perfection.",
    ], s);
  if (/^(what should i (do|learn|study)( today| now)?|what('?s| is) next)$/.test(t)) return "Your next lesson is on Home, ready to go. If you have exams coming, open Campus to see your syllabus and plan.";
  if (/^(ok|okay|cool|nice|great|wow|hmm+|yes|yeah|yep|no|nope|fine|alright|sure)$/.test(t)) return pick(["Okay! Anything you'd like to learn or do?", "Got it. I'm here when you need me."], s);
  if (/^(sorry|my bad)$/.test(t)) return "No problem at all.";
  return null;
}

/** A sum like "what is 12 * (3 + 4)" or "calculate 15% of 240", worked out safely (no code is run). */
export function arithmetic(raw: string): string | null {
  let t = clean(raw).replace(/^(what('?s| is)|calculate|compute|solve|work out|how much is)\s+/, "");
  const pct = t.match(/^(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/);
  if (pct) return `${pct[1]}% of ${pct[2]} is ${round((Number(pct[1]) / 100) * Number(pct[2]))}.`;
  t = t.replace(/\bx\b|×/g, "*").replace(/÷/g, "/").replace(/\bplus\b/g, "+").replace(/\bminus\b/g, "-").replace(/\btimes\b|\bmultiplied by\b/g, "*").replace(/\bdivided by\b/g, "/").replace(/\s+/g, "");
  if (!/^[\d.+\-*/()^]+$/.test(t) || !/\d[+\-*/^]\(?-?\d/.test(t)) return null;
  const v = evaluate(t);
  return v === null ? null : `${raw.replace(/^(hey|hi|ok)?[,\s]*wis[,\s]*/i, "").replace(/^(what('?s| is)|calculate|compute|solve|work out|how much is)\s+/i, "").replace(/[?=\s]+$/, "")} = ${round(v)}`;
}
const round = (v: number) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6));

/** A tiny recursive-descent calculator: + - * / ^ and brackets. */
function evaluate(src: string): number | null {
  let i = 0;
  const peek = () => src[i];
  const num = (): number | null => {
    if (peek() === "(") {
      i++;
      const v = expr();
      if (peek() !== ")") return null;
      i++;
      return v;
    }
    if (peek() === "-") {
      i++;
      const v = num();
      return v === null ? null : -v;
    }
    const m = /^\d+(\.\d+)?/.exec(src.slice(i));
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  };
  const pow = (): number | null => {
    const b = num();
    if (b === null) return null;
    if (peek() === "^") {
      i++;
      const e = pow();
      return e === null ? null : b ** e;
    }
    return b;
  };
  const term = (): number | null => {
    let v = pow();
    while (v !== null && (peek() === "*" || peek() === "/")) {
      const op = src[i++];
      const r = pow();
      if (r === null) return null;
      v = op === "*" ? v * r : v / r;
    }
    return v;
  };
  function expr(): number | null {
    let v = term();
    while (v !== null && (peek() === "+" || peek() === "-")) {
      const op = src[i++];
      const r = term();
      if (r === null) return null;
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  const v = expr();
  return v !== null && i === src.length && Number.isFinite(v) ? v : null;
}

/** Is this a real question about the world (worth an encyclopedia answer), rather than talk or a command? */
export function isKnowledgeQuestion(raw: string): boolean {
  const t = clean(raw);
  if (t.split(" ").length < 2 && !/^(define|explain)/.test(t)) return false;
  if (/\b(you|your|yourself)\b/.test(t) && !/\b(do you know|can you (tell|explain))\b/.test(t)) return false;
  return /^(what|who|where|when|which|why|how|define|explain|describe|tell me about|meaning of|what'?s the meaning|do you know|can you (tell|explain)|is|are|was|were|did|does)\b/.test(t) || raw.trim().endsWith("?");
}

/** A friendly reply when Wis didn't understand, with what it can do. */
export function didntCatch(raw: string, ctx: ChatContext = {}): string {
  const s = seedOf(clean(raw));
  return pick(
    [
      `I'm not sure I understood${ctx.name ? `, ${ctx.name.split(" ")[0]}` : ""}. You can ask me a question ("What is photosynthesis?"), tell me to open something ("Open Campus"), or ask for help with a topic.`,
      "Say that another way? I can explain topics, open any part of Wisdawn, set timers and reminders, or tell you the weather.",
    ],
    s,
  );
}
