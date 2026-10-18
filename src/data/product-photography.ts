// User-owned original photographs, reviewed against existing catalogue references.
// Drive sources and resize-only derivation: docs/original-photo-manifest.json.
//
// Product refresh: seven products now carry an approved six-view master set in
// public/images/product-refresh-source/<slug>/. Those masters are served as
// prepared, so this map only still drives the one product without a refresh set
// (the customisation service, which shows an existing piece for inspiration).
const originals: Record<string, { name: string; count: number }> = {
  pyrite: { name: "Pyrite", count: 2 },
  "tiger-eye": { name: "Tiger Eye", count: 2 },
  hematite: { name: "Hematite", count: 2 },
  amethyst: { name: "Amethyst", count: 2 },
  "green-quartz": { name: "Green Quartz", count: 2 },
  lava: { name: "Lava Stone", count: 1 },
  "dhan-yog": { name: "Dhan Yog", count: 3 },
};

// Product refresh -------------------------------------------------------------
// One folder per product, six documented views in a fixed order: the catalogue
// photograph first, then the complimentary kit, the alternate angle, the
// material detail, the on-wrist photograph, and the presentation box. Folder
// rules live in public/images/product-refresh-source/<slug>/README.txt.
const refreshNames: Record<string, string> = {
  pyrite: "Pyrite",
  "tiger-eye": "Tiger Eye",
  hematite: "Hematite",
  amethyst: "Amethyst",
  "green-quartz": "Green Quartz",
  lava: "Lava Stone",
  "dhan-yog": "Dhan Yog",
};

const refreshViews: readonly [string, (name: string) => string][] = [
  [
    "01-primary",
    (name) => `${name} bracelet resting on ivory cloth in natural light`,
  ],
  [
    "02-included-kit",
    (name) => `${name} bracelet with the complimentary ritual kit`,
  ],
  [
    "03-angle",
    (name) => `${name} bracelet from a three-quarter angle in warm sunlight`,
  ],
  ["04-detail", (name) => `${name} bracelet in closer detail`],
  ["05-on-wrist", (name) => `${name} bracelet worn on the wrist`],
  [
    "06-packaging",
    (name) => `${name} bracelet in its PASHAN presentation box`,
  ],
];

// Intrinsic sizes, read from the masters, so the gallery and cards reserve the
// right box for the one frame in each set that was shot a different shape.
const refreshSizes: Record<string, { width: number; height: number }> = {
  "hematite-02-included-kit": { width: 1097, height: 1372 },
  "green-quartz-03-angle": { width: 1448, height: 1086 },
  "green-quartz-04-detail": { width: 1121, height: 1121 },
  "dhan-yog-03-angle": { width: 1448, height: 1086 },
  "tiger-eye-06-packaging": { width: 1536, height: 1024 },
};
const REFRESH_SIZE = { width: 1122, height: 1402 };

function refreshPhotos(source: string, name: string) {
  const base = `/images/product-refresh-source/${source}/${source}`;
  const images = refreshViews.map(([view]) => `${base}-${view}.png`);
  return {
    image: images[0],
    images,
    imageAlts: refreshViews.map(([, alt]) => alt(name)),
  };
}

export function cataloguePhotos(slug: string) {
  const custom = slug === "make-your-own";
  const source = custom ? "dhan-yog" : slug;
  const refreshed = custom ? undefined : refreshNames[source];
  if (refreshed) return refreshPhotos(source, refreshed);
  const { name, count } = originals[source];
  const images = Array.from(
    { length: count },
    (_, i) => `/images/originals/${source}-${i + 1}-960.webp`,
  );
  const imageAlts = images.map((_, i) => {
    const view =
      source === "dhan-yog" && i === 2
        ? "held in a hand in sunlight"
        : source === "lava"
          ? "on green cloth in natural light"
          : "on ivory cloth in natural light";
    return custom
      ? `Composition inspiration: an existing Dhan Yog bracelet ${view}, not your finished custom design`
      : `${name} bracelet ${view}, photograph ${i + 1}`;
  });
  return { image: images[0], images, imageAlts };
}

export function originalPhotoSrcSet(src: string) {
  return src.startsWith("/images/originals/") && src.endsWith("-960.webp")
    ? `${src.replace("-960.webp", "-480.webp")} 480w, ${src} 960w`
    : undefined;
}

export function originalPhotoDimensions(src: string) {
  if (src.includes("/product-refresh-source/")) {
    const file = src.split("/").pop()?.replace(/\.png$/, "") ?? "";
    return refreshSizes[file] ?? REFRESH_SIZE;
  }
  return { width: 960, height: src.includes("pyrite-2-") ? 1280 : 1707 };
}

// The hero is a resize-only WebP of this approved master, prepared by
// scripts/prepare-hero-photo.mjs. The master stays the single source of truth.
const HERO_MASTER =
  "/images/product-refresh-source/tiger-eye/tiger-eye-01-primary.png";
