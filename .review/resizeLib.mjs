import { readFileSync, writeFileSync } from "node:fs";

export async function resizeIn(page, input, output, width) {
  const src = readFileSync(input).toString("base64");
  const { result } = await page.send("Runtime.evaluate", {
    expression: `(async () => {
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = "data:image/jpeg;base64,${src}"; });
      const scale = ${width} / img.naturalWidth;
      const c = document.createElement("canvas");
      c.width = ${width};
      c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const out = c.toDataURL("image/jpeg", 0.74);
      c.width = 1; c.height = 1;
      return out;
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  writeFileSync(output, Buffer.from(result.value.split(",")[1], "base64"));
  return output;
}
