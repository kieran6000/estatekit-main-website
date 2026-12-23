/**
 * Renders the sample websites to assets/get-found/.
 * Usage: node scripts/website-designs/render.mjs
 * Needs Chrome installed and internet access (Google Fonts). Photos come from ./photos/;
 * replace a file there with the same name and run this again.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { DESIGNS, html } from "./designs.mjs";

const OUT = new URL("../../assets/get-found/", import.meta.url);
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const only = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), "ek-designs-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const img = (file) => new URL(file, new URL("photos/", import.meta.url)).href;

const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=9341", "--no-first-run", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${join(dir, "profile")}`, "about:blank"], { stdio: "ignore" });
let page;
for (let i = 0; i < 60 && !page; i++) {
  try { page = (await (await fetch("http://127.0.0.1:9341/json")).json()).find((t) => t.type === "page"); } catch { /* not up yet */ }
  await sleep(250);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
let id = 0;
const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); pending.get(d.id)?.(d.result); pending.delete(d.id); };
const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const READY = `Promise.all([document.fonts.ready,...[...document.querySelectorAll('[style*="url("]')].map(e=>{const u=e.style.backgroundImage.match(/url\\("?([^")]+)/)[1];return new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=u})})]).then(()=>document.documentElement.scrollHeight)`;

async function shot(file, name, width, height, scale, quality) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: height || 900, deviceScaleFactor: scale, mobile: false });
  await send("Page.navigate", { url: pathToFileURL(file).href });
  await sleep(1200);
  const full = (await send("Runtime.evaluate", { expression: READY, awaitPromise: true })).result.value;
  await sleep(400);
  const clip = { x: 0, y: 0, width, height: height || full, scale: 1 };
  const { data } = await send("Page.captureScreenshot", { format: "webp", quality, clip, captureBeyondViewport: true });
  writeFileSync(new URL(name, OUT), Buffer.from(data, "base64"));
  console.log(name, `${width}x${clip.height}`, `${Math.round((data.length * 0.75) / 1024)} KB`);
}

for (const d of DESIGNS.filter((x) => !only.length || only.includes(x.id))) {
  const file = join(dir, `${d.id}.html`);
  writeFileSync(file, html(d, img));
  await shot(file, `site-${d.id}.webp`, 1280, 0, 0.75, 78);
  await shot(file, `site-${d.id}-top.webp`, 1280, 800, 1.25, 80);
  await shot(file, `site-${d.id}-phone.webp`, 390, 844, 1.6, 80);
}
ws.close();
chrome.kill();
process.exit(0);
