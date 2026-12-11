// Contact sheet of a HyperFrames project: one screenshot per time, tiled into <outDir>/sheet.jpg.
// Usage: node shots.mjs <projectDir> <outDir> <t1,t2,...> [cols] [thumbWidth]   (normally run through `dod sheets`)
import { createRequire } from "module";
import http from "http"; import fs from "fs"; import path from "path"; import { execFileSync } from "child_process";
// puppeteer-core comes from the HyperFrames CLI install; `dod sheets` finds it and passes DOD_NODE_MODULES.
const nm = process.env.DOD_NODE_MODULES;
if (!nm) { console.error("DOD_NODE_MODULES is not set (a node_modules folder that holds puppeteer-core). Use `dod sheets`."); process.exit(2); }
const require = createRequire(path.join(nm, "/"));
const puppeteer = require("puppeteer-core");
const [rootDir, outDir, timesArg, colsArg, wArg] = process.argv.slice(2);
const times = timesArg.split(",").map(Number);
const cols = Number(colsArg || Math.min(times.length, 5)); const tw = Number(wArg || 360);
fs.mkdirSync(outDir, { recursive: true });
const types = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".wav": "audio/wav" };
const srv = http.createServer((req, res) => { const p = path.join(rootDir, decodeURIComponent(req.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }); }).listen(0);
const port = srv.address().port;
const browser = await puppeteer.launch({ executablePath: process.env.DOD_CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=gl-egl"] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
let errs = 0;
page.on("console", (m) => { const tx = m.text(); if (m.type() === "error" || /error|warn/i.test(m.type())) { if (!/KHR_parallel|GPU stall|ReadPixels/.test(tx)) console.log("[" + m.type() + "]", tx.slice(0, 400)); } });
page.on("pageerror", (e) => { errs++; console.log("[pageerror]", (e.stack || e.message).slice(0, 900)); });
await page.goto(`http://localhost:${port}/index.html`, { waitUntil: "load" });
const be = await page.evaluate(async () => { const r = window.__hf && window.__hf.buildReady; if (!r) return 'no buildReady'; try { await Promise.all(Object.values(r)); return null; } catch (e) { return String(e && e.stack || e); } });
if (be) console.log('[build]', be.slice(0, 1200));
// visual sheet (`dod visuals`): every doll of the story's cast hidden, to look at the sets alone
if (process.env.DOD_NOCAST === "1") await page.evaluate(() => { window.__noCast = true; });
// The on-screen captions live in a sub-composition that only the HyperFrames runtime loads. Load it here too, so the
// sheet shows where the words sit over the picture (set DOD_SHEET_CAPTIONS=0 for the 3D picture alone).
if (process.env.DOD_SHEET_CAPTIONS !== "0") {
  const ce = await page.evaluate(async () => {
    try {
      const host = document.querySelector("[data-composition-src]");
      if (!host) return "no caption layer in the page";
      if (!window.gsap) return "gsap did not load";
      const holder = document.createElement("div");
      holder.innerHTML = await (await fetch(host.getAttribute("data-composition-src"))).text();
      const frag = holder.querySelector("template").content;
      const code = [...frag.querySelectorAll("script")].map((x) => { const c = x.textContent; x.remove(); return c; });
      const font = document.createElement("link");
      font.rel = "stylesheet"; font.href = "https://fonts.googleapis.com/css2?family=League+Gothic&display=swap";
      document.head.appendChild(font);
      host.appendChild(frag);
      await Promise.race([document.fonts.load('112px "League Gothic"'), new Promise((r) => setTimeout(r, 2500))]);
      for (const c of code) { const el = document.createElement("script"); el.textContent = c; document.body.appendChild(el); }
      await document.fonts.ready;
      await new Promise((r) => setTimeout(r, 200));
      return window.__timelines && window.__timelines.titles ? null : "the caption timeline did not start";
    } catch (e) { return String((e && e.message) || e); }
  });
  console.log(ce ? "captions: not shown (" + ce + ")" : "captions: shown");
}
const files = [];
for (const t of times) {
  const t0 = Date.now();
  await page.evaluate(async (time) => { const ps = []; window.dispatchEvent(new CustomEvent("hf-seek", { detail: { time, waitUntil: (p) => ps.push(p) } })); await Promise.all(ps); const tls = window.__timelines || {}; for (const k in tls) { try { tls[k].seek(time, false); } catch (e) {} } window.dispatchEvent(new CustomEvent("dev-seek", { detail: { time } }));
    // caption clips are shown only inside their own window, as the HyperFrames runtime does
    document.querySelectorAll("#titles .clip[data-start]").forEach((el) => { const a = Number(el.dataset.start), b = a + Number(el.dataset.duration); el.style.visibility = time >= a && time < b ? "visible" : "hidden"; }); }, t);
  const f = path.join(outDir, `t${String(t.toFixed(2)).padStart(6, "0")}.jpg`);
  await page.screenshot({ path: f, type: "jpeg", quality: 88 });
  files.push(f); process.stdout.write(`${t}s:${Date.now() - t0}ms `);
}
console.log("\nerrors:", errs);
await browser.close(); srv.close();
// contact sheet
const rows = Math.ceil(files.length / cols);
const inputs = files.flatMap((f) => ["-i", f]);
const lab = files.map((f, i) => `[${i}:v]scale=${tw}:-1,drawtext=text='${times[i]}s':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(";");
const xs = files.map((_, i) => `[v${i}]`).join("");
const layout = files.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * Math.round(tw * 16 / 9)}`).join("|");
const sheet = path.join(outDir, "sheet.jpg");
if (files.length === 1) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", files[0], "-vf", `scale=${tw}:-1`, "-frames:v", "1", "-q:v", "3", sheet]);
else execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", `${lab};${xs}xstack=inputs=${files.length}:layout=${layout}:fill=black[o]`, "-map", "[o]", "-frames:v", "1", "-q:v", "3", sheet]);
console.log("sheet:", sheet, rows + "x" + cols);
