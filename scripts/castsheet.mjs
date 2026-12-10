// Character sheet of a reel: every character of the story alone, front / three-quarter / side / back, in the studio
// niche. Usage: node castsheet.mjs <projectDir> <outFile.jpg>   (normally run through `dod cast N code`)
import { createRequire } from "module";
import http from "http"; import fs from "fs"; import path from "path"; import { execFileSync } from "child_process";
const require = createRequire(path.join(process.env.DOD_NODE_MODULES, "/"));
const puppeteer = require("puppeteer-core");
const [rootDir, outFile] = process.argv.slice(2);
const types = { ".js": "text/javascript", ".html": "text/html", ".ttf": "font/ttf", ".mp3": "audio/mpeg" };
const srv = http.createServer((req, res) => { const p = path.join(rootDir, decodeURIComponent(req.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" }); res.end(d); }); }).listen(0);
const browser = await puppeteer.launch({ executablePath: process.env.DOD_CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=gl-egl"] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
page.on("pageerror", (e) => console.log("[pageerror]", (e.stack || e.message).slice(0, 600)));
await page.goto(`http://localhost:${srv.address().port}/index.html`, { waitUntil: "load" });
await page.evaluate(async () => { await Promise.all(Object.values((window.__hf && window.__hf.buildReady) || {})); });
await page.evaluate(() => { const v = document.getElementById("vignette"); if (v) v.style.display = "none"; });
const names = await page.evaluate(() => (window.__castNames ? window.__castNames() : []));
if (!names.length) { console.log("this story lists no cast (add `cast: [[name, doll], ...]` to what createWorld returns)"); process.exit(2); }
const tmp = fs.mkdtempSync(path.join(path.dirname(outFile), "cast-"));
const views = ["front", "three-quarter", "side", "back", "face"];
const rows = [];
for (let i = 0; i < names.length; i++) {
  const cells = [];
  for (let v = 0; v < 5; v++) {
    await page.evaluate((i, v) => window.__cast(i, v), i, v);
    const f = path.join(tmp, `c${i}_${v}.jpg`);
    await page.screenshot({ path: f, type: "jpeg", quality: 90 });
    cells.push(f);
  }
  const row = path.join(tmp, `row${i}.jpg`);
  const lab = (k) => `scale=300:534,drawtext=text='${views[k]}':x=10:y=10:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.55`;
  execFileSync("ffmpeg", ["-v", "error", "-y", ...cells.flatMap((c) => ["-i", c]), "-filter_complex",
    cells.map((_, k) => `[${k}:v]${lab(k)}[v${k}]`).join(";") + ";" + cells.map((_, k) => `[v${k}]`).join("") + `hstack=inputs=5,pad=iw:ih+56:0:56:color=0x1a0a0c,drawtext=text='${names[i].replace(/'/g, "")}':x=14:y=12:fontsize=34:fontcolor=0xffc83a[out]`, "-map", "[out]", row]);
  rows.push(row);
  console.log("cast:", names[i]);
}
if (rows.length === 1) fs.copyFileSync(rows[0], outFile);
else execFileSync("ffmpeg", ["-v", "error", "-y", ...rows.flatMap((r) => ["-i", r]), "-filter_complex", rows.map((_, k) => `[${k}:v]`).join("") + `vstack=inputs=${rows.length}`, outFile]);
fs.rmSync(tmp, { recursive: true, force: true });
await browser.close(); srv.close();
console.log("character sheet:", outFile);
