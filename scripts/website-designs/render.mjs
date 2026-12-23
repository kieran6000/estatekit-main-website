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

async function shot(file, name, width, height, scale, quality, before) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: height || 900, deviceScaleFactor: scale, mobile: false });
  await send("Page.navigate", { url: pathToFileURL(file).href });
  await sleep(1200);
  const full = (await send("Runtime.evaluate", { expression: READY, awaitPromise: true })).result.value;
  if (before) await send("Runtime.evaluate", { expression: before });
  await sleep(400);
  const clip = { x: 0, y: 0, width, height: height || full, scale: 1 };
  const { data } = await send("Page.captureScreenshot", { format: "webp", quality, clip, captureBeyondViewport: true });
  writeFileSync(new URL(name, OUT), Buffer.from(data, "base64"));
  console.log(name, `${width}x${clip.height}`, `${Math.round((data.length * 0.75) / 1024)} KB`);
}

// Room for the phone's camera cut-out, plus the status bar a real phone shows.
const PHONE = `(() => { const n = document.querySelector("nav"); n.style.paddingTop = "66px"; const s = document.createElement("div");
  s.style.cssText = "position:absolute;z-index:9;top:19px;left:0;right:0;padding:0 34px 0 50px;display:flex;justify-content:space-between;align-items:center;font:600 17px Inter,Arial,sans-serif;color:" + getComputedStyle(n).color;
  s.innerHTML = '<span>9:41</span><svg width="76" height="14" viewBox="0 0 76 14" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="6.500" width="3" height="6.500" rx="1"/><rect x="10" y="3.500" width="3" height="9.500" rx="1"/><rect x="15" y="0.500" width="3" height="12.500" rx="1"/><path d="M33 2.200c2.800 0 5.300 1.100 7.100 2.900l-1.500 1.600A8 8 0 0 0 33 4.500a8 8 0 0 0-5.600 2.200l-1.500-1.600A10.300 10.300 0 0 1 33 2.200zm0 4.500c1.500 0 2.900.6 3.900 1.600L33 12.500l-3.900-4.200c1-1 2.400-1.600 3.900-1.600z"/><rect x="48.500" y="0.800" width="23" height="12" rx="3.500" fill="none" stroke="currentColor" opacity=".5"/><rect x="50" y="2.300" width="20" height="9" rx="2.200"/><rect x="73" y="4.800" width="1.800" height="4" rx="1" opacity=".5"/></svg>';
  document.body.prepend(s); })()`;

/** The site open in a browser, sized for a device screen. */
const desktop = (d, w, h, notch) => `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;font:500 13px Inter,Arial,sans-serif;color:#1d1d1f;background:#fff}
.m{height:${notch}px;background:#1d1d1f}
.t{position:relative;height:46px;background:#f7f7f8;border-bottom:1px solid #dcdce0;display:flex;align-items:center;padding:0 18px;gap:8px}.t s{width:12px;height:12px;border-radius:50%}.u{position:absolute;left:32%;width:36%;background:#e9e9ec;border-radius:8px;text-align:center;padding:5px;font-size:17px;color:#3a3a3c}
iframe{border:0;width:${w}px;height:${h - 46 - notch}px;display:block}</style>${notch ? `<div class="m"></div>` : ""}<div class="t"><s style="background:#ff5f57"></s><s style="background:#febc2e"></s><s style="background:#28c840"></s><div class="u">${d.url}</div></div><iframe src="${d.id}.html"></iframe>`;

// Only the pictures the page uses. The narrow sizes keep the text readable
// once the picture is shrunk into a device frame.
const SHOTS = { coast: "laptop", prestige: "monitor", warm: "phone", classic: "full" };
for (const d of DESIGNS.filter((x) => SHOTS[x.id] && (!only.length || only.includes(x.id)))) {
  const file = join(dir, `${d.id}.html`);
  const kind = SHOTS[d.id];
  const name = `site-${d.id}-${kind}.webp`;
  writeFileSync(file, html(d, img));
  if (kind === "phone") await shot(file, name, 340, 736, 2, 84, PHONE);
  else if (kind === "full") await shot(file, name, 1280, 0, 0.6, 60);
  else {
    const [w, h] = kind === "laptop" ? [800, 520] : [1000, 563];
    const wrap = join(dir, `${d.id}-${kind}.html`);
    writeFileSync(wrap, desktop(d, w, h, kind === "laptop" ? 19 : 0));
    await shot(wrap, name, w, h, 1.6, 84);
  }
}
ws.close();
chrome.kill();
process.exit(0);
