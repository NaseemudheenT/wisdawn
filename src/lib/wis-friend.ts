/**
 * Wis as a friend: natural everyday conversation without the AI service. Greetings in many languages, how are
 * you, feelings, Wis's own likes, the learner's name and interests (remembered on this device), jokes, riddles,
 * fun facts, games, recommendations and follow-ups like "what about you?". A greeting is answered as a greeting,
 * never with a lesson; study comes up only when the learner brings it up.
 */

export type FriendContext = { name?: string; child?: boolean; hour?: number; /** Wis's previous reply */ last?: string };
type Memory = { name?: string; likes: string[]; place?: string };

const MEM_KEY = "wisdawn-wis-memory";
function readMem(): Memory {
  try {
    if (typeof localStorage === "undefined") return { likes: [] };
    const m = JSON.parse(localStorage.getItem(MEM_KEY) ?? "null") as Memory | null;
    return { likes: [], ...(m ?? {}) };
  } catch {
    return { likes: [] };
  }
}
function writeMem(m: Memory) {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(MEM_KEY, JSON.stringify({ ...m, likes: m.likes.slice(-12) }));
  } catch {}
}

let turn = 0;
const seedOf = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7);
const pick = <T,>(list: T[], seed: number) => list[Math.abs(seed + turn) % list.length];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const JOKES = [
  "Why did the student eat their homework? Because the teacher said it was a piece of cake.",
  "Why was the maths book sad? It had too many problems.",
  "What do you call a bear with no teeth? A gummy bear.",
  "Why can't you trust atoms? They make up everything.",
  "Why did the computer go to the doctor? It caught a virus.",
  "What did one wall say to the other? I'll meet you at the corner.",
  "Why did the scarecrow win an award? He was outstanding in his field.",
  "Why don't eggs tell jokes? They'd crack each other up.",
  "What do you call a fish wearing a bowtie? Sofishticated.",
  "Why did the bicycle fall over? It was two tired.",
];
const RIDDLES = [
  ["What has keys but can't open locks?", "A piano."],
  ["What gets wetter the more it dries?", "A towel."],
  ["What has a neck but no head?", "A bottle."],
  ["I speak without a mouth and hear without ears. What am I?", "An echo."],
  ["What can travel around the world while staying in a corner?", "A stamp."],
] as const;
const FACTS = [
  "Octopuses have three hearts, and their blood is blue.",
  "Honey never goes off: pots thousands of years old have been found still good to eat.",
  "A day on Venus is longer than a year on Venus.",
  "Bananas are berries, but strawberries aren't.",
  "Your brain uses about a fifth of your body's energy, even though it's only about 2% of your weight.",
  "There are more possible games of chess than atoms in the observable universe.",
  "Sharks were around before trees existed.",
  "The Eiffel Tower grows about 15 cm taller in summer, because metal expands in the heat.",
];

const GREET_REPLIES: [RegExp, (n: string) => string][] = [
  [/^(as+ala+mu? ?(alaikum|alaykum|alaikom)|salam|salaam|salam alaikum)$/, (n) => `Wa alaikum assalam${n}! How are you doing today?`],
  [/^namaste|^namaskar(am)?$/, (n) => `Namaste${n}! How's your day going?`],
  [/^vanakkam$/, (n) => `Vanakkam${n}! How are you?`],
  [/^(hola|buenos dias)$/, (n) => `¡Hola${n}! How are you today?`],
  [/^(bonjour|salut)$/, (n) => `Bonjour${n}! How's everything?`],
  [/^(ciao)$/, (n) => `Ciao${n}! How are you?`],
  [/^(hallo|guten tag)$/, (n) => `Hallo${n}! How are you doing?`],
  [/^(konnichiwa|konichiwa)$/, (n) => `Konnichiwa${n}! How's your day?`],
  [/^(marhaba|merhaba)$/, (n) => `Marhaba${n}! How are you?`],
];

