import { stories, mulankNotes } from "@/data/sankalp";
import { collections, type Collection } from "@/data/products";
import { rashiCatalogue } from "@/data/rashi-catalogue";

const aliases: Record<string, string[]> = {
  "tiger-eye": [
    "tiger eye",
    "tiger's eye",
    "tigereye",
    "first day",
    "first job",
    "interview",
    "courage",
    "नौकरी",
  ],
  "green-quartz": [
    "green quartz",
    "new habit",
    "fresh start",
    "growth",
    "new beginning",
  ],
  "dhan-yog": [
    "dhan yog",
    "dhanyog",
    "balance",
    "commitment",
    "shared goal",
    "धन योग",
  ],
  "make-your-own": ["custom", "custom bracelet", "make your own", "builder"],
  pyrite: [
    "abundance",
    "prosperity",
    "first salary",
    "savings",
    "money goal",
    "पाइराइट",
  ],
  hematite: ["focus", "grounding", "study", "exam", "concentration"],
  amethyst: [
    "stillness",
    "calm",
    "morning",
    "meditation",
    "mindfulness",
    "ध्यान",
  ],
  lava: ["lava stone", "resilience", "restart", "begin again"],
};

export const normalizeSearch = (value: string) =>
  value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/[‘’`]/g, "'")
    .replace(/[‐‑‒–—−]/g, "-")
    .replace(/[^\p{L}\p{M}\p{N}' -]+/gu, " ")
    .replace(/[-']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export interface SearchResult {
  product: Collection;
  score: number;
}

const fieldsFor = (product: Collection) => ({
  names: [
    product.title,
    product.stone,
    product.name,
    ...(aliases[product.slug] ?? []),
    ...mulankNotes
      .filter((row) => row[2] === product.slug)
      .flatMap(([n]) => ["mulank " + n, "moolank " + n, "birth number " + n]),
  ].map(normalizeSearch),
  stone: normalizeSearch(product.stone),
  qualities: product.qualities.map(normalizeSearch),
  broad: normalizeSearch(
    [
      product.subtitle,
      product.intention,
      product.story,
      stories[product.slug]?.occasion,
      stories[product.slug]?.word,
      product.isCustom
        ? ""
        : "gemstone bracelet gift gifting cleansing ritual kit ganga jal gangajal har ki pauri haridwar dhoop sankalp 100 ml गंगाजल",
    ].join(" "),
  ),
});

export const searchCatalogue = (rawQuery: string): SearchResult[] => {
  const query = normalizeSearch(rawQuery);
  if (!query) return [];
  const tokens = query.split(" ");
  return collections
    .map((product) => {
      const fields = fieldsFor(product);
      let score = 0;
      if (fields.names.includes(query)) score = 100;
      else if (fields.names.some((value) => value.startsWith(query)))
        score = 80;
      else if (fields.stone.includes(query)) score = 65;
      else if (fields.qualities.some((value) => value.includes(query)))
        score = 50;
      else if (
        tokens.every((token) =>
          [...fields.names, ...fields.qualities, fields.broad].some((value) =>
            value.includes(token),
          ),
        )
      )
        score = 25;
      return { product, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.product.title.localeCompare(b.product.title),
    );
};

export const exploreProducts = collections
  .filter((product) => !product.isCustom)
  .slice(0, 5);

export const searchRashiCatalogue = (rawQuery: string) => {
  const query = normalizeSearch(rawQuery);
  if (!query) return [];
  const tokens = query.split(" ");
  return rashiCatalogue.filter((product) => {
    const text = normalizeSearch(
      [
        product.title,
        product.hindi,
        "rashi zodiac rakhi",
        product.intention,
      ].join(" "),
    );
    return tokens.every((token) => text.includes(token));
  });
};
