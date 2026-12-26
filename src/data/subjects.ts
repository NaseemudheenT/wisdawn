/**
 * Wisdawn's school of real life: subjects people use every day, taught by doing. Every lesson goes
 * Learn (a short idea with real examples) → Try it (a lab where you change the numbers yourself) →
 * Check (a few questions with reasons) → Real world (where you meet it, and live sources to keep up).
 * Every unit ends with a project you make, marked with a rubric, instead of homework.
 *
 * Figures are rounded, widely published values (sources are named in the lesson where it matters).
 */
import { moreSubjects } from "./subjects-more";
import { MORE_CHECKS } from "./subject-checks";
import { LESSON_LABS, LESSON_TASKS } from "./subject-practice";

export type LabId = "compound" | "budget" | "breakeven" | "planets" | "lightspeed" | "dive" | "heart" | "carbon" | "binary" | "coins" | "powers" | MoreLabId;
export type MoreLabId = "percent" | "ratio" | "motion" | "forces" | "ohm" | "ph" | "market" | "timezone" | "thirds" | "inflation";

export type SubjectQuestion = { q: string; options: string[]; answer: number; why: string };

export type SubjectLesson = {
  id: string;
  title: string;
  minutes: number;
  /** The idea, in short paragraphs. */
  learn: string[];
  /** Worked examples from real life. */
  examples: string[];
  lab?: LabId;
  check: SubjectQuestion[];
  /** Where this shows up in life and work. */
  realWorld: string;
  /** A real task to carry out, so the lesson ends in something the learner has made (the "Do it" step). */
  task?: SubjectTask;
};

/** A real task: what to do, step by step, and what the learner ends up with. */
export type SubjectTask = { title: string; steps: string[]; make: string };

export type SubjectProject = { title: string; brief: string; makes: string; rubric: string[] };

export type SubjectUnit = { id: string; title: string; why: string; lessons: SubjectLesson[]; project: SubjectProject };

export type Subject = {
  id: string;
  name: string;
  icon: string;
  tagline: string;
  /** Two colours for its cards and header. */
  colour: [string, string];
  /** Live sources for "What's new" (see live-knowledge.ts). */
  feeds: ("apod" | "spaceflight" | "wikipedia" | "research")[];
  /** arXiv category for new research. */
  research?: string;
  units: SubjectUnit[];
  /** Units planned next (shown honestly as coming). */
  next: string[];
};

