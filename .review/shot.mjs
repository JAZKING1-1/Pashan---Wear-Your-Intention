// Throwaway review harness. Drives the Chromium already in the Playwright
// browser cache over the DevTools protocol so the real site can be rendered
// and inspected without adding a dependency to the project.
//
//   node .review/shot.mjs <route> <width> <height> <outName> [--tablet]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { findChrome } from "../scripts/lib/chrome-webp.mjs";

const BASE = process.env.REVIEW_BASE || "http://127.0.0.1:5200";
const OUT = ".review/shots";
const PORT = 9412;

export async function launch() {
  // Chromium is started once by the shell (see .review/up.mjs) and the scripts
  // attach to it; spawning it in-process proved flaky under this sandbox.
  const external = process.env.REVIEW_ATTACH === "1";
  const chrome = external ? null : findChrome();
  if (!external && !chrome) throw new Error("No Chromium found");
  const proc = external
    ? { kill() {} }
    : spawn(chrome, [
        "--headless=new",
        `--remote-debugging-port=${PORT}`,
        "--user-data-dir=" + path.resolve(".review/profile"),
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--mute-audio",
        "about:blank",
      ], { stdio: "ignore" });
  let version;
  for (let i = 0; i < 100; i++) {
    try {
      version = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) =>
        r.json(),
      );
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  if (!version) throw new Error("Chromium did not expose DevTools");
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
    } else if (msg.method) events.push(msg);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((res, rej) => {
      const mid = ++id;
      pending.set(mid, { res, rej });
      ws.send(JSON.stringify({ id: mid, method, params, sessionId }));
    });

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const page = {
    send: (m, p) => send(m, p, sessionId),
    close: () => send("Target.closeTarget", { targetId }),
  };
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  return {
    page,
    events,
    kill: async () => {
      try {
        ws.close();
      } catch {}
      proc.kill();
      await new Promise((r) => setTimeout(r, 200));
    },
  };
}

export async function open(page, route, width, height, opts = {}) {
  await page.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: Boolean(opts.mobile),
  });
  await page.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-motion", value: "no-preference" },
      ...(opts.media || []),
    ],
  });
  await page.send("Page.navigate", { url: BASE + route });
  await new Promise((r) => setTimeout(r, opts.settle ?? 2600));
  await page.send("Runtime.evaluate", {
    // Step down a viewport at a time: in-view reveals only fire for the
    // position that is actually on screen, and a single jump to the bottom
    // leaves every section in between unrevealed.
    expression: `(async () => {
      for (const img of document.querySelectorAll("img")) img.loading = "eager";
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
      const steps = Math.ceil(document.documentElement.scrollHeight / (window.innerHeight * 0.75));
      for (let i = 1; i <= steps; i++) {
        window.scrollTo(0, Math.round(i * window.innerHeight * 0.75));
        await new Promise((r) => setTimeout(r, 220));
      }
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => setTimeout(r, 600));
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 500));
    })()`,
    awaitPromise: true,
  });
  await new Promise((r) => setTimeout(r, opts.extra ?? 900));
  return metrics(page);
}

export async function shot(page, name, opts = {}) {
  mkdirSync(OUT, { recursive: true });
  const { data } = await page.send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 72,
    captureBeyondViewport: opts.full !== false,
    ...(opts.clip ? { clip: { ...opts.clip, scale: 1 } } : {}),
  });
  writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(data, "base64"));
  return `${OUT}/${name}.jpg`;
}

export async function metrics(page) {
  const { result } = await page.send("Runtime.evaluate", {
    expression:
      "JSON.stringify({w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight})",
    returnByValue: true,
  });
  return JSON.parse(result.value);
}

// Chrome scales the clip itself, so a tall page can be captured directly at a
// readable width without a second encoder.
export async function shotScaled(page, name, targetWidth = 700) {
  const { w, h } = await metrics(page);
  mkdirSync(path.dirname(`${OUT}/${name}.jpg`), { recursive: true });
  const { data } = await page.send("Page.captureScreenshot", {
    format: "jpeg",
    quality: 74,
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: w, height: h, scale: targetWidth / w },
  });
  writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(data, "base64"));
  return { path: `${OUT}/${name}.jpg`, w, h };
}

export async function evaluate(page, expression) {
  const { result, exceptionDetails } = await page.send("Runtime.evaluate", {
    expression: `(async () => { return await (${expression}); })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
  return result.value;
}

if (process.argv[1] && process.argv[1].endsWith("shot.mjs")) {
  const [route, width, height, name] = process.argv.slice(2);
  const { page, kill } = await launch();
  await open(page, route || "/", Number(width) || 1440, Number(height) || 900);
  console.log(await shot(page, name || "shot"));
  await kill();
}
