import type { Subject } from "./subjects";

/**
 * More Wisdawn courses, taught the same way as the others (Learn → Check → Real world, and a project at the end
 * of each unit): Mathematics, Physics, Chemistry, History, Study skills and Public speaking. Facts are standard
 * school-level content; dates and figures are widely published values.
 */
export const moreSubjects: Subject[] = [
  {
    id: "maths",
    name: "Mathematics",
    icon: "📐",
    tagline: "Percentages, ratios and chance: the maths you use every day.",
    colour: ["#4f6bff", "#1d2a8c"],
    feeds: ["wikipedia", "research"],
    research: "math.HO",
    units: [
      {
        id: "maths-1",
        title: "Numbers in daily life",
        why: "Shopping, marks, maps and games all run on a handful of number ideas. Master them once and use them for life.",
        lessons: [
          {
            id: "maths-percent",
            title: "Percentages without fear",
            minutes: 8,
            learn: [
              "Per cent means \"out of 100\". 25% is 25 out of 100, which is the same as ¼ or 0.25.",
              "To find a percentage of a number, turn the percentage into a decimal and multiply: 18% of 250 = 0.18 × 250 = 45.",
              "Percentage change = (new − old) ÷ old × 100. From ₹400 to ₹500 is a 25% rise, but from ₹500 back to ₹400 is a 20% fall, because the starting value is different.",
            ],
            examples: ["A ₹1,200 shirt with 30% off costs 1,200 × 0.7 = ₹840.", "Scoring 42 out of 60 is 42 ÷ 60 × 100 = 70%."],
            check: [
              { q: "What is 20% of 350?", options: ["50", "70", "175"], answer: 1, why: "0.2 × 350 = 70." },
              { q: "A price goes up from 80 to 100. By what percentage did it rise?", options: ["20%", "25%", "80%"], answer: 1, why: "(100 − 80) ÷ 80 × 100 = 25%." },
              { q: "A 10% rise followed by a 10% fall leaves a price…", options: ["The same", "Slightly lower", "Slightly higher"], answer: 1, why: "100 → 110 → 99: the fall is 10% of a bigger number." },
            ],
            realWorld: "Discounts, exam marks, interest rates, taxes, battery levels and election results are all percentages.",
          },
          {
            id: "maths-ratio",
            title: "Ratios and proportion",
            minutes: 8,
            learn: [
              "A ratio compares quantities: 2 : 3 means that for every 2 of one thing there are 3 of the other.",
              "To share an amount in a ratio, add the parts and divide: ₹500 shared 2 : 3 is 5 parts of ₹100, so ₹200 and ₹300.",
              "Two quantities are in direct proportion when doubling one doubles the other. Find the value of one unit first (the unitary method), then scale up.",
            ],
            examples: ["If 4 pens cost ₹60, one pen costs ₹15, so 7 pens cost ₹105.", "On a map with a scale of 1 : 50,000, 1 cm on the map is 50,000 cm (500 m) on the ground."],
            check: [
              { q: "Share ₹900 in the ratio 1 : 2. The larger share is…", options: ["₹300", "₹450", "₹600"], answer: 2, why: "3 parts of ₹300 each; the larger share is 2 parts = ₹600." },
              { q: "If 5 kg of rice costs ₹300, what do 8 kg cost?", options: ["₹480", "₹500", "₹540"], answer: 0, why: "₹60 per kg × 8 = ₹480." },
              { q: "On a 1 : 100 plan, a wall drawn 5 cm long is really…", options: ["5 m", "50 cm", "500 m"], answer: 0, why: "5 × 100 = 500 cm = 5 m." },
            ],
            realWorld: "Recipes, maps, medicine doses, currency exchange and mixing paint all use ratios.",
          },
          {
            id: "maths-chance",
            title: "Probability: how likely is it?",
            minutes: 8,
            learn: [
              "Probability = favourable outcomes ÷ all equally likely outcomes. It runs from 0 (impossible) to 1 (certain).",
              "For two separate events that don't affect each other, multiply the probabilities: two heads in a row is ½ × ½ = ¼.",
              "The probability that something does not happen is 1 minus the probability that it does.",
            ],
            examples: ["Drawing a red card from a full deck: 26 ÷ 52 = ½.", "Rolling a total of 7 with two dice: 6 of the 36 outcomes, so 1/6."],
            lab: "coins",
            check: [
              { q: "A bag has 3 red and 7 blue balls. The probability of picking red is…", options: ["3/7", "3/10", "7/10"], answer: 1, why: "3 red balls out of 10 in total." },
              { q: "The chance of rain is 0.3. The chance of no rain is…", options: ["0.3", "0.7", "1.3"], answer: 1, why: "1 − 0.3 = 0.7." },
              { q: "The chance of two sixes with two dice is…", options: ["1/6", "1/12", "1/36"], answer: 2, why: "1/6 × 1/6 = 1/36." },
            ],
            realWorld: "Weather forecasts, insurance, medical tests, games and quality checks in factories all use probability.",
          },
        ],
        project: {
          title: "The maths of a family trip",
          brief: "Plan a day trip: share the costs in a ratio, work out a discount, and use a forecast to judge the chance of rain.",
          makes: "A one-page plan with every calculation shown.",
          rubric: ["Every calculation is shown", "Percentages and ratios are correct", "Units (₹, km, %) are clear", "One decision is explained with probability"],
        },
      },
    ],
    next: ["Algebra in everyday life", "Graphs and statistics", "Geometry and measurement"],
  },
  {
    id: "physics",
    name: "Physics",
    icon: "⚛️",
    tagline: "How things move, push and power our world.",
    colour: ["#3d5afe", "#16217a"],
    feeds: ["wikipedia", "research"],
    research: "physics.ed-ph",
    units: [
      {
        id: "physics-1",
        title: "Motion, forces and electricity",
        why: "From a bicycle to a phone charger, three ideas explain most of what you see moving or switching on.",
        lessons: [
          {
            id: "physics-motion",
            title: "Speed, velocity and acceleration",
            minutes: 8,
            learn: [
              "Speed is distance ÷ time. Velocity is speed in a given direction, so turning a corner changes your velocity even at a steady speed.",
              "Acceleration is the change in velocity ÷ the time taken, measured in metres per second squared (m/s²).",
              "Near Earth's surface, a falling object speeds up by about 9.8 m/s every second when air resistance is small.",
            ],
            examples: ["A train covering 180 km in 2 hours averages 90 km/h.", "A car going from 0 to 20 m/s in 5 s accelerates at 4 m/s²."],
            check: [
              { q: "A runner covers 400 m in 80 s. What is the average speed?", options: ["5 m/s", "8 m/s", "320 m/s"], answer: 0, why: "400 ÷ 80 = 5 m/s." },
              { q: "A cyclist goes from 2 m/s to 10 m/s in 4 s. What is the acceleration?", options: ["2 m/s²", "2.5 m/s²", "8 m/s²"], answer: 0, why: "(10 − 2) ÷ 4 = 2 m/s²." },
              { q: "Moving round a circle at a steady speed, your velocity…", options: ["Stays the same", "Keeps changing", "Is zero"], answer: 1, why: "The direction keeps changing, so the velocity does too." },
            ],
            realWorld: "Speed cameras, GPS, sports science and car safety tests all measure motion.",
          },
          {
            id: "physics-forces",
            title: "Newton's laws of motion",
            minutes: 9,
            learn: [
              "First law: an object stays still, or keeps moving at a steady velocity, unless an unbalanced force acts on it. This is inertia.",
              "Second law: force = mass × acceleration (F = ma). Force is measured in newtons (N).",
              "Third law: when one object pushes on another, the second pushes back just as hard in the opposite direction.",
            ],
            examples: ["Passengers lurch forward when a bus brakes: their bodies keep moving (first law).", "An unbalanced force of 10 N on a 2 kg trolley gives an acceleration of 5 m/s²."],
            check: [
              { q: "What force gives a 1,000 kg car an acceleration of 2 m/s²?", options: ["500 N", "1,002 N", "2,000 N"], answer: 2, why: "F = ma = 1,000 × 2 = 2,000 N." },
              { q: "A rocket pushes its exhaust gas down. The gas pushes…", options: ["Up on the rocket", "Only on the ground", "Nothing back"], answer: 0, why: "Third law: equal and opposite forces." },
              { q: "Why do seat belts matter?", options: ["Your body keeps moving when the car stops suddenly", "They make the car faster", "They reduce your mass"], answer: 0, why: "Inertia: the belt gives the force that stops you safely." },
            ],
            realWorld: "Engineers use F = ma to design brakes, lifts, bridges, rockets and cricket helmets.",
          },
          {
            id: "physics-electricity",
            title: "Current, voltage and resistance",
            minutes: 9,
            learn: [
              "Electric current is the flow of charge, measured in amperes (A). Voltage, or potential difference, measured in volts (V), is the push that drives it.",
              "Ohm's law: V = I × R, where R is the resistance in ohms (Ω), for a conductor kept at a steady temperature.",
              "Power is P = V × I, in watts (W). Energy used = power × time; electricity bills count it in kilowatt-hours (kWh).",
            ],
            examples: ["A 230 V supply across a 46 Ω heater drives a current of 5 A.", "A 1,000 W (1 kW) heater left on for 3 hours uses 3 kWh."],
            check: [
              { q: "A 12 V battery drives 2 A through a lamp. What is its resistance?", options: ["6 Ω", "10 Ω", "24 Ω"], answer: 0, why: "R = V ÷ I = 12 ÷ 2 = 6 Ω." },
              { q: "A 60 W bulb on a 230 V supply draws about…", options: ["0.26 A", "3.8 A", "13,800 A"], answer: 0, why: "I = P ÷ V = 60 ÷ 230 ≈ 0.26 A." },
              { q: "Your electricity bill counts energy in…", options: ["Volts", "Kilowatt-hours", "Ohms"], answer: 1, why: "Energy = power × time, in kWh." },
            ],
            realWorld: "Phone chargers, fuses, solar panels and electric cars are all designed with these three quantities.",
          },
        ],
        project: {
          title: "Audit your home's electricity",
          brief: "List five appliances, find each one's power rating on its label, estimate its hours of use per day, and work out the energy it uses in a month.",
          makes: "A table of appliances with kWh per month, and one way to save energy.",
          rubric: ["Power ratings come from real labels", "kWh are worked out correctly", "The biggest user is identified", "One practical saving is suggested"],
        },
      },
    ],
    next: ["Light and optics", "Waves and sound", "Energy and its sources"],
  },
  {
    id: "chemistry",
    name: "Chemistry",
    icon: "🔬",
    tagline: "What everything is made of, and how it changes.",
    colour: ["#22a88f", "#0d5e51"],
    feeds: ["wikipedia", "research"],
    research: "physics.chem-ph",
    units: [
      {
        id: "chemistry-1",
        title: "Matter and reactions",
        why: "Cooking, cleaning, medicines and batteries are all chemistry. A few ideas make sense of them.",
        lessons: [
          {
            id: "chemistry-atoms",
            title: "Atoms, elements and compounds",
            minutes: 8,
            learn: [
              "Everything is made of atoms. An atom has a tiny nucleus of protons and neutrons, with electrons around it.",
              "An element contains only one kind of atom, set by its number of protons (the atomic number). 118 elements are known, arranged in the periodic table.",
              "A compound is two or more elements chemically joined, like water (H₂O: two hydrogen atoms and one oxygen atom). A mixture, like air, is not chemically joined.",
            ],
            examples: ["Carbon has atomic number 6: every carbon atom has 6 protons.", "Table salt, sodium chloride (NaCl), joins a reactive metal and a poisonous gas, yet it is safe to eat."],
            check: [
              { q: "What decides which element an atom belongs to?", options: ["Its number of protons", "Its number of neutrons", "Its size"], answer: 0, why: "The atomic number is the number of protons." },
              { q: "Water (H₂O) is…", options: ["An element", "A compound", "A mixture"], answer: 1, why: "Hydrogen and oxygen chemically joined." },
              { q: "Air is…", options: ["A compound", "A mixture", "A single element"], answer: 1, why: "Nitrogen, oxygen and other gases mixed together, not joined." },
            ],
            realWorld: "Materials science, medicine and food labels all start from elements and compounds.",
          },
          {
            id: "chemistry-acids",
            title: "Acids, bases and pH",
            minutes: 8,
            learn: [
              "Acids taste sour and turn blue litmus red. Bases (called alkalis when they dissolve in water) feel soapy and turn red litmus blue.",
              "The pH scale runs from 0 to 14 at room temperature: below 7 is acidic, 7 is neutral (pure water) and above 7 is basic.",
              "An acid and a base react to make a salt and water. This is called neutralisation.",
            ],
            examples: ["Lemon juice is around pH 2; soapy water is around pH 9 to 10.", "An antacid tablet, a base, neutralises extra stomach acid."],
            check: [
              { q: "A solution has pH 3. It is…", options: ["Acidic", "Neutral", "Basic"], answer: 0, why: "Below 7 is acidic." },
              { q: "An acid and a base react to give…", options: ["A salt and water", "Only a gas", "A metal"], answer: 0, why: "That is neutralisation." },
              { q: "Pure water at room temperature has a pH of…", options: ["0", "7", "14"], answer: 1, why: "It is neutral." },
            ],
            realWorld: "Farmers test soil pH, doctors check blood pH, and toothpaste is slightly basic to fight the acid that harms teeth.",
          },
          {
            id: "chemistry-reactions",
            title: "Chemical reactions and equations",
            minutes: 9,
            learn: [
              "In a chemical reaction, atoms rearrange into new substances. Signs include a gas forming, a colour change, heat or light given out, or a solid appearing.",
              "Atoms are neither made nor destroyed in a reaction, so the total mass stays the same (conservation of mass).",
              "A balanced equation has the same number of each kind of atom on both sides: 2H₂ + O₂ → 2H₂O.",
            ],
            examples: ["Rusting: iron, oxygen and water slowly form iron oxide.", "Burning methane: CH₄ + 2O₂ → CO₂ + 2H₂O."],
            check: [
              { q: "Which is a sign of a chemical reaction?", options: ["Ice melting", "A new gas bubbling off", "Sugar dissolving"], answer: 1, why: "Melting and dissolving are physical changes; a new gas means a new substance." },
              { q: "In 2H₂ + O₂ → 2H₂O, how many oxygen atoms are on each side?", options: ["1", "2", "4"], answer: 1, why: "O₂ has 2; 2H₂O has 2." },
              { q: "When wood burns, the total mass of everything taking part…", options: ["Disappears", "Stays the same", "Doubles"], answer: 1, why: "Conservation of mass: it goes into gases and ash." },
            ],
            realWorld: "Cooking, batteries, fireworks, medicines and steel-making are all controlled chemical reactions.",
          },
        ],
        project: {
          title: "A kitchen pH indicator",
          brief: "With an adult's help, make an indicator from red cabbage water and test five household liquids, such as lemon juice, vinegar, soapy water, baking soda in water and tap water.",
          makes: "A colour chart ranking each liquid from most acidic to most basic.",
          rubric: ["A safe method, with an adult", "At least five liquids tested", "Colours recorded clearly", "The order from acidic to basic is explained"],
        },
      },
    ],
    next: ["The periodic table", "Carbon and its compounds", "Metals and non-metals"],
  },
  {
    id: "history",
    name: "History",
    icon: "🗺️",
    tagline: "How the world we live in came to be.",
    colour: ["#c58a4a", "#7a4a1f"],
    feeds: ["wikipedia"],
    units: [
      {
        id: "history-1",
        title: "Big turning points",
        why: "Knowing how big changes happened helps you understand today's news, and spot the patterns.",
        lessons: [
          {
            id: "history-sources",
            title: "How historians know",
            minutes: 7,
            learn: [
              "Historians build the past from sources. Primary sources come from the time itself (letters, photographs, coins, diaries); secondary sources are later accounts (textbooks, documentaries).",
              "Every source has an author, a purpose and an audience, so historians ask: who made it, why, and what might it leave out?",
              "Comparing several sources, and dating them carefully, is how a reliable account is built.",
            ],
            examples: ["A soldier's diary from 1916 is a primary source about the First World War.", "Newspapers from opposite sides of a war may report the same battle very differently."],
            check: [
              { q: "Which is a primary source about Mughal India?", options: ["A coin minted under Akbar", "A 2020 school textbook", "A film made last year"], answer: 0, why: "It comes from the time itself." },
              { q: "Why do historians compare several sources?", options: ["Each may be one-sided or incomplete", "To make essays longer", "Sources never disagree"], answer: 0, why: "Agreement between independent sources builds confidence." },
            ],
            realWorld: "Journalists, lawyers and researchers judge sources the same way.",
          },
          {
            id: "history-industrial",
            title: "The Industrial Revolution",
            minutes: 9,
            learn: [
              "From about 1760, starting in Britain, work moved from hand tools at home to machines in factories.",
              "Steam engines, greatly improved by James Watt, textile machines and later railways changed how goods were made and moved.",
              "Cities grew fast. Many workers, including children, faced long hours in dangerous conditions, which led to new laws and to trade unions.",
            ],
            examples: ["The first public steam railway, the Stockton and Darlington, opened in 1825.", "Cotton grown in India and America was spun and woven in Lancashire's mills, tying economies across the world together."],
            check: [
              { q: "Where did the Industrial Revolution begin?", options: ["Britain", "Japan", "Brazil"], answer: 0, why: "It began in Britain in the 18th century." },
              { q: "Which invention powered early factories and railways?", options: ["The steam engine", "The computer", "The jet engine"], answer: 0, why: "Steam power drove machines and locomotives." },
              { q: "One result of fast factory growth was…", options: ["New laws on working hours and child labour", "Fewer cities", "No change for workers"], answer: 0, why: "Hard conditions led to reforms." },
            ],
            realWorld: "Today's debates about automation and AI echo the questions people asked about machines then.",
          },
          {
            id: "history-independence",
            title: "India's road to independence",
            minutes: 9,
            learn: [
              "The Indian National Congress, founded in 1885, became the main voice of the freedom movement.",
              "Mahatma Gandhi led mass non-violent campaigns: Non-Cooperation (1920–22), the Salt March (1930) and Quit India (1942).",
              "India became independent on 15 August 1947. The Constitution came into force on 26 January 1950, the day celebrated as Republic Day.",
            ],
            examples: ["On the Salt March, Gandhi walked about 385 km from Sabarmati to Dandi to make salt, defying the British salt tax.", "B. R. Ambedkar chaired the Drafting Committee of the Constitution."],
            check: [
              { q: "When did India become independent?", options: ["15 August 1947", "26 January 1950", "2 October 1869"], answer: 0, why: "Independence Day. 1950 is when the Constitution came into force." },
              { q: "The Salt March protested against…", options: ["A tax on salt", "Railway fares", "Cotton prices"], answer: 0, why: "The British salt tax." },
              { q: "Who chaired the Constitution's Drafting Committee?", options: ["B. R. Ambedkar", "Jawaharlal Nehru", "Sardar Patel"], answer: 0, why: "Dr Ambedkar led the drafting." },
            ],
            realWorld: "Peaceful protest, constitutions and rights still shape how countries settle disagreements.",
          },
        ],
        project: {
          title: "A timeline of a turning point",
          brief: "Choose a turning point (the Industrial Revolution, India's independence, or one you pick) and make a timeline of eight key events with their dates.",
          makes: "An illustrated timeline with a primary source named for at least two events.",
          rubric: ["Eight events in the right order", "Dates are accurate", "At least two primary sources named", "A short note on causes and effects"],
        },
      },
    ],
    next: ["Ancient civilisations", "The World Wars", "The world since 1945"],
  },
  {
    id: "study",
    name: "Study skills",
    icon: "📚",
    tagline: "Learn faster, remember longer and do better in exams.",
    colour: ["#7c5cff", "#3b2aa3"],
    feeds: ["wikipedia", "research"],
    research: "q-bio.NC",
    units: [
      {
        id: "study-1",
        title: "Learning how to learn",
        why: "How you study matters as much as how long. These methods are backed by memory research.",
        lessons: [
          {
            id: "study-memory",
            title: "Remember more with spaced recall",
            minutes: 8,
            learn: [
              "Memories fade quickly unless they are used. This is the forgetting curve, first measured by Hermann Ebbinghaus in the 1880s.",
              "Active recall means testing yourself (close the book and write what you remember) instead of re-reading. It makes memories stronger.",
              "Spacing means reviewing after a day, then a few days, then a week. Spaced, active review beats one long cram.",
            ],
            examples: ["After a lesson, write five questions. Answer them tomorrow, in three days and next week.", "Flashcards work because they make you recall the answer before you see it."],
            check: [
              { q: "Which method builds memory best?", options: ["Re-reading notes many times", "Testing yourself, spaced over days", "One long session the night before"], answer: 1, why: "Active recall plus spacing." },
              { q: "The forgetting curve shows that…", options: ["Memories fade fast unless reviewed", "We never forget", "Only children forget"], answer: 0, why: "Each review slows the forgetting." },
            ],
            realWorld: "Wisdawn's Smart review brings cards back just before you would forget them.",
          },
          {
            id: "study-focus",
            title: "Focus and beating distraction",
            minutes: 7,
            learn: [
              "Switching between tasks costs time and attention; doing one task at a time is faster overall.",
              "The Pomodoro method: 25 minutes of focused work, a 5-minute break, and a longer break after four rounds.",
              "Remove distractions before you start: phone in another room, notifications off, one tab open, and a clear goal for the session.",
            ],
            examples: ["A session goal: \"Finish 10 trigonometry questions\", not \"study maths\".", "Wisdawn's focus timer shows the countdown on the Dynamic Island."],
            check: [
              { q: "A good session goal is…", options: ["Study physics", "Finish exercise 3.2, questions 1 to 10", "Be productive"], answer: 1, why: "It is specific and easy to check." },
              { q: "In the Pomodoro method, a focus round usually lasts…", options: ["5 minutes", "25 minutes", "3 hours"], answer: 1, why: "25 minutes, then a short break." },
            ],
            realWorld: "Writers, programmers and surgeons all protect deep, focused time.",
          },
          {
            id: "study-exams",
            title: "Exam strategy",
            minutes: 8,
            learn: [
              "Start from the syllabus: list every topic and mark it red, amber or green by how well you know it. Study the reds first.",
              "Practise past papers with a timer. Exams test recall under time pressure, so practise exactly that.",
              "In the exam: read every question, do the ones you know first, show your working, and leave time to check.",
            ],
            examples: ["Ten days before: a past paper every other day, and every mistake reviewed the next day.", "Campus turns your syllabus into a tracker you can tick off topic by topic."],
            check: [
              { q: "Which topics should you study first?", options: ["The ones you already know well", "The ones you know least", "Random ones"], answer: 1, why: "The weakest topics give the biggest gains." },
              { q: "Why practise past papers with a timer?", options: ["Exams test recall under time pressure", "Timers are fun", "It replaces sleep"], answer: 0, why: "Practise in the real conditions." },
              { q: "Showing your working helps because…", options: ["Marks are often given for the method", "It fills space", "Examiners like long answers"], answer: 0, why: "Method marks can be earned even if the final answer slips." },
            ],
            realWorld: "The same plan works for school exams, university finals and professional certificates.",
          },
        ],
        project: {
          title: "Your two-week study plan",
          brief: "Pick a real exam. List its topics, rate each one red, amber or green, and plan two weeks of 25-minute sessions with spaced reviews.",
          makes: "A two-week timetable and a red-amber-green topic list.",
          rubric: ["Every topic is listed and rated", "Red topics come first", "Reviews are spaced out", "Rest and sleep are planned too"],
        },
      },
    ],
    next: ["Note-making that works", "Reading faster with understanding", "Staying calm in exams"],
  },
  {
    id: "speaking",
    name: "Public speaking",
    icon: "🎤",
    tagline: "Speak clearly and confidently to any audience.",
    colour: ["#e85d75", "#8f2340"],
    feeds: ["wikipedia"],
    units: [
      {
        id: "speaking-1",
        title: "Speak with confidence",
        why: "Interviews, presentations, class talks and pitches: speaking well opens doors.",
        lessons: [
          {
            id: "speaking-structure",
            title: "Structure a talk",
            minutes: 8,
            learn: [
              "Open with a hook: a question, a surprising fact or a short story. Then say what you will cover.",
              "Keep the middle to about three main points, each with an example. Audiences remember threes.",
              "Close by repeating your main message and ending with a clear call to action or a memorable line.",
            ],
            examples: ["A hook for a talk on plastic: \"Raise your hand if you used plastic today.\"", "Three points for a science fair talk: the problem, what I tested, what I found."],
            check: [
              { q: "A strong opening is…", options: ["\"Um, so I'm going to talk about…\"", "A question or a surprising fact", "Reading out the title slide"], answer: 1, why: "A hook earns attention in the first seconds." },
              { q: "How many main points suit a short talk?", options: ["About three", "Ten or more", "None"], answer: 0, why: "Three is easy to follow and remember." },
            ],
            realWorld: "Conference talks, job interviews and startup pitches follow this same shape.",
          },
          {
            id: "speaking-voice",
            title: "Voice and body language",
            minutes: 7,
            learn: [
              "Speak a little slower than in conversation, and pause after key points: pauses give listeners time to think.",
              "Vary your pitch and volume so the important words stand out.",
              "Stand steady, look at different parts of the audience, and use open hand gestures. Avoid reading every word from your slides.",
            ],
            examples: ["Mark pauses in your notes with a slash: \"This changed everything. / And here's why.\"", "Record yourself on your phone and watch it once with the sound off to check your body language."],
            check: [
              { q: "Why pause after a key point?", options: ["It gives listeners time to take it in", "To fill time", "Because you forgot"], answer: 0, why: "A pause makes the point land." },
              { q: "Good eye contact means…", options: ["Looking only at your notes", "Looking around the whole audience", "Staring at one person"], answer: 1, why: "Everyone feels included." },
            ],
            realWorld: "News presenters, teachers and leaders practise these habits on purpose.",
          },
          {
            id: "speaking-nerves",
            title: "Handling nerves and questions",
            minutes: 7,
            learn: [
              "Nerves are normal: a racing heart is your body getting ready. Slow breathing, in for 4 and out for 6, calms it down.",
              "Rehearse out loud at least three times, once in front of someone. Knowing your first minute by heart makes starting easier.",
              "For questions: listen fully, repeat or rephrase the question, answer briefly, and if you don't know, say so and offer to find out.",
            ],
            examples: ["\"Good question. If I understand you, you're asking… Here's what I found.\"", "\"I don't know yet, but I'll check and send you the answer.\""],
            check: [
              { q: "A calming way to breathe is…", options: ["In for 4, out for 6", "Holding your breath", "Breathing as fast as you can"], answer: 0, why: "A longer out-breath slows the heart." },
              { q: "If you don't know an answer, it's best to…", options: ["Make something up", "Say so and offer to find out", "Ignore the question"], answer: 1, why: "Honesty keeps the audience's trust." },
            ],
            realWorld: "Even confident speakers feel nerves; they prepare and practise.",
          },
        ],
        project: {
          title: "A two-minute talk",
          brief: "Give a two-minute talk on something you care about, with a hook, three points and a strong ending, and record it.",
          makes: "A video or audio recording and your speaking notes.",
          rubric: ["A clear hook", "Three points with examples", "A steady pace with pauses", "A memorable close"],
        },
      },
    ],
    next: ["Persuasive speaking", "Interviews", "Debating"],
  },
];