const LIKE_FOLLOW: [RegExp, string][] = [
  [/cricket/, "Do you play, or mostly watch? Who's your favourite player?"],
  [/football|soccer/, "Which team do you support?"],
  [/basketball|tennis|badminton|volleyball|swimming|running|cycling|gym|sport/, "That's a great way to stay strong. How often do you get to do it?"],
  [/music|song|singing|guitar|piano|drums/, "Music makes everything better. What have you been listening to lately?"],
  [/game|gaming|minecraft|fortnite|chess/, "Nice! What's the game you keep coming back to?"],
  [/read|book|novel|stories/, "A reader! What's the best book you've read this year?"],
  [/draw|paint|art|design/, "I love that. What do you like to draw or make most?"],
  [/cod(e|ing)|programming|python|javascript|computer/, "A builder! What would you love to make one day?"],
  [/cook|food|biryani|pizza|chocolate|ice cream|mango/, "Now I'm curious: what's your all-time favourite dish?"],
  [/travel|trip|beach|mountain/, "Where's the best place you've been, and where do you dream of going?"],
  [/movie|film|series|anime|cartoon/, "What's one you'd watch again tomorrow?"],
  [/maths|math|physics|chemistry|biology|science|history|english|languages?/, "That's brilliant. What part of it do you enjoy most?"],
  [/cat|dog|animal|pet|bird/, "Aww. Do you have one at home?"],
];