export const subjects: Subject[] = [
  {
    id: "money",
    name: "Money and finance",
    icon: "💰",
    tagline: "Earn, budget, save and grow money with confidence.",
    colour: ["#f0b44a", "#b8742a"],
    feeds: ["wikipedia", "research"],
    research: "q-fin.GN",
    units: [
      {
        id: "money-1",
        title: "Your money, your plan",
        why: "Every adult manages money. Knowing how it grows and where it goes is the start of freedom.",
        lessons: [
          {
            id: "money-budget",
            title: "Make a budget that works",
            minutes: 8,
            learn: [
              "A budget is a plan for your money before you spend it. You write down what comes in (income) and decide where it goes.",
              "A simple guide many people use is 50/30/20: about half for needs (rent, food, travel to work), about a third for wants (eating out, games, clothes you don't need), and at least a fifth for saving and paying off debt.",
              "The numbers are a guide, not a rule. A student or someone in a costly city may need more for needs; the habit that matters is saving something every month, first.",
            ],
            examples: [
              "Income ₹30,000 a month: needs ₹15,000, wants ₹9,000, savings ₹6,000.",
              "Pay yourself first: move the savings on payday, then spend what is left.",
            ],
            lab: "budget",
            check: [
              { q: "In the 50/30/20 guide, what is the 20% for?", options: ["Wants", "Savings and paying off debt", "Rent"], answer: 1, why: "The 20% is for your future: savings and clearing debt." },
              { q: "Which of these is a need?", options: ["A cinema ticket", "Rent for your room", "A new phone case"], answer: 1, why: "A place to live is a need; the others are wants." },
              { q: "What does \"pay yourself first\" mean?", options: ["Spend first, save what is left", "Save on payday before spending", "Ask for a pay rise"], answer: 1, why: "Saving first makes it happen every month." },
            ],
            realWorld: "Banks, businesses and governments all run on budgets; so does every household. Budgeting apps use these same three buckets.",
          },
          {
            id: "money-compound",
            title: "How money grows: compound interest",
            minutes: 9,
            learn: [
              "Interest is the price of money. When you save, the bank pays you interest; when you borrow, you pay it.",
              "With compound interest you earn interest on your interest too, so money grows faster and faster over time: A = P × (1 + r)ⁿ, where P is what you put in, r is the yearly rate and n the number of years.",
              "A handy shortcut is the rule of 72: divide 72 by the yearly rate to see roughly how many years it takes to double. At 8% a year: 72 ÷ 8 ≈ 9 years.",
              "Time matters more than the amount: starting ten years earlier can beat saving twice as much later. The same maths works against you on credit card debt.",
            ],
            examples: ["₹10,000 at 8% for 10 years ≈ ₹21,589.", "A credit card at 36% a year doubles a debt in about 2 years (72 ÷ 36)."],
            lab: "compound",
            check: [
              { q: "With the rule of 72, how long does money take to double at 6% a year?", options: ["About 6 years", "About 12 years", "About 72 years"], answer: 1, why: "72 ÷ 6 = 12 years." },
              { q: "Compound interest means you earn interest on…", options: ["Only what you put in", "What you put in and the interest already earned", "Nothing until the end"], answer: 1, why: "Interest is added and then earns interest itself." },
              { q: "Why is high-interest debt dangerous?", options: ["It compounds against you", "It is illegal", "It never has to be paid"], answer: 0, why: "The same growth that helps savings makes debts grow fast." },
            ],
            realWorld: "Fixed deposits, mutual funds, pension plans, home loans and credit cards all work on compound interest.",
          },
          {
            id: "money-inflation",
            title: "Inflation: why prices rise",
            minutes: 7,
            learn: [
              "Inflation is the general rise in prices over time. If prices rise 5% a year, ₹100 buys about what ₹95 bought a year ago.",
              "Money kept as cash loses value when inflation is higher than the interest it earns. That is why people invest for long-term goals.",
              "Central banks (like the Reserve Bank of India or the US Federal Reserve) raise or lower interest rates to keep inflation steady.",
            ],
            examples: ["Savings at 3% with inflation at 5% lose about 2% of buying power a year.", "A meal costing ₹200 today costs about ₹326 in 10 years at 5% inflation."],
            check: [
              { q: "If inflation is 6% and your savings earn 4%, your buying power…", options: ["Grows", "Falls", "Stays exactly the same"], answer: 1, why: "Prices rise faster than your money grows." },
              { q: "Who usually changes interest rates to control inflation?", options: ["The central bank", "Shops", "Schools"], answer: 0, why: "Central banks set the main interest rate." },
            ],
            realWorld: "Salary rises, pension plans and the price of everything you buy depend on inflation.",
          },
        ],
        project: {
          title: "A real budget for three months",
          brief: "Plan three months of money for yourself or a family (real or imagined): income, needs, wants, savings and one goal.",
          makes: "A budget table and a one-page plan to reach the goal.",
          rubric: ["Every income and cost is listed", "Savings come first", "The goal has an amount and a date", "You explain one trade-off you made"],
        },
      },
    ],
    next: ["Investing: shares, funds and risk", "Banks, loans and credit scores", "Taxes and payslips", "Avoiding scams"],
  },
  {
    id: "business",
    name: "Business",
    icon: "📈",
    tagline: "Turn an idea into something people pay for.",
    colour: ["#7a5cff", "#2a1f86"],
    feeds: ["wikipedia", "research"],
    research: "econ.GN",
    units: [
      {
        id: "business-1",
        title: "From idea to first customer",
        why: "Every job is inside a business. Understanding customers, costs and profit makes you valuable anywhere.",
        lessons: [
          {
            id: "business-problem",
            title: "Start with a problem",
            minutes: 7,
            learn: [
              "Great businesses solve a real problem for real people. Start by finding who has the problem and how they solve it today.",
              "Talk to possible customers before building. Ask what they did last time the problem happened, not whether they \"would\" buy.",
              "A value proposition says it in one sentence: for [who], who [problem], our [product] [benefit], unlike [today's option].",
            ],
            examples: ["For students who forget deadlines, a reminder app that texts you the day before, unlike paper diaries.", "A tiffin service for office workers who have no time to cook."],
            check: [
              { q: "What should you do before building a product?", options: ["Spend on adverts", "Talk to possible customers", "Rent an office"], answer: 1, why: "Customers tell you if the problem is real." },
              { q: "Which question gives the most useful answer?", options: ["Would you buy this?", "What did you do the last time this happened?", "Do you like my idea?"], answer: 1, why: "Past behaviour is a better guide than polite opinions." },
            ],
            realWorld: "Every startup pitch and product team starts with the customer's problem.",
          },
          {
            id: "business-breakeven",
            title: "Costs, price and the break-even point",
            minutes: 9,
            learn: [
              "Fixed costs stay the same however much you sell (rent, salaries). Variable costs grow with each item (ingredients, packaging).",
              "Profit per item (the contribution) = price − variable cost. Break-even point = fixed costs ÷ contribution: the number you must sell to stop losing money.",
              "Above break-even, each sale adds profit. Raising the price or cutting the variable cost lowers the break-even point.",
            ],
            examples: ["Fixed costs ₹20,000 a month, price ₹100, variable cost ₹60: break-even = 20,000 ÷ 40 = 500 items a month."],
            lab: "breakeven",
            check: [
              { q: "Rent for a shop is a…", options: ["Fixed cost", "Variable cost", "Profit"], answer: 0, why: "Rent does not change with sales." },
              { q: "Fixed costs ₹10,000, price ₹50, variable cost ₹30. Break-even?", options: ["200 items", "500 items", "1,000 items"], answer: 1, why: "10,000 ÷ (50 − 30) = 500." },
            ],
            realWorld: "Every shop, restaurant and app business plans with break-even numbers.",
          },
          {
            id: "business-pitch",
            title: "Tell your story: the pitch",
            minutes: 6,
            learn: [
              "A pitch explains your business in a minute: the problem, your solution, who it is for, how it makes money and what you need.",
              "Show evidence: people you spoke to, early sales, a working sample. Numbers persuade more than adjectives.",
            ],
            examples: ["\"300 students in our college lose marks for late homework. Our reminder app costs ₹49 a term. 40 have already paid.\""],
            check: [{ q: "What makes a pitch convincing?", options: ["Big adjectives", "Evidence and numbers", "A long speech"], answer: 1, why: "Investors and customers trust evidence." }],
            realWorld: "Job interviews, college applications and investor meetings are all pitches.",
          },
        ],
        project: {
          title: "Your one-page business plan",
          brief: "Pick a small business you could start (a stall, a service, an app). Interview three possible customers.",
          makes: "A one-page plan: problem, customer, value proposition, costs, price, break-even, and a one-minute pitch.",
          rubric: ["Three real customer conversations", "Break-even worked out correctly", "Clear value proposition", "Pitch under one minute"],
        },
      },
    ],
    next: ["Marketing and selling", "Teams and leadership", "Reading a profit and loss account", "Online businesses"],
  },
  {
    id: "space",
    name: "Space",
    icon: "🪐",
    tagline: "The planets, the stars and how we explore them.",
    colour: ["#5b3fd8", "#120c2e"],
    feeds: ["apod", "spaceflight", "research"],
    research: "astro-ph",
    units: [
      {
        id: "space-1",
        title: "Our Solar System",
        why: "Satellites give us GPS, weather forecasts and the internet; space science explains where everything came from.",
        lessons: [
          {
            id: "space-planets",
            title: "Eight planets and their gravity",
            minutes: 8,
            learn: [
              "The Solar System has eight planets: Mercury, Venus, Earth and Mars are rocky; Jupiter and Saturn are gas giants; Uranus and Neptune are ice giants.",
              "Gravity on each world depends on its mass and size. You would weigh about 38% of your Earth weight on Mars and about 2.5 times as much at Jupiter's cloud tops.",
              "Your mass (how much matter you are made of) is the same everywhere; only your weight changes.",
            ],
            examples: ["40 kg on Earth feels like about 15 kg on Mars and 6.6 kg on the Moon."],
            lab: "planets",
            check: [
              { q: "Which planet is a gas giant?", options: ["Mars", "Jupiter", "Venus"], answer: 1, why: "Jupiter and Saturn are gas giants." },
              { q: "On the Moon your mass…", options: ["Is the same", "Is one sixth", "Is zero"], answer: 0, why: "Mass does not change; weight does." },
            ],
            realWorld: "Engineers use these numbers to design rovers and landers, and astronauts train for low gravity.",
          },
          {
            id: "space-light",
            title: "The speed of light and space distances",
            minutes: 7,
            learn: [
              "Light travels about 300,000 km every second, the fastest speed there is.",
              "Space is so big that we measure it in light-time. Sunlight takes about 8 minutes 20 seconds to reach Earth; light from the Moon takes about 1.3 seconds.",
              "Radio signals travel at the speed of light too, so a message to a Mars rover takes between about 3 and 22 minutes, depending on where the planets are.",
            ],
            examples: ["When you look at the Sun's glow, you see it as it was 8 minutes ago."],
            lab: "lightspeed",
            check: [
              { q: "How long does sunlight take to reach Earth?", options: ["About 8 minutes", "About 8 seconds", "About 8 days"], answer: 0, why: "About 8 minutes 20 seconds." },
              { q: "Why can't Mars rovers be driven live like a car?", options: ["Signals take minutes to arrive", "Mars has no roads", "Rovers have no wheels"], answer: 0, why: "Each command takes minutes to reach Mars." },
            ],
            realWorld: "GPS satellites correct for the travel time of light to tell your phone where it is.",
          },
          {
            id: "space-explore",
            title: "How we explore: rockets, satellites and telescopes",
            minutes: 7,
            learn: [
              "Rockets push hot gas backwards so they move forwards (Newton's third law). To stay in orbit around Earth, a satellite must travel about 7.8 km every second.",
              "Telescopes such as Hubble and James Webb look far back in time, seeing galaxies as they were billions of years ago.",
              "India's ISRO landed Chandrayaan-3 near the Moon's south pole in 2023, and space agencies and companies around the world now launch every week.",
            ],
            examples: ["Your phone's maps, weather apps and live TV all use satellites."],
            check: [
              { q: "What law explains how a rocket moves?", options: ["Every action has an equal and opposite reaction", "Gravity pulls things up", "Light is fast"], answer: 0, why: "The rocket pushes gas back; the gas pushes the rocket forward." },
            ],
            realWorld: "Space science creates jobs in engineering, data, medicine and communications.",
          },
        ],
        project: {
          title: "Plan a mission",
          brief: "Choose a world (the Moon, Mars, Europa…) and plan a robotic mission to answer one question about it.",
          makes: "A mission card: the question, the spacecraft, the travel time, what it measures and one risk.",
          rubric: ["A clear science question", "Correct travel or signal time", "Instruments match the question", "One real risk and how to reduce it"],
        },
      },
    ],
    next: ["Stars and galaxies", "Living in space", "Is there life out there?"],
  },
  {
    id: "oceans",
    name: "Oceans",
    icon: "🌊",
    tagline: "The deep blue that keeps our planet alive.",
    colour: ["#0aa5c8", "#06325e"],
    feeds: ["wikipedia", "research"],
    research: "physics.ao-ph",
    units: [
      {
        id: "oceans-1",
        title: "Into the deep",
        why: "The ocean covers about 71% of Earth, feeds billions of people and gives us about half of the oxygen we breathe.",
        lessons: [
          {
            id: "oceans-zones",
            title: "The ocean's layers of light",
            minutes: 8,
            learn: [
              "Sunlight only reaches the top part of the ocean. The sunlight zone (0–200 m) has plants and most fish.",
              "Below is the twilight zone (200–1,000 m), then the midnight zone where no sunlight reaches. Many animals there make their own light (bioluminescence).",
              "The deepest point, the Challenger Deep in the Mariana Trench, is nearly 11 km down.",
            ],
            examples: ["Anglerfish use a glowing lure to catch prey in the dark."],
            lab: "dive",
            check: [
              { q: "Where do most ocean plants live?", options: ["Sunlight zone", "Midnight zone", "The trenches"], answer: 0, why: "Plants need sunlight to make food." },
              { q: "Bioluminescence is…", options: ["Light made by living things", "Sunlight in water", "A type of fish"], answer: 0, why: "Animals make their own light." },
            ],
            realWorld: "Ocean scientists, fishing fleets and undersea cable engineers all work with these zones.",
          },
          {
            id: "oceans-pressure",
            title: "Pressure in the deep",
            minutes: 6,
            learn: [
              "Water is heavy. Every 10 m of seawater adds about one more atmosphere of pressure on top of the air's.",
              "At 4,000 m the pressure is about 400 times what you feel at the surface. Deep-sea submarines need thick, rounded hulls.",
            ],
            examples: ["A diver at 30 m feels about 4 atmospheres (1 from air + 3 from water)."],
            check: [{ q: "About how much pressure does each 10 m of seawater add?", options: ["One atmosphere", "Ten atmospheres", "Nothing"], answer: 0, why: "Roughly one atmosphere per 10 m." }],
            realWorld: "Divers, submarine designers and oil engineers plan around pressure.",
          },
          {
            id: "oceans-care",
            title: "Oceans and our future",
            minutes: 6,
            learn: [
              "Tiny ocean plants called phytoplankton make about half of Earth's oxygen.",
              "Oceans absorb heat and carbon dioxide, which is warming the water and making it more acidic, harming coral reefs.",
              "Plastic, overfishing and pollution are problems people can reduce with better rules and habits.",
            ],
            examples: ["Coral bleaching happens when water gets too warm for corals' algae partners."],
            check: [{ q: "What makes about half of Earth's oxygen?", options: ["Phytoplankton", "Sharks", "Volcanoes"], answer: 0, why: "Microscopic ocean plants photosynthesise." }],
            realWorld: "Marine protected areas, sustainable fishing labels and beach clean-ups protect oceans.",
          },
        ],
        project: {
          title: "An ocean field guide",
          brief: "Choose one ocean zone and make a field guide for it.",
          makes: "Five creatures with how each survives the light, pressure and food of that zone, and one human threat.",
          rubric: ["Five real creatures", "Adaptations explained", "Correct depth facts", "One threat with a real solution"],
        },
      },
    ],
    next: ["Tides, waves and currents", "Life on coral reefs", "Mapping the sea floor"],
  },
  {
    id: "body",
    name: "Human body and health",
    icon: "🫀",
    tagline: "How your body works, and how to look after it.",
    colour: ["#ff7a59", "#b8401c"],
    feeds: ["wikipedia", "research"],
    research: "q-bio",
    units: [
      {
        id: "body-1",
        title: "The body's engines",
        why: "Knowing how your heart, lungs and brain work helps you make better choices every day.",
        lessons: [
          {
            id: "body-heart",
            title: "Your heart, the tireless pump",
            minutes: 7,
            learn: [
              "Your heart is a muscle about the size of your fist. It pumps blood carrying oxygen and food to every cell.",
              "An adult heart at rest beats roughly 60 to 100 times a minute and pumps about 5 litres of blood a minute: over 7,000 litres a day.",
              "Exercise makes the heart stronger; a fit heart pumps more with each beat, so it can beat slower at rest.",
            ],
            examples: ["Find your pulse on your wrist, count for 15 seconds and multiply by 4."],
            lab: "heart",
            check: [
              { q: "What does blood carry to the cells?", options: ["Oxygen and food", "Only water", "Sound"], answer: 0, why: "Red blood cells carry oxygen; blood also carries nutrients." },
              { q: "15 beats in 15 seconds is how many a minute?", options: ["15", "60", "90"], answer: 1, why: "15 × 4 = 60." },
            ],
            realWorld: "Doctors, nurses, coaches and fitness watches all read heart rate.",
          },
          {
            id: "body-breath",
            title: "Breathing and the lungs",
            minutes: 6,
            learn: [
              "When you breathe in, the diaphragm moves down and air fills millions of tiny air sacs (alveoli) where oxygen passes into the blood.",
              "Carbon dioxide goes the other way and you breathe it out. Smoke and polluted air damage these delicate sacs.",
            ],
            examples: ["Slow breathing with a longer breath out helps calm the body."],
            check: [{ q: "Where does oxygen pass into the blood?", options: ["In the alveoli", "In the stomach", "In the bones"], answer: 0, why: "The thin alveoli walls let gases cross." }],
            realWorld: "Air quality warnings and first aid are built on how lungs work.",
          },
          {
            id: "body-brain",
            title: "Your brain, sleep and learning",
            minutes: 6,
            learn: [
              "Your brain has about 86 billion nerve cells that pass signals to each other. Learning strengthens the connections you use.",
              "Sleep helps the brain store what you learnt; most teenagers need about 8–10 hours, most adults 7–9.",
            ],
            examples: ["Practising a little every day (spaced practice) beats one long session before a test."],
            check: [{ q: "What helps the brain store what you learnt?", options: ["Sleep", "Skipping meals", "Staying up late"], answer: 0, why: "Memories are strengthened during sleep." }],
            realWorld: "Wisdawn's spaced review is built on how memory works.",
          },
        ],
        project: {
          title: "My healthy week",
          brief: "Track your sleep, movement and water for seven days (only what you are comfortable sharing).",
          makes: "A one-page chart and three changes you will try, with the reason from what you learnt.",
          rubric: ["Seven days recorded", "A clear chart", "Three realistic changes", "Each change explained with body science"],
        },
      },
    ],
    next: ["Food and nutrition", "First aid basics", "Mental health and stress"],
  },
  {
    id: "climate",
    name: "Climate and Earth",
    icon: "🌍",
    tagline: "How our planet works, and how we can protect it.",
    colour: ["#2fbf7a", "#0f5c3a"],
    feeds: ["wikipedia", "research"],
    research: "physics.ao-ph",
    units: [
      {
        id: "climate-1",
        title: "A warming world",
        why: "Climate affects food, water, jobs and health for everyone alive today.",
        lessons: [
          {
            id: "climate-greenhouse",
            title: "The greenhouse effect",
            minutes: 7,
            learn: [
              "Gases like carbon dioxide (CO₂) and methane trap some of the Sun's heat in the air, like a blanket. Without them Earth would be frozen.",
              "Burning coal, oil and gas adds extra CO₂, so the blanket gets thicker and the planet warms. Scientists (IPCC, 2021) found Earth about 1.1 °C warmer than in the late 1800s.",
              "Warming brings stronger heatwaves, heavier rain, melting ice and rising seas.",
            ],
            examples: ["A car parked in the sun gets much hotter inside: light gets in, heat struggles to leave."],
            check: [
              { q: "Which gas is the main cause of human-made warming?", options: ["Carbon dioxide", "Oxygen", "Nitrogen"], answer: 0, why: "Burning fossil fuels releases CO₂." },
              { q: "Without any greenhouse effect, Earth would be…", options: ["Frozen", "Exactly the same", "Hotter"], answer: 0, why: "Some trapped heat keeps Earth liveable." },
            ],
            realWorld: "Electricity, transport and food companies are all changing to cut emissions.",
          },
          {
            id: "climate-footprint",
            title: "Your carbon footprint",
            minutes: 8,
            learn: [
              "A carbon footprint adds up the greenhouse gases from the things we do: travel, electricity, food and goods.",
              "Big changes come from transport (walking, cycling, buses, trains), electricity (efficient appliances, solar) and food (less waste, more plants).",
            ],
            examples: ["Taking a bus instead of driving alone can cut a trip's emissions by more than half."],
            lab: "carbon",
            check: [{ q: "Which usually cuts a commute's emissions most?", options: ["Cycling", "Driving alone", "Taking a taxi"], answer: 0, why: "Cycling burns no fuel." }],
            realWorld: "Companies now report their carbon footprints; new green jobs grow every year.",
          },
        ],
        project: {
          title: "A climate action plan for your home or school",
          brief: "Measure one footprint (electricity, travel or waste) for a week and plan a change.",
          makes: "Before-and-after numbers, three actions, and a poster to share the plan.",
          rubric: ["Real measurements", "Correct calculation", "Three practical actions", "A clear message for others"],
        },
      },
    ],
    next: ["Weather and natural disasters", "Water and forests", "Clean energy"],
  },
  {
    id: "technology",
    name: "Technology and AI",
    icon: "🤖",
    tagline: "How computers, the internet and AI really work.",
    colour: ["#0ab3a3", "#0e4a6b"],
    feeds: ["wikipedia", "research"],
    research: "cs.AI",
    units: [
      {
        id: "technology-1",
        title: "Inside the machine",
        why: "Every job now uses technology; understanding it helps you use it well and safely.",
        lessons: [
          {
            id: "technology-binary",
            title: "Computers count in 0 and 1",
            minutes: 7,
            learn: [
              "Computers store everything (numbers, letters, photos, music) as bits: 0 or 1, off or on.",
              "Binary counts in powers of two: 1, 2, 4, 8, 16… The number 13 is 1101 (8 + 4 + 1). Eight bits make a byte, enough for 256 different values.",
            ],
            examples: ["A photo of 12 megapixels stores about 36 million numbers (red, green and blue for each pixel)."],
            lab: "binary",
            check: [
              { q: "What is 1010 in binary as a normal number?", options: ["10", "1,010", "5"], answer: 0, why: "8 + 2 = 10." },
              { q: "How many bits make a byte?", options: ["8", "2", "100"], answer: 0, why: "One byte is eight bits." },
            ],
            realWorld: "Every file size you see (KB, MB, GB) is counted in bytes.",
          },
          {
            id: "technology-ai",
            title: "How AI learns",
            minutes: 8,
            learn: [
              "Machine learning finds patterns in many examples instead of following rules a person wrote. Shown thousands of labelled photos, it learns what a cat looks like.",
              "AI can be wrong and can copy unfairness hidden in its examples (bias). Always check important answers with trusted sources.",
              "Large language models, like Wisdawn's Guide, predict likely words from patterns in huge amounts of text.",
            ],
            examples: ["Spam filters learn from emails people marked as spam."],
            check: [
              { q: "How does machine learning mostly learn?", options: ["From many examples", "From magic", "From one rule"], answer: 0, why: "It finds patterns in data." },
              { q: "What should you do with an AI's important answer?", options: ["Check it with trusted sources", "Always trust it", "Ignore it"], answer: 0, why: "AI can make mistakes." },
            ],
            realWorld: "Maps, translation, recommendations and medical imaging all use machine learning.",
          },
          {
            id: "technology-safety",
            title: "Staying safe online",
            minutes: 6,
            learn: [
              "Use long passphrases or passkeys, turn on two-step sign-in, and never share one-time codes.",
              "Phishing messages pretend to be someone you trust to get your details. Check the sender and the link before you click.",
            ],
            examples: ["A message says your bank account is blocked and asks for your OTP: it's a scam."],
            check: [{ q: "Someone asks for the code your bank just texted you. You…", options: ["Never share it", "Share it if they sound kind", "Post it online"], answer: 0, why: "Real banks never ask for your code." }],
            realWorld: "Cyber security is one of the fastest-growing careers.",
          },
        ],
        project: {
          title: "Teach a friend about AI",
          brief: "Make a short explainer (a poster or a 60-second reel) about how AI learns and one way to use it safely.",
          makes: "The explainer plus three questions to check your friend understood.",
          rubric: ["Accurate explanation", "One real example", "One safety tip", "Three good check questions"],
        },
      },
    ],
    next: ["How the internet works", "Coding your first app", "Robots and automation"],
  },
  {
    id: "civics",
    name: "Civics and law",
    icon: "⚖️",
    tagline: "Rights, duties and how countries are run.",
    colour: ["#3b6fd6", "#1a2a6c"],
    feeds: ["wikipedia"],
    units: [
      {
        id: "civics-1",
        title: "How a country works",
        why: "Laws shape your school, work and freedoms. Knowing how they are made lets you take part.",
        lessons: [
          {
            id: "civics-powers",
            title: "Three powers of government",
            minutes: 7,
            learn: [
              "Most democracies split power three ways: the legislature makes laws (India's Parliament), the executive carries them out (the government and ministers), and the judiciary interprets them (the courts).",
              "Splitting power stops any one group from having too much: courts can strike down laws that break the constitution.",
            ],
            examples: ["India's Supreme Court can rule a law unconstitutional."],
            lab: "powers",
            check: [
              { q: "Who makes laws?", options: ["The legislature", "The courts", "The police"], answer: 0, why: "Parliament or Congress makes laws." },
              { q: "Why split power?", options: ["So no one group has too much", "To slow everything down", "To save money"], answer: 0, why: "Checks and balances protect freedom." },
            ],
            realWorld: "News about bills, elections and court rulings all follow this system.",
          },
          {
            id: "civics-rights",
            title: "Human rights",
            minutes: 6,
            learn: [
              "In 1948 the United Nations adopted the Universal Declaration of Human Rights: 30 articles that belong to everyone, such as life, freedom of thought and education.",
              "Rights come with duties: respecting other people's rights and following fair laws.",
            ],
            examples: ["Article 26 says everyone has the right to education."],
            check: [{ q: "When was the Universal Declaration of Human Rights adopted?", options: ["1948", "1848", "1998"], answer: 0, why: "The UN adopted it on 10 December 1948." }],
            realWorld: "Human rights guide laws, courts and international agreements.",
          },
        ],
        project: {
          title: "Propose a rule for your community",
          brief: "Find a problem in your school or neighbourhood and draft a fair rule to solve it.",
          makes: "The rule, who it helps, how it respects rights, and how people would vote on it.",
          rubric: ["A real problem", "A clear, fair rule", "Rights considered", "A way to decide together"],
        },
      },
    ],
    next: ["Elections and voting", "Consumer rights", "How courts work"],
  },
  {
    id: "thinking",
    name: "Thinking and science",
    icon: "🧠",
    tagline: "Think clearly, test ideas and spot nonsense.",
    colour: ["#ff9a2e", "#c2410c"],
    feeds: ["wikipedia", "research"],
    research: "stat.AP",
    units: [
      {
        id: "thinking-1",
        title: "Think like a scientist",
        why: "Clear thinking protects you from scams, rumours and bad decisions.",
        lessons: [
          {
            id: "thinking-fair-test",
            title: "The fair test",
            minutes: 7,
            learn: [
              "To find out what causes something, change one thing (the variable) and keep everything else the same. That is a fair test.",
              "Repeat it several times; one result can be luck.",
            ],
            examples: ["Testing which fertiliser works: same plant, same pot, same water and light; only the fertiliser changes."],
            check: [{ q: "In a fair test you change…", options: ["One thing at a time", "Everything at once", "Nothing"], answer: 0, why: "Otherwise you can't tell which change mattered." }],
            realWorld: "Medicines are tested with fair tests called clinical trials.",
          },
          {
            id: "thinking-chance",
            title: "Chance and probability",
            minutes: 8,
            learn: [
              "Probability measures how likely something is, from 0 (impossible) to 1 (certain). A fair coin lands heads with probability 1/2.",
              "Over a few throws anything can happen; over many throws the results settle near the true probability (the law of large numbers).",
              "Past results don't change a fair coin: after five heads, the next throw is still 50/50.",
            ],
            examples: ["Rolling a six on a die: probability 1/6 ≈ 17%."],
            lab: "coins",
            check: [
              { q: "After five heads in a row, the chance of heads next is…", options: ["1/2", "Higher", "Lower"], answer: 0, why: "Each throw is independent." },
              { q: "What happens over many throws?", options: ["Results settle near the true chance", "Heads wins", "Nothing can be said"], answer: 0, why: "The law of large numbers." },
            ],
            realWorld: "Insurance, weather forecasts and games all run on probability.",
          },
          {
            id: "thinking-facts",
            title: "Checking a claim",
            minutes: 6,
            learn: [
              "Before you believe or share something, ask: who says it, what is the evidence, and what do other reliable sources say?",
              "Look for the original source, check the date, and be careful with posts that make you very angry or very excited: that is how rumours spread.",
            ],
            examples: ["A forwarded message claims a cure: search for it on a health ministry or WHO page first."],
            check: [{ q: "What is the first question to ask about a claim?", options: ["Who says it and what's the evidence?", "How many likes does it have?", "Is it exciting?"], answer: 0, why: "Source and evidence decide trust." }],
            realWorld: "Journalists and researchers use these steps every day.",
          },
        ],
        project: {
          title: "Run your own experiment",
          brief: "Ask a question you can test at home (which paper towel absorbs most? does music help you remember?).",
          makes: "Your method, the results table from at least three repeats, a chart and your conclusion.",
          rubric: ["One variable changed", "At least three repeats", "Clear chart", "An honest conclusion with limits"],
        },
      },
    ],
    next: ["Statistics and graphs", "Logic and arguments", "Great experiments in history"],
  },
];

subjects.push(...moreSubjects);
// every lesson's extra questions (see subject-checks.ts), added once
for (const s of subjects)
  for (const u of s.units)
    for (const l of u.lessons) {
      l.check.push(...(MORE_CHECKS[l.id] ?? []));
      // the hands-on lab and the real task for each lesson (see subject-practice.ts)
      if (!l.lab && LESSON_LABS[l.id]) l.lab = LESSON_LABS[l.id];
      if (!l.task && LESSON_TASKS[l.id]) l.task = LESSON_TASKS[l.id];
    }

export const subjectById = (id: string) => subjects.find((s) => s.id === id);
export const allSubjectLessons = () => subjects.flatMap((s) => s.units.flatMap((u) => u.lessons.map((l) => ({ subject: s, unit: u, lesson: l }))));
export const subjectLessonKey = (id: string) => `subject-${id}`;
