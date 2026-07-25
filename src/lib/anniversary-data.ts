// Editable content for Our Little World.
// Replace copy freely — the site reads from here.

export const ANNIVERSARY_START = new Date(Date.now() - (365 * 86400000 + 8 * 3600000 + 23 * 60000 + 4 * 1000)).toISOString();

export const CHAPTERS = [
  { id: "welcome", label: "Enter" },
  { id: "beginning", label: "Our Beginning" },
  { id: "met", label: "How We Met" },
  { id: "first", label: "First Memories" },
  { id: "adventures", label: "Our Adventures" },
  { id: "reasons", label: "365 Reasons" },
  { id: "letters", label: "Letters" },
  { id: "polaroids", label: "Cute Memories" },
  { id: "little", label: "Little Things" },
  { id: "favorites", label: "Favorite Moments" },
  { id: "future", label: "Our Future" },
  { id: "finale", label: "Finale" },
];

export const OPENING_LINES = [
  "Hi Princess.",
  "I made something…",
  "Only one person in the world was ever supposed to see this.",
  "You.",
];

export const BEGINNING = {
  title: "Our Beginning",
  quote:
    "Before I knew your name, the universe had already written you into every quiet moment I would ever have.",
};

export const HOW_WE_MET = {
  title: "How We Met",
  note:
    "It wasn't fireworks. It was quieter than that — the feeling of finally exhaling after holding my breath for years.",
  timeline: [
    { time: "The first hello", text: "A room full of people, and somehow only your voice existed." },
    { time: "The first laugh", text: "You laughed at something dumb I said. That's the exact second I was gone." },
    { time: "The first walk", text: "We walked slowly on purpose. Neither of us wanted to get there." },
    { time: "The first goodnight", text: "I stayed up rereading it. I probably still have it memorized." },
  ],
};

export const LITTLE_THINGS = [
  "Your smile",
  "Your laugh",
  "Your hugs",
  "Your kindness",
  "Your eyes",
  "Your voice",
  "The way you say my name",
  "How your hand fits in mine",
  "Your sleepy morning face",
  "The little dance you do when you're happy",
  "How you overshare your feelings at 2am",
  "The way you notice small things nobody else does",
];

export const FAVORITE_MOMENTS = [
  { quote: "You fell asleep on my shoulder and I stopped breathing so I wouldn't wake you.", caption: "That drive home." },
  { quote: "You looked at me like I was worth staying for.", caption: "The night on the rooftop." },
  { quote: "We didn't say anything for an hour. It was the loudest hour of my life.", caption: "First trip together." },
  { quote: "You kissed my forehead and rewrote every sad thing that ever happened to me.", caption: "The rainy afternoon." },
];

export const LETTERS = [
  {
    title: "To the girl who saved my year",
    body: `Princess,

If you're reading this, it means I built the whole thing and didn't chicken out. Progress.

I don't know how to say the big things out loud without shaking, so I'm writing them where you can read them slowly.

Thank you for being soft with me when I forgot how to be soft with myself. Thank you for laughing at my worst jokes like they were my best. Thank you for staying — again, and again, and again.

I love you in the ordinary hours the most.

— Yours, always.`,
  },
  {
    title: "A promise, sealed",
    body: `You once asked me what forever looked like.

It looks like your coffee cup next to mine. It looks like the socks you steal. It looks like arguing about the thermostat and still choosing the same bed.

I promise you the boring, beautiful forever. All of it.`,
  },
];

export const FUTURE_MESSAGE = {
  title: "Our Future",
  body:
    "There is a version of us in every year that hasn't happened yet. I've met all of them in my head. They're all still holding your hand.",
};

export const FINALE = [
  "One year ago…",
  "I found someone I never want to lose.",
  "Thank you for every laugh.",
  "Every hug.",
  "Every memory.",
  "Every I love you.",
  "This was only our first chapter.",
  "I cannot wait to spend the rest of the story with you.",
  "Happy One Year Princess ❤️",
];

// 365 reasons — first 30 are custom, rest are gently generated.
const SEED_REASONS = [
  "You make ordinary days feel like scenes from a movie.",
  "You laugh with your whole body.",
  "You remember the tiny things I mention once.",
  "You dance in the kitchen when you think no one is watching.",
  "You forgive me before I finish apologizing.",
  "You believe in me louder than I believe in myself.",
  "You make silence feel safe.",
  "You cry at the same commercials I do.",
  "You send me songs that are secretly about us.",
  "You steal my hoodie and wear it better.",
  "You text me pictures of dogs like it's urgent news.",
  "You take care of everyone and pretend it costs you nothing.",
  "You are the first person I want to tell everything to.",
  "You make me want to be softer, braver, kinder.",
  "You look at me like I'm home.",
  "You memorize my coffee order without trying.",
  "You are stubborn about the things that matter.",
  "You are gentle about the things that hurt.",
  "You made me a better listener.",
  "You made me a better sleeper.",
  "You made me a better man.",
  "You make me laugh until my stomach hurts.",
  "You make me feel wanted, not just loved.",
  "You are extremely bad at pretending to be angry at me.",
  "You hold my hand in your sleep.",
  "You survive on chaos and iced coffee and it is inspiring.",
  "You collect little joys like they're rare coins.",
  "You made forever sound like a promise, not a threat.",
  "You are the reason my headphones are always full of love songs now.",
  "You are the softest place I have ever landed.",
];

export function get365Reasons(): string[] {
  const out: string[] = [];
  for (let i = 0; i < 365; i++) {
    out.push(SEED_REASONS[i % SEED_REASONS.length]);
  }
  return out;
}
