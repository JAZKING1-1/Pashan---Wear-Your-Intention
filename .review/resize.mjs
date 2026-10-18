// Downscales a screenshot with Chromium's canvas so full-page shots can be
// reviewed at a readable size without adding an image dependency.
//   node .review/resize.mjs <in.jpg> <out.jpg> <width>
import { readFileSync, writeFileSync } from "node:fs";
import { launch } from "./shot.mjs";

const [input, output, widthArg] = process.argv.slice(2);
const width = Number(widthArg) || 720;
const src = readFileSync(input).toString("base64");
const { page, kill } = await launch();
await page.send("Page.navigate", {
  url: "data:text/html,<body style='margin:0'><canvas id=c></canvas>",
});
const { result } = await page.send("Runtime.evaluate", {
  expression: `(async () => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = "data:image/jpeg;base64,${src}"; });
    const scale = ${width} / img.naturalWidth;
    const c = document.getElementById("c");
    c.width = ${width};
    c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.74);
  })()`,
  awaitPromise: true,
  returnByValue: true,
});
writeFileSync(output, Buffer.from(result.value.split(",")[1], "base64"));
await kill();
console.log(output, result.value.length);
