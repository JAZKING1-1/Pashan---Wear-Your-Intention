// Batch route capture for the design audit.
//   node .review/audit.mjs <tag> <width> [route names...]
import { launch, open, metrics, shotScaled, evaluate } from "./shot.mjs";

const tag = process.argv[2] || "audit";
const width = Number(process.argv[3]) || 1440;
const height = width > 1000 ? 900 : 800;

const ROUTES = [
  ["home", "/"],
  ["collections", "/collections"],
  ["collection", "/collections/tiger-eye"],
  ["product", "/products/tiger-eye"],
  ["maker", "/products/make-your-own"],
  ["rashi", "/rashi"],
  ["finder", "/find-your-bracelet"],
  ["about", "/about"],
  ["journal", "/journal"],
  ["rituals", "/rituals"],
  ["cart", "/cart"],
  ["contact", "/contact"],
];

const only = process.argv.slice(4);
const { page, kill } = await launch();
const report = [];
for (const [name, route] of ROUTES) {
  if (only.length && !only.includes(name)) continue;
  const t = Date.now();
  await open(page, route, width, height);
  const { path } = await shotScaled(page, `${tag}/${name}-${width}`, width > 1000 ? 640 : 420);
  const overflow = await evaluate(
    page,
    `(() => {
      const doc = document.documentElement;
      const bad = [];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.right > innerWidth + 2 || r.left < -2)) {
          bad.push(el.tagName.toLowerCase() + "." + (el.className && typeof el.className === "string" ? el.className.split(" ").slice(0,2).join(".") : "") + " [" + Math.round(r.left) + "," + Math.round(r.right) + "]");
        }
      }
      return JSON.stringify({ scrollW: doc.scrollWidth, innerW: innerWidth, bad: bad.slice(0, 6) });
    })()`,
  );
  const m = await metrics(page);
  report.push({ name, path, ...m, ...overflow, ms: Date.now() - t });
  console.log(name, m.h + "px", JSON.stringify(overflow), Date.now() - t + "ms");
}
await kill();
console.log(JSON.stringify(report, null, 1));