const HERO_720_MASTER =
  "/images/product-refresh-source/tiger-eye/tiger-eye-01-primary.png";

/**
 * Homepage hero frame.
 *
 * Deliberately the same approved Tiger Eye photograph as the catalogue card
 * and the first gallery view: the first screen should show the object being
 * sold, not a separate campaign scene invented for it.
 */
export function heroPhoto() {
  const { imageAlts } = cataloguePhotos("tiger-eye");
  return {
    src: "/images/hero/tiger-eye-hero.webp",
    srcSet: "/images/hero/tiger-eye-hero.webp 1440w, /images/hero/tiger-eye-hero-720.webp 720w",
    sizes: "(max-width:760px) 100vw, (max-width:1100px) 54vw, 540px",
    ...originalPhotoDimensions(HERO_MASTER),
    alt: imageAlts[0],
  };
}

// Optically reviewed against the originals: similar apparent bracelet width,
// complete bead rings and shadows. Coordinates are image %, not product sizing.
const framing: Record<string, { width: number; x: number; y: number }> = {
  "pyrite-01-primary": { width: 98, x: 50, y: 50 },
  "tiger-eye-01-primary": { width: 100, x: 50, y: 50 },
  "hematite-01-primary": { width: 100, x: 50, y: 50 },
  "amethyst-01-primary": { width: 100, x: 50, y: 50 },
  "green-quartz-01-primary": { width: 100, x: 50, y: 50 },
  "lava-01-primary": { width: 100, x: 50, y: 50 },
  "dhan-yog-01-primary": { width: 100, x: 50, y: 50 },
  "pyrite-1": { width: 103, x: 51, y: 50 },
  "pyrite-2": { width: 108, x: 48, y: 62 },
  "tiger-eye-1": { width: 116, x: 50, y: 52 },
  "tiger-eye-2": { width: 116, x: 55, y: 57 },
  "hematite-1": { width: 110, x: 51, y: 54 },
  "hematite-2": { width: 117, x: 49, y: 47 },
  "amethyst-1": { width: 128, x: 49, y: 46 },
  "amethyst-2": { width: 139, x: 53, y: 52 },
  "green-quartz-1": { width: 113, x: 50, y: 59 },
  "green-quartz-2": { width: 139, x: 51, y: 47 },
  "lava-1": { width: 120, x: 52, y: 49 },
  "dhan-yog-1": { width: 116, x: 47, y: 51 },
  "dhan-yog-2": { width: 110, x: 50, y: 52 },
};

export function photoFraming(src: string) {
  const key =
    src
      .split("/")
      .pop()
      ?.replace(/-(480|960)\.webp$/, "") ?? "";
  return framing[key] ?? { width: 100, x: 50, y: 50 };
}

// Collections campaign — one editorial series, one atelier.
//
// Each frame is 1448x1086 (4:3), shot in the same room at the same camera
// distance, so a single width ladder keeps the grid consistent and the media
// box can use the native ratio without cropping a single bead. Generated by
// scripts/prepare-collections-campaign.mjs from design-references/.
const campaign: Record<string, { key: string; alt: string }> = {
  pyrite: {
    key: "pyrite",
    alt: "Pyrite bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  "tiger-eye": {
    key: "tiger-eye",
    alt: "Tiger Eye bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  hematite: {
    key: "hematite",
    alt: "Hematite bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  amethyst: {
    key: "amethyst",
    alt: "Amethyst bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  "green-quartz": {
    key: "green-quartz",
    alt: "Green Quartz bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  lava: {
    key: "lava",
    alt: "Lava Stone bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  "dhan-yog": {
    key: "dhan-yog",
    alt: "Dhan Yog five-stone bracelet resting on a travertine atelier bench in warm directional sunlight",
  },
  "make-your-own": {
    key: "make-your-own",
    alt: "Composition inspiration: an existing mixed-stone bracelet photographed in the atelier, not your finished custom design",
  },
};

const CAMPAIGN_WIDTHS = [560, 900, 1440];

/** The campaign frame for a product, or undefined when none was assigned. */
export function campaignPhoto(slug: string) {
  const entry = campaign[slug];
  if (!entry) return undefined;
  const base = `/images/collections/campaign-${entry.key}`;
  return {
    src: `${base}-900.webp`,
    srcSet: CAMPAIGN_WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(", "),
    width: 1448,
    height: 1086,
    alt: entry.alt,
  };
}

/**
 * The empty atelier room from collections-background.png, used as the
 * Collections hero band. Served at its native 1672x941 ratio so the browser
 * crops instead of stretching it.
 */
export function collectionsHeroPhoto() {
  const base = "/images/collections/collections-hero";
  return {
    src: `${base}-1400.webp`,
    srcSet: [900, 1400, 1672].map((w) => `${base}-${w}.webp ${w}w`).join(", "),
    width: 1672,
    height: 941,
    alt: "",
  };
}
