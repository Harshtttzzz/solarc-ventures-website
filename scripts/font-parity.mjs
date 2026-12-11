// Font parity check: proves a typography change is visually identical.
//   node scripts/font-parity.mjs capture <dir>     screenshots + font facts of the current out/ build
//   node scripts/font-parity.mjs compare <a> <b>   pixel-compares two captures, exit 1 on any difference
// Motion is reduced and third-party frames (Google Maps) are blocked so captures are deterministic.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { createServer } from "./serve.mjs";

const PAGES = ["/", "/about-us", "/services", "/products", "/industries", "/our-team", "/contact-us"];
const WIDTHS = [390, 1280];
const [mode, a, b] = process.argv.slice(2);

async function capture(dir) {
  await mkdir(dir, { recursive: true });
  const server = createServer();
  await new Promise((r) => server.listen(3131, "127.0.0.1", r));
  const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--font-render-hinting=none"] });
  const facts = {};
  for (const w of WIDTHS) {
    for (const p of PAGES) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: 900 });
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await page.setRequestInterception(true);
      const external = [];
      page.on("request", (r) => {
        const u = new URL(r.url());
        if (u.protocol === "data:") r.continue();
        else if (u.hostname !== "127.0.0.1") { external.push(u.hostname); r.abort(); } else r.continue();
      });
      await page.goto(`http://127.0.0.1:3131${p}`, { waitUntil: "networkidle0" });
      await page.evaluate(() => document.fonts.ready);
      // load every lazy image and wait for it to decode, so the full-page shot is stable
      await page.evaluate(async () => {
        const imgs = [...document.images];
        imgs.forEach((i) => { i.loading = "eager"; });
        await Promise.all(imgs.map((i) => (i.complete ? i.decode().catch(() => {}) : new Promise((r) => { i.onload = i.onerror = r; }).then(() => i.decode().catch(() => {})))));
        window.scrollTo(0, 0);
      });
      // freeze transitions and animations (same in every capture) so timing cannot change pixels
      await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}" });
      await page.evaluate(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible")));
      await new Promise((r) => setTimeout(r, 600));
      const cdp = await page.createCDPSession();
      await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
      const { root } = await cdp.send("DOM.getDocument");
      const used = {};
      for (const sel of ["h1", "h2", "main p:not([class])", "footer li a", ".btn", ".main-nav a"]) {
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: sel });
        if (!nodeId) continue;
        const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
        used[sel] = fonts.map((f) => `${f.familyName}${f.isCustomFont ? " (web)" : ""}`).join(", ");
      }
      const css = await page.evaluate(() => {
        const cs = getComputedStyle(document.documentElement);
        return { display: cs.getPropertyValue("--font-display").trim(), body: cs.getPropertyValue("--font-body").trim(), h1: getComputedStyle(document.querySelector("h1")).fontFamily };
      });
      const fontFiles = await page.evaluate(() => performance.getEntriesByType("resource").filter((e) => /woff2/.test(e.name)).map((e) => new URL(e.name).pathname));
      const name = `${w}${p === "/" ? "-home" : p.replace(/\//g, "-")}`;
      await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true });
      facts[name] = { used, css, fontFiles, external: [...new Set(external)] };
      await page.close();
    }
  }
  await browser.close(); server.close();
  await writeFile(join(dir, "facts.json"), JSON.stringify(facts, null, 2));
  console.log(`captured ${Object.keys(facts).length} views into ${dir}`);
}

async function compare(x, y) {
  const fx = JSON.parse(await readFile(join(x, "facts.json"), "utf8"));
  const fy = JSON.parse(await readFile(join(y, "facts.json"), "utf8"));
  let bad = 0;
  for (const name of Object.keys(fx)) {
    const [ia, ib] = await Promise.all([join(x, `${name}.png`), join(y, `${name}.png`)].map((f) => sharp(f).raw().toBuffer({ resolveWithObject: true })));
    let diff = 0;
    if (ia.info.width !== ib.info.width || ia.info.height !== ib.info.height) diff = -1;
    else for (let i = 0; i < ia.data.length; i++) if (ia.data[i] !== ib.data[i]) diff++;
    const sameFonts = JSON.stringify(fx[name].used) === JSON.stringify(fy[name].used);
    const ok = diff === 0 && sameFonts;
    if (!ok) bad++;
    console.log(`${ok ? "SAME" : "DIFF"} ${name}: ${diff === -1 ? `size ${ia.info.width}x${ia.info.height} vs ${ib.info.width}x${ib.info.height}` : `${diff} differing bytes`}; fonts ${sameFonts ? "identical" : `${JSON.stringify(fx[name].used)} vs ${JSON.stringify(fy[name].used)}`}`);
  }
  console.log(bad ? `${bad} views differ` : "all views pixel-identical with identical rendered fonts");
  process.exit(bad ? 1 : 0);
}

if (mode === "capture") await capture(a);
else if (mode === "compare") await compare(a, b);
else { console.error("usage: capture <dir> | compare <a> <b>"); process.exit(2); }
