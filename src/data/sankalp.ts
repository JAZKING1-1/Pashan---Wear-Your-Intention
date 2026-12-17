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
export function numberFromDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const value = new Date(date + "T00:00:00Z");
  if (
    !Number.isFinite(value.getTime()) ||
    value.toISOString().slice(0, 10) !== date ||
    date < "1900-01-01" ||
    value.getTime() > Date.now()
  )
    return null;
  const sum = date
    .replaceAll("-", "")
    .split("")
    .reduce((total, digit) => total + Number(digit), 0);
  return 111 * (1 + ((sum - 1) % 9));
}
export const numbers = [
  [
    111,
    "Begin",
    "green-quartz",
    "Do the smallest version of the thing you keep putting off.",
  ],
  [222, "Connect", "dhan-yog", "Send the message you would love to receive."],
  [333, "Speak", "tiger-eye", "Say one thing you usually keep to yourself."],
  [444, "Focus", "hematite", "Give one task ten uninterrupted minutes."],
  [
    555,
    "Change",
    "green-quartz",
    "Make room for a new habit by letting an old one go.",
  ],
  [
    666,
    "Return",
    "amethyst",
    "Take the next minute for yourself. The rest can wait.",
  ],
  [
    777,
    "Listen",
    "amethyst",
    "Sit quietly for three breaths before you decide.",
  ],
  [888, "Build", "pyrite", "Put a little aside for something you care about."],
  [999, "Release", "lava", "Write down what the last chapter taught you."],
] as const;
export type NumberCard = (typeof numbers)[number];
