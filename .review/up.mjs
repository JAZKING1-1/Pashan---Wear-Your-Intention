// Starts the review Chromium once, detached, so screenshot scripts can attach.
import { spawn } from "node:child_process";
import { findChrome } from "../scripts/lib/chrome-webp.mjs";

const chrome = findChrome();
if (!chrome) throw new Error("No Chromium found");
const proc = spawn(
  chrome,
  [
    "--headless=new",
    "--remote-debugging-port=9412",
    "--user-data-dir=" + (process.env.REVIEW_PROFILE ||
      "C:/Users/pranj/Pashan/.review/profile"),
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--mute-audio",
    "about:blank",
  ],
  { stdio: "ignore", detached: true, cwd: process.cwd() },
);
proc.unref();
for (let i = 0; i < 60; i++) {
  try {
    const v = await fetch("http://127.0.0.1:9412/json/version").then((r) =>
      r.json(),
    );
    console.log("attached", v.Browser);
    process.exit(0);
  } catch {
    await new Promise((r) => setTimeout(r, 300));
  }
}
console.error("no devtools");
process.exit(1);
