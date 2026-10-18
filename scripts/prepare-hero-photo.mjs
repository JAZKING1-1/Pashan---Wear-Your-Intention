// Homepage hero photography — asset preparation only.
//
// Re-encodes the approved Tiger Eye product master (the same frame the
// catalogue card and the first gallery view use) as one display-sized WebP.
// Resize and re-encode only: no crop, no retouch, no colour change. The PNG
// master in public/images/product-refresh-source/ stays untouched.
//
//   node scripts/prepare-hero-photo.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { encodeWebp, findChrome } from "./lib/chrome-webp.mjs";

const root = process.cwd();
const chrome = findChrome(root);
if (!chrome) {
  console.error("No Chromium found. Set CHROME_PATH and run again.");
  process.exit(1);
}

const source = path.join(
  root,
  "public/images/product-refresh-source/tiger-eye/tiger-eye-01-primary.png",
);
const output = path.join(root, "public/images/hero");
mkdirSync(output, { recursive: true });

// Two display sizes: a comfortable desktop master and a smaller 720px file
// for constrained views and low-bandwidth clients. Resize and re-encode only.
const images = encodeWebp(chrome, source, {
  widths: [1122, 720],
  quality: 0.86,
  root,
});

const target = path.join(output, "tiger-eye-hero.webp");
const target720 = path.join(output, "tiger-eye-hero-720.webp");
writeFileSync(target, images[0].buffer);
writeFileSync(target720, images[1].buffer);
console.log(
  `Wrote ${path.relative(root, target)} — ${images[0].width}x${images[0].height}, ${Math.round(
    images[0].buffer.length / 1024,
  )} KB`,
);
console.log(
  `Wrote ${path.relative(root, target720)} — ${images[1].width}x${images[1].height}, ${Math.round(
    images[1].buffer.length / 1024,
  )} KB`,
);
