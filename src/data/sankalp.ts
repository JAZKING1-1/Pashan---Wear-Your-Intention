import { collections, type Collection } from "./products";
export function purchaseLine(p: Collection) {
  return {
    slug: p.slug,
    stone: p.stone,
    name: p.title,
    price: p.price,
    image: p.image,
  };
}
export const stories: Record<
  string,
  {
    word: string;
    occasion: string;
    note: string;
    practice: string;
    look: string;
  }
> = {
  amethyst: {
    word: "Stillness",
    occasion: "Before the first scroll",
    note: "I get the first minute of my day.",
    practice:
      "Leave your phone face down. Slide on your bracelet, take three slow breaths and choose one thing you want to make time for.",
    look: "Plum and violet beads with lighter, translucent patches.",
  },
  "tiger-eye": {
    word: "Courage",
    occasion: "For the first day",
    note: "I earned my place here.",
    practice:
      "Before a meeting, touch one bead and say your opening line to yourself. Let that be the first thing you say when you walk in.",
    look: "Honey and deep brown bands that shift as you turn your wrist.",
  },
  pyrite: {
    word: "Prosperity",
    occasion: "When the salary lands",
    note: "I put something aside for my future.",
    practice:
      "Give your saving goal a name. Each payday, let the glint on your wrist remind you to make one transfer towards it.",
    look: "Little flashes of brass gold across a metallic, speckled surface.",
  },
  "dhan-yog": {
    word: "Commitment",
    occasion: "From someday to a date",
    note: "I make a plan and keep it.",
    practice:
      "Choose a goal you share with someone. Pick one small step together and put a date next to it before you put on your bracelet.",
    look: "A rhythm of green, honey, striped brown and metallic beads.",
  },
  hematite: {
    word: "Focus",
    occasion: "At the start of a study session",
    note: "One thing gets my full attention.",
    practice:
      "Choose the page you want to finish. Set a short timer, silence notifications and begin with just that page.",
    look: "Smooth, reflective graphite beads with a dark silver sheen.",
  },
  "green-quartz": {
    word: "Growth",
    occasion: "The first week of a new habit",
    note: "I can start small and still grow.",
    practice:
      "Choose a two-minute version of your new habit. Each time you put on the bracelet, decide when you will do it today.",
    look: "Leaf-green beads that catch the light around their edges.",
  },
  lava: {
    word: "Resilience",
    occasion: "On the way home",
    note: "I can begin again tomorrow.",
    practice:
      "As you finish your day, feel the texture of a bead. Name one thing you learned and one thing you want to leave at work.",
    look: "Deep charcoal beads with naturally irregular, porous surfaces.",
  },
};
export const pieces = Object.keys(stories).map((slug) =>
  collections.find((p) => p.slug === slug)!,
);
export const kitText =
  "100 ml of Ganga Jal from Har Ki Pauri, Haridwar, dhoop cones and a ritual card.";
export const setImage = (slug: string) => "/images/sets/" + slug + ".webp";
export const wristImage = (slug: string) =>
  "/images/sets/" + slug + "-wrist.webp";
export const site = "https://pashan-wear-your-intention.onrender.com";

// These pairings describe the Pashan collection. They are editorial, not a horoscope.
export const mulankNotes = [
  [
    1,
    "Begin",
    "tiger-eye",
    "On the first day, say your opening line before you talk yourself out of it.",
  ],
  [
    2,
    "Listen",
    "amethyst",
    "Leave a pause after a question, long enough to hear the whole answer.",
  ],
  [
    3,
    "Create",
    "green-quartz",
    "Give a new idea ten minutes before you decide where it might go.",
  ],
  [
    4,
    "Focus",
    "hematite",
    "Choose one thing to finish before you open the next tab.",
  ],
  [
    5,
    "Explore",
    "green-quartz",
    "Try a different route through a familiar part of your day.",
  ],
  [
    6,
    "Connect",
    "dhan-yog",
    "Pick a small promise you can keep for someone you care about.",
  ],
  [
    7,
    "Reflect",
    "amethyst",
    "Give yourself one quiet minute before your first scroll.",
  ],
  [
    8,
    "Build",
    "pyrite",
    "Name a goal and set something aside for it this week.",
  ],
  [
    9,
    "Let go",
    "lava",
    "Write down what you learned, then give yourself permission to begin again.",
  ],
] as const;
export function mulank(day: number) {
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;
  return mulankNotes[(day - 1) % 9];
}

export const giftNotes: Record<string, [string, string]> = {
  amethyst: [
    "For a busy friend",
    "I hope your mornings feel a little more yours.",
  ],
  "tiger-eye": [
    "The first day at work",
    "You earned that seat. Take up space.",
  ],
  pyrite: [
    "Their first payday",
    "Here’s to the first of many things you’ll build.",
  ],
  "dhan-yog": ["A plan you share", "I’m in. Let’s put a date on that dream."],
  hematite: [
    "An exam coming up",
    "One page at a time. I’ve seen how hard you’ve worked.",
  ],
  "green-quartz": [
    "A new city",
    "Here’s to the first place that starts to feel like yours.",
  ],
  lava: ["A difficult week", "I’m here for the ordinary days, too."],
};
