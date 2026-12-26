/**
 * More questions for the subject lessons, so every lesson checks at least four things and every subject has a
 * full Speed Round. Each question tests what its own lesson teaches (its idea and worked examples).
 */
import type { SubjectQuestion } from "./subjects";

export const MORE_CHECKS: Record<string, SubjectQuestion[]> = {
  "money-budget": [
    { q: "Your income is ₹40,000 a month. Using 50/30/20, about how much goes to needs?", options: ["₹20,000", "₹8,000", "₹12,000", "₹30,000"], answer: 0, why: "Needs are about half: half of ₹40,000 is ₹20,000." },
  ],
  "money-compound": [
    { q: "Two friends save the same amount each month. Who usually ends up with more?", options: ["They always end up with the same", "The one who starts ten years earlier", "The one who saves only in the last five years"], answer: 1, why: "Time matters more than the amount: money saved earlier has longer to compound." },
  ],
  "money-inflation": [
    { q: "Prices rise 5% this year. What does ₹100 buy now?", options: ["More than it did a year ago", "Exactly the same as a year ago", "About what ₹95 bought a year ago"], answer: 2, why: "With 5% inflation, ₹100 buys about what ₹95 bought a year earlier." },
    { q: "Why do people invest for long-term goals instead of keeping only cash?", options: ["Cash loses buying power when inflation is higher than its interest", "Cash always earns the most interest", "Investing removes every risk"], answer: 0, why: "Cash kept while prices rise faster than its interest loses value." },
  ],
  "business-problem": [
    { q: "Which of these is a value proposition?", options: ["Our app has lots of colours", "For students who forget deadlines, a reminder app that texts the day before, unlike paper diaries", "We are the best app in the world"], answer: 1, why: "A value proposition says who it is for, their problem, the benefit and what it beats." },
    { q: "Where does a great business start?", options: ["A clever logo", "The lowest price in town", "A real problem for real people"], answer: 2, why: "Great businesses solve a real problem for real people." },
  ],
  "business-breakeven": [
    { q: "Price ₹100, variable cost ₹60. What is the contribution per item?", options: ["₹160", "₹100", "₹40", "₹60"], answer: 2, why: "Contribution = price − variable cost = 100 − 60 = ₹40." },
    { q: "Which of these lowers the break-even point?", options: ["Using costlier packaging", "Raising the price", "Paying higher rent"], answer: 1, why: "A higher price raises the contribution, so fewer sales cover the fixed costs." },
  ],
  "business-pitch": [
    { q: "About how long should a pitch take?", options: ["About an hour", "As long as possible", "About a minute"], answer: 2, why: "A pitch explains your business in about a minute." },
    { q: "Which is evidence you can show in a pitch?", options: ["40 customers have already paid", "Our idea is amazing", "We work very hard"], answer: 0, why: "Early sales are evidence; adjectives are not." },
    { q: "Which belongs in a pitch?", options: ["A long list of adjectives", "How the business makes money", "Your favourite film"], answer: 1, why: "A pitch covers the problem, the solution, who it is for, how it makes money and what you need." },
  ],
  "space-planets": [
    { q: "Which of these planets is rocky?", options: ["Saturn", "Neptune", "Jupiter", "Mars"], answer: 3, why: "Mercury, Venus, Earth and Mars are the rocky planets." },
    { q: "On Mars you would weigh about…", options: ["38% of your Earth weight", "Twice your Earth weight", "Exactly your Earth weight"], answer: 0, why: "Mars's gravity is about 38% of Earth's." },
  ],
  "space-light": [
    { q: "About how fast does light travel?", options: ["3,000 km every hour", "300,000 km every second", "300 km every second"], answer: 1, why: "Light travels about 300,000 km every second." },
    { q: "How long does light from the Moon take to reach Earth?", options: ["About 8 minutes", "About an hour", "About 1.3 seconds"], answer: 2, why: "Moonlight takes about 1.3 seconds; sunlight about 8 minutes 20 seconds." },
  ],
  "space-explore": [
    { q: "How fast must a satellite travel to stay in orbit around Earth?", options: ["About 7.8 km every second", "About 7.8 km every hour", "About 78 m every second"], answer: 0, why: "A satellite in low Earth orbit travels about 7.8 km every second." },
    { q: "Why do telescopes like James Webb let us look back in time?", options: ["They travel faster than light", "Light from far galaxies took billions of years to reach us", "They have built-in clocks"], answer: 1, why: "We see far galaxies as they were when their light set out." },
    { q: "Where did India's Chandrayaan-3 land in 2023?", options: ["Near the Moon's north pole", "On Mars", "Near the Moon's south pole"], answer: 2, why: "ISRO landed Chandrayaan-3 near the Moon's south pole in 2023." },
  ],
  "oceans-zones": [
    { q: "How deep is the sunlight zone?", options: ["0 to 200 m", "200 to 1,000 m", "Down to 11 km"], answer: 0, why: "The sunlight zone is the top 200 m." },
    { q: "What is the deepest known point in the ocean?", options: ["The Bay of Bengal", "The Challenger Deep in the Mariana Trench", "The twilight zone"], answer: 1, why: "The Challenger Deep is nearly 11 km down." },
  ],
  "oceans-pressure": [
    { q: "A diver at 30 m feels about how many atmospheres?", options: ["3", "30", "4"], answer: 2, why: "1 atmosphere from the air plus 3 from 30 m of water." },
    { q: "At 4,000 m deep, the pressure is about…", options: ["400 times the surface pressure", "4 times the surface pressure", "The same as at the surface"], answer: 0, why: "Each 10 m adds about one atmosphere, so 4,000 m adds about 400." },
    { q: "Why do deep-sea submarines have thick, rounded hulls?", options: ["To keep sunlight out", "To withstand the huge water pressure", "To go faster"], answer: 1, why: "Deep water presses very hard on every side." },
  ],
  "oceans-care": [
    { q: "What is making ocean water more acidic?", options: ["Salt from rivers", "Glowing deep-sea animals", "It absorbs carbon dioxide"], answer: 2, why: "Oceans absorb carbon dioxide, which makes the water more acidic." },
    { q: "Coral bleaching happens when…", options: ["The water gets too warm for corals' algae partners", "The water gets too cold", "There are too many fish"], answer: 0, why: "Too-warm water drives out the algae that live with corals." },
    { q: "Which problem can people reduce with better rules and habits?", options: ["The ocean's tides", "Plastic pollution and overfishing", "The depth of the Mariana Trench"], answer: 1, why: "Plastic, overfishing and pollution can be reduced by people." },
  ],
  "body-heart": [
    { q: "About how many times a minute does an adult heart beat at rest?", options: ["10 to 20", "200 to 300", "60 to 100"], answer: 2, why: "An adult heart at rest beats roughly 60 to 100 times a minute." },
    { q: "Why can a fit person's heart beat slower at rest?", options: ["It pumps more blood with each beat", "Fit people need no oxygen", "The heart gets smaller"], answer: 0, why: "A fit heart pumps more with each beat, so it needs fewer beats." },
  ],
  "body-breath": [
    { q: "What moves down when you breathe in?", options: ["The stomach", "The diaphragm", "The heart"], answer: 1, why: "The diaphragm moves down and air fills the lungs." },
    { q: "Which gas do you breathe out?", options: ["Helium", "Pure oxygen", "Carbon dioxide"], answer: 2, why: "Carbon dioxide passes from the blood into the air sacs and is breathed out." },
    { q: "What damages the lungs' tiny air sacs?", options: ["Smoke and polluted air", "Slow breathing", "Drinking water"], answer: 0, why: "Smoke and polluted air damage the delicate alveoli." },
  ],
  "body-brain": [
    { q: "About how many nerve cells does the human brain have?", options: ["About 86 million", "About 86 billion", "About 86 thousand"], answer: 1, why: "The brain has about 86 billion nerve cells." },
    { q: "How many hours of sleep do most adults need?", options: ["3 to 4", "12 to 14", "7 to 9"], answer: 2, why: "Most adults need 7 to 9 hours; most teenagers 8 to 10." },
    { q: "Which way of practising works better?", options: ["A little every day", "One long session the night before", "Re-reading notes once"], answer: 0, why: "Spaced practice beats one long session before a test." },
  ],
  "climate-greenhouse": [
    { q: "About how much warmer was Earth than in the late 1800s, according to the IPCC in 2021?", options: ["About 0.01 °C", "About 1.1 °C", "About 11 °C"], answer: 1, why: "The IPCC found Earth about 1.1 °C warmer than in the late 1800s." },
    { q: "Which human activity adds the most extra CO₂?", options: ["Planting trees", "Using solar panels", "Burning coal, oil and gas"], answer: 2, why: "Burning fossil fuels thickens the greenhouse blanket." },
  ],
  "climate-footprint": [
    { q: "What does a carbon footprint add up?", options: ["The greenhouse gases from the things we do", "The steps you walk each day", "The trees in your town"], answer: 0, why: "It adds up emissions from travel, electricity, food and goods." },
    { q: "Which lowers the footprint of your electricity?", options: ["Running a second fridge", "Efficient appliances or solar power", "Leaving lights on all night"], answer: 1, why: "Efficient appliances and solar power cut electricity emissions." },
    { q: "Which food habit lowers your footprint?", options: ["Throwing away leftovers", "Buying more than you need", "Wasting less and eating more plants"], answer: 2, why: "Less waste and more plants are the big food changes." },
  ],
  "technology-binary": [
    { q: "What is 13 in binary?", options: ["1011", "1110", "0111", "1101"], answer: 3, why: "13 = 8 + 4 + 1, so 1101." },
    { q: "How many different values can one byte store?", options: ["256", "8", "100", "1,024"], answer: 0, why: "Eight bits give 2⁸ = 256 values." },
  ],
  "technology-ai": [
    { q: "What is bias in AI?", options: ["A faster computer chip", "A setting that makes AI always right", "Unfairness copied from the examples it learnt from"], answer: 2, why: "AI can copy unfairness hidden in its examples." },
    { q: "How does a spam filter learn?", options: ["From emails people marked as spam", "From a rule list that never changes", "By guessing at random"], answer: 0, why: "Spam filters learn patterns from emails people labelled." },
  ],
  "technology-safety": [
    { q: "What is phishing?", options: ["A kind of antivirus", "A message pretending to be someone you trust, to get your details", "A safe way to share passwords"], answer: 1, why: "Phishing messages pretend to be someone you trust." },
    { q: "Which makes your account harder to break into?", options: ["Using one short password everywhere", "Sharing one-time codes with friends", "Turning on two-step sign-in"], answer: 2, why: "Two-step sign-in adds a second lock." },
    { q: "Before clicking a link in a message, you should…", options: ["Check the sender and the link", "Click quickly before it expires", "Forward it to everyone"], answer: 0, why: "Check who sent it and where the link really goes." },
  ],
  "civics-powers": [
    { q: "Which branch interprets the laws?", options: ["The executive", "The judiciary (the courts)", "The legislature"], answer: 1, why: "The courts interpret laws and can strike down unconstitutional ones." },
    { q: "Who carries out the laws?", options: ["The courts", "Newspapers", "The executive: the government and ministers"], answer: 2, why: "The executive puts laws into action." },
  ],
  "civics-rights": [
    { q: "How many articles does the Universal Declaration of Human Rights have?", options: ["30", "10", "100"], answer: 0, why: "It has 30 articles." },
    { q: "Article 26 of the Universal Declaration says everyone has the right to…", options: ["A job in government", "Education", "A car"], answer: 1, why: "Article 26 is the right to education." },
    { q: "Rights come with duties, such as…", options: ["Ignoring laws you dislike", "Never voting", "Respecting other people's rights"], answer: 2, why: "Rights come with respecting others' rights and following fair laws." },
  ],
  "thinking-fair-test": [
    { q: "Why repeat a test several times?", options: ["One result can be luck", "To make it take longer", "Repeating changes the answer"], answer: 0, why: "Repeats show whether a result is real or chance." },
    { q: "Testing fertilisers fairly, what must stay the same?", options: ["Only the fertiliser", "The plant, pot, water and light", "Nothing at all"], answer: 1, why: "Only the fertiliser changes; everything else stays the same." },
    { q: "The one thing you change in a fair test is called the…", options: ["Conclusion", "Result", "Variable"], answer: 2, why: "The thing you change is the variable." },
  ],
  "thinking-chance": [
    { q: "What is the probability of something impossible?", options: ["0", "1", "1/2"], answer: 0, why: "Probability runs from 0 (impossible) to 1 (certain)." },
    { q: "What is the probability of rolling a six on a fair die?", options: ["1/3", "1/6", "1/2"], answer: 1, why: "One six out of six equally likely faces." },
  ],
  "thinking-facts": [
    { q: "A forwarded message claims a miracle cure. What should you do first?", options: ["Forward it to everyone", "Believe it because many people shared it", "Check a health ministry or WHO page"], answer: 2, why: "Look for reliable sources before believing or sharing." },
    { q: "Why be careful with posts that make you very angry or excited?", options: ["That is how rumours spread", "They are always true", "Strong feelings prove a claim"], answer: 0, why: "Posts built on strong feelings spread fast, true or not." },
    { q: "When checking a claim, look for…", options: ["The most dramatic headline", "The original source and its date", "The number of likes"], answer: 1, why: "Find the original source and check the date." },
  ],
  "maths-percent": [
    { q: "You score 45 out of 60. What percentage is that?", options: ["45%", "60%", "80%", "75%"], answer: 3, why: "45 ÷ 60 × 100 = 75%." },
  ],
  "maths-ratio": [
    { q: "If 3 notebooks cost ₹120, what do 5 cost?", options: ["₹200", "₹180", "₹240", "₹150"], answer: 0, why: "One notebook costs ₹40, so 5 cost ₹200." },
  ],
  "maths-chance": [
    { q: "A fair die is rolled. What is the probability of an even number?", options: ["2/3", "1/2", "1/6", "1/3"], answer: 1, why: "3 even faces (2, 4, 6) out of 6 = 1/2." },
  ],
  "physics-motion": [
    { q: "A train covers 150 km in 3 hours. Its average speed is…", options: ["153 km/h", "30 km/h", "50 km/h", "450 km/h"], answer: 2, why: "Speed = distance ÷ time = 150 ÷ 3 = 50 km/h." },
  ],
  "physics-forces": [
    { q: "An unbalanced force of 12 N pushes a 4 kg trolley. Its acceleration is…", options: ["48 m/s²", "16 m/s²", "8 m/s²", "3 m/s²"], answer: 3, why: "a = F ÷ m = 12 ÷ 4 = 3 m/s²." },
  ],
  "physics-electricity": [
    { q: "A 2 kW heater runs for 2 hours. How much energy does it use?", options: ["4 kWh", "1 kWh", "2,000 kWh", "1,000 kWh"], answer: 0, why: "Energy = power × time = 2 kW × 2 h = 4 kWh." },
  ],
  "chemistry-atoms": [
    { q: "How many elements are known?", options: ["36", "118", "92", "1,000"], answer: 1, why: "118 elements are known, arranged in the periodic table." },
  ],
  "chemistry-acids": [
    { q: "Which colour does an acid turn blue litmus paper?", options: ["Green", "It stays the same", "Red", "Blue"], answer: 2, why: "Acids turn blue litmus red; bases turn red litmus blue." },
  ],
  "chemistry-reactions": [
    { q: "In CH₄ + 2O₂ → CO₂ + 2H₂O, how many hydrogen atoms are on each side?", options: ["2", "6", "8", "4"], answer: 3, why: "CH₄ has 4 hydrogen atoms; 2H₂O also has 4." },
  ],
  "history-sources": [
    { q: "Which is a secondary source about the Mughals?", options: ["A coin made in Akbar's reign", "A painting made at Akbar's court", "A school textbook written today"], answer: 2, why: "Secondary sources are later accounts, like textbooks." },
    { q: "What should a historian ask about any source?", options: ["Who made it, why, and what it might leave out", "Only how old it looks", "Whether it is long"], answer: 0, why: "Every source has an author, a purpose and an audience." },
  ],
  "history-industrial": [
    { q: "Who greatly improved the steam engine?", options: ["Thomas Edison", "James Watt", "Isaac Newton"], answer: 1, why: "James Watt's improvements made steam power practical for factories." },
  ],
  "history-independence": [
    { q: "When did the Constitution of India come into force?", options: ["15 August 1947", "2 October 1869", "26 November 1885", "26 January 1950"], answer: 3, why: "26 January 1950, now celebrated as Republic Day." },
  ],
  "study-memory": [
    { q: "Who first measured the forgetting curve?", options: ["Hermann Ebbinghaus", "Albert Einstein", "Charles Darwin"], answer: 0, why: "Hermann Ebbinghaus measured it in the 1880s." },
    { q: "Why do flashcards work?", options: ["They let you re-read without thinking", "They make you recall the answer before you see it", "They are colourful"], answer: 1, why: "Flashcards force active recall." },
  ],
  "study-focus": [
    { q: "Why is doing one task at a time faster overall?", options: ["Multitasking is always faster", "Breaks are never needed", "Switching tasks costs time and attention"], answer: 2, why: "Every switch costs time and attention." },
    { q: "In the Pomodoro method, after four focus rounds you take…", options: ["A longer break", "No break", "Four more rounds straight away"], answer: 0, why: "25 minutes of focus, 5 minutes off, and a longer break after four rounds." },
  ],
  "study-exams": [
    { q: "In the exam, which questions should you do first?", options: ["Only the last page", "The ones you know", "The hardest ones"], answer: 1, why: "Do the questions you know first, then come back to the rest." },
  ],
  "speaking-structure": [
    { q: "Which is a strong hook?", options: ["\"Hello. My talk is about plastic. Slide one.\"", "\"Sorry, I'm not very prepared.\"", "\"Raise your hand if you used plastic today.\""], answer: 2, why: "A hook is a question, a surprising fact or a short story." },
    { q: "How should you close a talk?", options: ["Repeat your main message and end with a call to action", "Say \"that's it\" and walk off", "Add three new points"], answer: 0, why: "Close with your main message and a clear call to action." },
  ],
  "speaking-voice": [
    { q: "Compared with normal conversation, you should speak…", options: ["In one flat tone", "A little slower", "Much faster"], answer: 1, why: "Speak a little slower and pause after key points." },
    { q: "How can you check your body language?", options: ["Read every word from your slides", "Look only at the floor", "Record yourself and watch once with the sound off"], answer: 2, why: "Watching without sound shows your posture and gestures." },
  ],
  "speaking-nerves": [
    { q: "How often should you rehearse out loud?", options: ["At least three times, once in front of someone", "Never; improvising is better", "Once, silently in your head"], answer: 0, why: "Rehearse out loud at least three times, once with a listener." },
    { q: "When someone asks a question, what do you do first?", options: ["Ignore it", "Listen fully, then repeat or rephrase it", "Start answering before they finish"], answer: 1, why: "Listen fully and rephrase it, then answer briefly." },
  ],
  "biology-cells": [
    { q: "Which cells have no nucleus, leaving more room to carry oxygen?", options: ["Onion skin cells", "Nerve cells", "Red blood cells"], answer: 2, why: "Red blood cells lose their nucleus to carry more oxygen." },
  ],
  "biology-photosynthesis": [
    { q: "Which gas do plants give out in photosynthesis?", options: ["Oxygen", "Carbon dioxide", "Nitrogen"], answer: 0, why: "Photosynthesis takes in carbon dioxide and gives out oxygen." },
  ],
  "biology-genes": [
    { q: "Different versions of the same gene are called…", options: ["Cells", "Alleles", "Chromosomes"], answer: 1, why: "Versions of a gene are alleles." },
  ],
  "economics-scarcity": [
    { q: "A tax on sugary drinks is an example of…", options: ["Opportunity cost", "Inflation", "An incentive"], answer: 2, why: "A tax is a cost that changes what people choose." },
    { q: "You spend two hours gaming instead of revising. The opportunity cost is…", options: ["The two hours of revision you gave up", "Only the price of the game", "Nothing, because gaming is free"], answer: 0, why: "Opportunity cost is the next best thing you give up." },
  ],
  "economics-supply": [
    { q: "Umbrella prices rise in the monsoon because…", options: ["Demand falls", "Demand rises", "Supply rises"], answer: 1, why: "More people want umbrellas, so the price tends to rise." },
  ],
  "economics-gdp": [
    { q: "Real GDP rises from 100 to 107 units. How much did the economy grow?", options: ["70%", "7%", "107%", "0.7%"], answer: 1, why: "(107 − 100) ÷ 100 = 7%." },
  ],
  "geography-maps": [
    { q: "Longitude measures how far a place is…", options: ["East or west of the Prime Meridian", "North or south of the Equator", "Above sea level"], answer: 0, why: "Longitude runs 0° to 180° east or west of Greenwich." },
  ],
  "geography-climate": [
    { q: "Weather is…", options: ["The height of a place", "The day-to-day state of the air", "The average pattern over 30 years"], answer: 1, why: "Weather is day to day; climate is the long-term average." },
  ],
  "geography-people": [
    { q: "Which is a push factor for leaving a village?", options: ["A city's good colleges", "A city's new jobs", "A shortage of jobs"], answer: 2, why: "Push factors drive people away; pull factors draw them in." },
  ],
  "art-colour": [
    { q: "Which pair is complementary?", options: ["Blue and orange", "Blue and green", "Red and orange"], answer: 0, why: "Complementary colours sit opposite each other on the wheel." },
    { q: "How should an accent colour be used?", options: ["Never", "Sparingly", "On everything"], answer: 1, why: "One accent, used sparingly, draws the eye." },
  ],
  "art-composition": [
    { q: "Where do photographers often put the horizon?", options: ["Exactly in the middle", "Along the very bottom edge", "On a third line"], answer: 2, why: "The rule of thirds puts key lines on the grid lines." },
    { q: "On a poster, which text is usually largest?", options: ["The title", "The date", "The small print"], answer: 0, why: "The focal point comes first, then the next thing, then the details." },
  ],
  "art-drawing": [
    { q: "Which simple shape is a cup built on?", options: ["A cube", "A cylinder", "A cone"], answer: 1, why: "A cup is a cylinder with an ellipse on top." },
    { q: "What should you decide before shading?", options: ["The colour of the frame", "The size of the paper", "Where the light comes from"], answer: 2, why: "Light direction decides which sides go darker." },
  ],
};