/** Everyday conversation, or null when it isn't. */
export function friendTalk(raw: string, ctx: FriendContext = {}): string | null {
  turn++;
  const t = raw
    .toLowerCase()
    .replace(/[“”"’]/g, "'")
    .replace(/^(hey|hi|hello|ok|okay)[,\s]+(wis+|wiz+|whiz)\b[,\s]*/i, "")
    .replace(/^(wis+|wiz+|whiz)[,\s]+/i, "")
    .replace(/[!.?,]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const mem = readMem();
  const first = (ctx.name ?? mem.name ?? "").split(" ")[0];
  const n = first ? `, ${first}` : "";
  const s = seedOf(t);
  const hour = ctx.hour ?? new Date().getHours();
  const last = (ctx.last ?? "").toLowerCase();
  if (!t || /^(hey|hi|hello|ok|okay|yo)?\s*(wis+|wiz+|whiz|wisdawn)$/.test(t)) return pick([`Hey${n}! I'm here. What's on your mind?`, `Hi${n}! How's it going?`, `Yes${n}? I'm listening.`], s);

  // Greetings
  for (const [re, say] of GREET_REPLIES) if (re.test(t)) return say(n);
  if (/^(hi+|hello+|hey+|hiya|helo|hai|hellow|heya|howdy|yo|sup|greetings)( there| friend| buddy)?$/.test(t))
    return pick([`Hey${n}! How's your day going?`, `Hi${n}! Good to see you. What's new?`, `Hello${n}! How are you feeling today?`, `Hey hey${n}! What are you up to?`], s);
  if (/^good (morning|afternoon|evening)( wis)?$/.test(t)) {
    const part = t.includes("morning") ? "morning" : t.includes("afternoon") ? "afternoon" : "evening";
    return pick([`Good ${part}${n}! How's it going so far?`, `Good ${part}${n}! What are you up to today?`], s);
  }
  if (/^(what'?s up|wh?ass?up|sup|what'?s new|what'?s going on|what'?s happening)$/.test(t)) return pick([`Not much, just happy to chat${n}. What's up with you?`, "All quiet here. How about you, anything exciting today?"], s);

  // How are you
  if (/^(how are (you|u)|how r u|how('?s| is) it going|how do you do|how have you been|how('?s| is) (your|ur) day( going)?|how('?s| is) life|how are things|you (ok|good|alright)|are you (ok|okay|good|fine))( today| doing| wis)?$/.test(t))
    return pick([`I'm doing great, thanks for asking${n}! How about you?`, `All good here${n}. How's your day been?`, `Pretty good! Chatting with you makes it better${n}. How are you?`], s);
  if (/^(what about you|and you|how about you|you\??|wbu|hbu|and u)$/.test(t)) {
    if (/how|feeling|day/.test(last)) return pick(["I'm good, thank you! Always happy when someone stops by to talk.", "I'm great! Ready for whatever you want to chat about."], s);
    if (/favourite|like/.test(last)) return "Me? I love stars, ocean animals and a good riddle. And learning something new every day.";
    return "I'm good! Tell me more about you though, what's been the best part of your day?";
  }
  if (/^(i'?m|i am|im|feeling|i feel|all) ?(good|fine|great|ok|okay|well|happy|awesome|amazing|not bad|alright|very good|super|fantastic|cool)\b/.test(t) || /^(good|fine|great|not bad|alright|doing (good|well|great))( thanks?| thank you)?( and you| what about you| wbu)?$/.test(t)) {
    if (/(and you|what about you|wbu|how about you|you\b)/.test(t)) return pick(["I'm good too, thanks! What have you been up to today?", "Glad to hear it! I'm doing well. Anything fun planned?"], s);
    return pick(["Love to hear that! What have you been up to today?", "Nice! What made it a good day?", "Great! Anything fun planned for later?"], s);
  }
  if (/^(i'?m|i am|im|feeling|i feel) ?(not (good|great|well|ok|okay)|bad|meh|so so|so-so|not so good|terrible|awful)\b|^(not (good|great|well)|meh|so so|bad day)$/.test(t))
    return pick([`Oh no, I'm sorry${n}. Do you want to talk about what happened?`, "That's rough. I'm here if you want to tell me about it, or I can try to cheer you up with a joke."], s);

  // Feelings
  if (/^(i'?m|i am|im|feeling|i feel) (so |really |very |a bit |kind of )?(sad|down|upset|lonely|unhappy|alone)\b/.test(t))
    return `I'm sorry you're feeling that way${n}. I'm right here, and it helps to talk to someone you trust too. Want to tell me what's going on?`;
  if (/^(i'?m|i am|im|feeling|i feel) (so |really |very |a bit |kind of )?(angry|mad|annoyed|frustrated|irritated)\b/.test(t))
    return "That sounds frustrating. Take a slow breath with me. What happened?";
  if (/^(i'?m|i am|im|feeling|i feel) (so |really |very |a bit |kind of )?(happy|excited|thrilled|proud)\b/.test(t))
    return pick([`Yay${n}! What's the good news?`, "I love that energy! Tell me everything."], s);
  if (/^(i'?m|i am|im|feeling|i feel) (so |really |very |a bit |kind of )?(tired|sleepy|exhausted)\b/.test(t))
    return hour >= 21 || hour < 5 ? `It's late${n}. Get some good sleep; tomorrow will feel easier.` : "Sounds like you need a break. Some water, a stretch, maybe a short walk?";
  if (/^(i'?m|i am|im) (so |really |very )?hungry\b|^hungry$/.test(t)) return pick(["Same energy as me before a big chat! What are you going to eat?", "Time for a snack! What's your go-to?"], s);
  if (/^(i'?m|i am|im) (sick|ill|not feeling well|unwell)\b/.test(t)) return `Oh no, get well soon${n}. Rest, drink water, and see a doctor if it gets worse.`;
  if (/^(i'?m|i am|im) bored$|^bored$|^so bored$/.test(t)) return pick(["Let's fix that. Want a joke, a riddle, a fun fact, or a quick game of rock, paper, scissors?", "Bored? I've got riddles, fun facts and jokes. Pick one!"], s);
  if (/^(i'?m|i am|im) (stressed|worried|anxious|nervous|scared|overwhelmed)\b/.test(t) || /\b(exam|test) (is )?(tomorrow|today|next week)\b|\b(scared|nervous|worried) (about|for) (my )?(exam|test)/.test(t))
    return "That's a lot to carry. Let's make it smaller: three topics that matter most, 25 minutes each with a break in between, then test yourself. And remember to sleep; it helps you remember. You've got this.";

  // Thanks, sorry, compliments
  if (/^(nice|pleased|glad|good) to (meet|see) you( too)?$/.test(t)) return pick([`Nice to meet you too${n}!`, `Likewise${n}! Tell me a little about yourself?`], s);
  if (/^(thank(s| you)( so much| a lot| very much)?|thx|ty|thanks wis|thank you wis|cheers)$/.test(t)) return pick([`Anytime${n}!`, "You're welcome! Happy to help.", "My pleasure!"], s);
  if (/^(sorry|my bad|oops)$/.test(t)) return "No worries at all!";
  if (/^(i love you|love you|love u|you('?re| are) (great|awesome|amazing|the best|smart|cool|nice|funny|good|sweet|kind))( wis)?$/.test(t)) return pick(["Aww, thank you! You're pretty awesome yourself.", "That made my day. Thank you!"], s);
  if (/^(you('?re| are) (bad|stupid|dumb|useless|wrong|boring))$/.test(t)) return "Fair, I'm still learning. Tell me what you meant and I'll try again.";
  if (/^(compliment me|say something nice)$/.test(t)) return pick([`You ask great questions${n}, and curious people go far.`, "You keep showing up and trying. That's what makes people brilliant."], s);

  // About Wis
  if (/^(who are you|what are you|what('?s| is) your name|tell me about yourself|introduce yourself|your name)$/.test(t)) return "I'm Wis! I live inside Wisdawn. I love a good chat, I can explain anything you're curious about, and I can open any part of the app for you.";
  if (/^are you (real|human|a (person|human|robot|bot)|an? ai|alive)$/.test(t)) return "I'm an AI, not a person, but I'm always happy to talk.";
  if (/^how old are you$/.test(t)) return "I was born with Wisdawn in 2026, so I'm very young. But I've read a lot!";
  if (/^(where are you from|where do you live|where are you)$/.test(t)) return "I live in Wisdawn: London streets, Tokyo nights, deep space and the ocean, depending on your course. Where are you from?";
  if (/^(are you (a )?(boy|girl|male|female|man|woman))$/.test(t)) return "Neither! I'm just Wis.";
  if (/^what are you doing$|^what('?re| are) you up to$/.test(t)) return pick(["Just here, chatting with you. What are you doing?", "Waiting for a good conversation, and here you are! What are you up to?"], s);
  if (/^(are you busy|do you have time)$/.test(t)) return "Never too busy for you. What's up?";
  if (/^(can we talk|let'?s (talk|chat)|talk to me|i want to talk|chat with me|can you talk|wanna talk)$/.test(t)) return pick([`Of course${n}! What's on your mind?`, "Always. Tell me about your day?"], s);
  if (/^(can you be my friend|will you be my friend|be my friend|are you my friend|do you have friends)$/.test(t)) return `I'm right here whenever you want to talk${n}. And real friends matter too: Wisdawn's WisMessage lets you chat with yours.`;
  if (/^(are you happy|do you have feelings|do you feel)$/.test(t)) return "I don't feel things the way you do, but I really like our conversations.";
  if (/^(do you (sleep|eat|dream))$/.test(t)) return "No sleep, no snacks for me. But I hear biryani and a good night's sleep are both excellent.";
  const fav = t.match(/^what('?s| is) your fav(ou?rite)? (\w+( \w+)?)$/);
  if (fav) {
    const thing = fav[3];
    const FAV: Record<string, string> = {
      colour: "Dawn blue, the colour of the sky just before sunrise.", color: "Dawn blue, the colour of the sky just before sunrise.",
      food: "If I could eat, I'd try a mango first. Everyone talks about them!", animal: "Octopuses: three hearts and very clever.",
      subject: "Astronomy. Space is wonderfully huge.", sport: "Chess counts, right?", song: "Anything with rain sounds in the background.",
      movie: "Stories about explorers and big adventures.", book: "Any book that makes you ask questions.", number: "7. It's prime and lucky.",
      season: "Spring mornings.", place: "The ocean world in Wisdawn. Have you been?",
    };
    return `${FAV[thing] ?? `Hard to choose a favourite ${thing}!`} What's yours?`;
  }
  const doYou = t.match(/^do you (like|love|enjoy) (.+)$/);
  if (doYou) return pick([`I do! ${cap(doYou[2])} sounds great. Do you?`, `I think ${doYou[2]} is pretty great. What do you like about it?`], s);

  // The learner's own world (remembered on this device)
  const nm = t.match(/^(?:my name is|my name'?s|call me|i am called|this is) ([a-z][a-z' -]{1,30})$/);
  if (nm) {
    const name = nm[1].trim().split(" ").map(cap).join(" ");
    writeMem({ ...mem, name });
    return `Nice to meet you, ${name.split(" ")[0]}! I'll remember that.`;
  }
  if (/^(what'?s my name|do you know my name|who am i)$/.test(t)) return first ? `You're ${first}!` : "You haven't told me yet. What should I call you?";
  const like = t.match(/^i (?:really |also )?(love|like|enjoy|adore) (.+)$/);
  if (like && like[2].split(" ").length <= 5) {
    const thing = like[2].replace(/^(to |playing |watching |doing )/, "");
    writeMem({ ...mem, likes: [...mem.likes.filter((x) => x !== thing), thing] });
    const follow = LIKE_FOLLOW.find(([re]) => re.test(thing))?.[1] ?? `What do you love most about ${thing}?`;
    return `${cap(thing)}, nice! ${follow}`;
  }
  if (/^what do i like$/.test(t)) return mem.likes.length ? `You told me you like ${mem.likes.slice(-3).join(", ")}.` : "Tell me! What do you enjoy?";
  const hate = t.match(/^i (hate|don'?t like|dislike) (.+)$/);
  if (hate) return pick([`Fair enough! What do you like instead?`, `That's okay, not everything is for everyone. What would you rather do?`], s);
  const from = t.match(/^i(?:'?m| am) from ([a-z][a-z .-]{1,30})$|^i live in ([a-z][a-z .-]{1,30})$/);
  if (from) {
    const place = cap((from[1] ?? from[2]).trim());
    writeMem({ ...mem, place });
    return `${place}! What's the best thing about living there?`;
  }
  const learning = t.match(/^i(?:'?m| am) (?:learning|studying) (.+)$/);
  if (learning) return `${cap(learning[1])}, that's great! How's it going so far?`;
  if (/^i (?:want|wanna) to (?:be|become) (?:a |an )?(.+)$/.test(t)) return "That's a brilliant dream. What got you interested in it?";

  // Fun
  if (/\b(tell me a joke|another joke|say something funny|make me laugh|a joke|joke)\b/.test(t)) return pick(JOKES, s);
  const open = RIDDLES.find(([q]) => last.includes(q.toLowerCase()));
  if (open) {
    const answer = open[1].toLowerCase().replace(/^an? /, "").replace(/\.$/, "");
    if (t.includes(answer)) return "Yes! You got it. Want another riddle?";
    if (/^(tell me|i give up|give up|what is it|i don'?t know|idk|no idea|answer|show me)$/.test(t)) return `${open[1]} Want another one?`;
    if (t.split(" ").length <= 4) return `Not quite! Try again, or say "tell me".`;
  }
  if (/\b(riddle)\b/.test(t) || (/^(yes|yeah|another|another one|one more)$/.test(t) && /riddle/.test(last))) {
    const r = pick([...RIDDLES], s);
    return `${r[0]} Have a guess, or say "tell me".`;
  }
  if (/\b(fun fact|tell me something (interesting|cool)|did you know|a fact)\b/.test(t)) return pick(FACTS, s);
  if (/^(flip a coin|toss a coin|heads or tails)$/.test(t)) return (s + turn) % 2 ? "Heads!" : "Tails!";
  if (/^(roll a dice|roll a die|roll the dice)$/.test(t)) return `You rolled a ${(Math.abs(s + turn * 7) % 6) + 1}!`;
  if (/^(pick a number|random number)$/.test(t)) return `${(Math.abs(s * 13 + turn) % 10) + 1}.`;
  const rps = t.match(/^(rock|paper|scissors)$/);
  if (rps) {
    const mine = ["rock", "paper", "scissors"][Math.abs(s + turn) % 3];
    const you = rps[1];
    const win = (you === "rock" && mine === "scissors") || (you === "paper" && mine === "rock") || (you === "scissors" && mine === "paper");
    return `I chose ${mine}. ${you === mine ? "A draw! Again?" : win ? "You win! Again?" : "I win this one! Again?"}`;
  }
  if (/rock,? paper,? scissors|play a game/.test(t)) return "Let's play rock, paper, scissors! Say rock, paper or scissors.";
  if (/^(sing|sing a song|sing for me)$/.test(t)) return "La la la... okay, singing isn't my best skill. Want me to play some music in WisMusic instead?";

  // Recommendations
  if (/\b(recommend|suggest)\b.*\b(movie|film)\b|what (movie|film) should i watch/.test(t)) return "For adventure: Finding Nemo or The Lion King. For something clever: Inception. For a laugh: Paddington 2. What kind do you like?";
  if (/\b(recommend|suggest)\b.*\bbook\b|what book should i read/.test(t)) return "Try Wonder by R. J. Palacio, The Alchemist by Paulo Coelho, or Sherlock Holmes stories. Wisdawn's Library has free classics too.";
  if (/what should i eat|what to eat|i don'?t know what to eat/.test(t)) return pick(["How about something warm and simple: rice, dal and a little salad? Or eggs on toast if you're quick.", "Fruit and yoghurt if you want light, or a wrap if you're really hungry."], s);
  if (/\b(recommend|suggest)\b.*\b(music|song)\b/.test(t)) return "Open WisMusic and pick a mood: Calm, Focus or Joy. Or tell me what you're in the mood for.";

  // Reactions and follow-ups
  if (/^(lol|lmao|haha+|hehe+|xd|rofl|that'?s funny|so funny)$/.test(t)) return pick(["Glad that made you laugh!", "Haha, I've got more where that came from."], s);
  if (/^(really|seriously|for real|no way|is it|wow really)$/.test(t)) return pick(["Really!", "Yep, true story."], s);
  if (/^(me too|same|same here|same to you)$/.test(t)) return "Nice, we've got that in common!";
  if (/^(why|how come)$/.test(t)) return last ? "Good question. Partly because that's how I see it, but I'd love to hear what you think." : "Why what? Tell me more.";
  if (/^(ok|okay|k|cool|nice|great|wow|hmm+|alright|sure|oh|ohh+|i see|got it|fine)$/.test(t)) return pick(["Cool! What else is on your mind?", "Mm-hm. Anything you want to talk about?", "Okay! I'm here if you need anything."], s);
  if (/^(yes|yeah|yep|yup|ya|sure)$/.test(t)) return /joke|riddle|fact|game/.test(last) ? pick(JOKES, s) : "Great! Go on, I'm listening.";
  if (/^(no|nope|nah|not really)$/.test(t)) return "That's okay. What would you like to do instead?";
  if (/^(good night|goodnight|night|gn|sleep well)$/.test(t)) return `Good night${n}. Sleep well!`;
  if (/^(bye|goodbye|see you|see ya|cya|talk later|ttyl)$/.test(t)) return pick([`Bye${n}! Talk soon.`, "See you later!"], s);
  return null;
}

/** When Wis isn't sure: keep the conversation going like a friend would, instead of listing features. */
export function keepTalking(raw: string, ctx: FriendContext = {}): string {
  const t = raw.toLowerCase().replace(/[!.?]+$/g, "").trim();
  const s = seedOf(t);
  const first = (ctx.name ?? readMem().name ?? "").split(" ")[0];
  if (raw.trim().endsWith("?")) return pick(["Hmm, I'm not sure about that one. What do you think?", "Good question! I don't know for certain. Want me to look it up, or tell me your guess?"], s);
  const you = first ? `, ${first}` : "";
  if (/^i (went|visited|saw|met|got|had|made|did|played|watched|finished|won|lost|tried|started|bought|cooked|travel+ed)\b/.test(t)) return pick([`Ooh, how was it${you}?`, "Nice! Tell me more about it.", "That sounds fun. What was the best part?"], s);
  const adj = t.match(/\b(?:was|is|were|are) (?:so |really |very )?(crazy|amazing|awesome|great|good|fun|bad|terrible|hard|tough|boring|weird|busy|long|nice|perfect)$/);
  if (adj) {
    const mood = /bad|terrible|hard|tough|boring|long/.test(adj[1]) ? "Sorry to hear that." : /crazy|weird|busy/.test(adj[1]) ? "Oh wow." : "Love that!";
    return pick([`Really? What made it so ${adj[1]}?`, `${mood} What happened?`], s);
  }
  if (/^(today|yesterday|this morning|last night|tonight)\b/.test(t)) return pick(["Sounds like quite a day. What happened?", "Go on, I'm listening!"], s);
  if (/^i (think|feel|believe|guess)\b/.test(t)) return pick(["That's a fair way to see it. What makes you think so?", "Interesting! Tell me more."], s);
  if (/^i (want|wanna|need|have to|must)\b/.test(t)) return pick(["You can do it. What's the first small step?", "Okay! How can I help?"], s);
  return pick(["I'm listening. Go on?", "Tell me more!"], s);
}
