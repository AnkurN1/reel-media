// Re-render a list of frames as single stills, one page at a time in one browser (no concurrency race).
// usage: node restill.mjs <bundleDir> <CompId> <frames.json> <outDir> [worker k of n]
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const [bundle, id, list, outDir, kArg, nArg] = process.argv.slice(2);
const k = Number(kArg ?? 0), n = Number(nArg ?? 1);
const frames = JSON.parse(fs.readFileSync(list, "utf8")).filter((_, i) => i % n === k);
const browserExecutable = "/usr/bin/google-chrome";
const serveUrl = path.resolve(bundle);
const browser = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, browserExecutable });
fs.mkdirSync(outDir, { recursive: true });
for (const f of frames) {
  const out = path.join(outDir, String(f + 1).padStart(5, "0") + ".png");
  if (process.env.SKIP_EXISTING && fs.existsSync(out) && fs.statSync(out).size > 100000) continue;
  const t0 = Date.now();
  for (let tr = 0; tr < 3; tr++) {
    try {
      await renderStill({ composition, serveUrl, output: out, frame: f, puppeteerInstance: browser, browserExecutable, imageFormat: "png", logLevel: "error" });
      break;
    } catch (e) { console.log("retry", f, String(e).slice(0, 120)); }
  }
  console.log(id, f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
await browser.close({ silent: true });
console.log("WORKER DONE", k);
