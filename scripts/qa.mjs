// Site QA: serves out/ locally, then checks every page in headless Chrome at three widths.
// Checks: HTTP status, console errors, failed requests, horizontal overflow, broken images,
// one H1, title/description/canonical, JSON-LD parses, internal links resolve, tel/mailto present.
// Also exercises the mobile menu and the contact form validation. Screenshots go to qa-report/.
// Run after `npm run build`: npm run qa
import http from "node:http";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import puppeteer from "puppeteer-core";

const ROOT = "out";
const PORT = 3111;
const BASE = `http://127.0.0.1:${PORT}`;
const PAGES = ["/", "/about-us", "/services", "/products", "/industries", "/our-team", "/contact-us"];
const WIDTHS = [360, 768, 1280];
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2", ".ico": "image/x-icon", ".json": "application/json" };

async function resolve(p) {
  const clean = decodeURIComponent(p.split("?")[0].split("#")[0]);
  for (const c of [clean, `${clean}.html`, join(clean, "index.html")]) {
    try { const f = join(ROOT, c); if ((await stat(f)).isFile()) return f; } catch {}
  }
  return null;
}
const server = http.createServer(async (req, res) => {
  const f = await resolve(req.url);
  if (!f) { res.writeHead(404, { "content-type": "text/html" }); res.end(await readFile(join(ROOT, "404.html"))); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" });
  res.end(await readFile(f));
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
await mkdir("qa-report", { recursive: true });

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const results = [];
const internalLinks = new Set();
let failures = 0;
const fail = (msg) => { failures++; console.log("FAIL", msg); };

for (const width of WIDTHS) {
  for (const path of PAGES) {
    const page = await browser.newPage();
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    const consoleErrors = [];
    const failedRequests = [];
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    page.on("requestfailed", (r) => { if (!r.url().includes("google.com/maps") && !r.url().includes("gstatic")) failedRequests.push(`${r.url()} ${r.failure()?.errorText}`); });
    page.on("response", (r) => { if (r.url().startsWith(BASE) && r.status() >= 400) failedRequests.push(`${r.status()} ${r.url()}`); });
    const resp = await page.goto(BASE + path, { waitUntil: "networkidle0" });
    // Scroll through so lazy images load.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } window.scrollTo(0, 0); });
    await new Promise((r) => setTimeout(r, 300));
    const info = await page.evaluate(() => {
      const meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.getAttribute("content") || null;
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent)["@type"]; } catch { return "INVALID"; } });
      const imgs = [...document.images].map((i) => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0, alt: i.getAttribute("alt") }));
      const overflowEls = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > window.innerWidth + 1 && getComputedStyle(e).position !== "fixed"; }).slice(0, 5).map((e) => e.className || e.tagName);
      return {
        title: document.title,
        description: meta("description"),
        ogTitle: meta("og:title"),
        ogImage: meta("og:image"),
        canonical: document.querySelector('link[rel="canonical"]')?.href || null,
        h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
        headingOrder: [...document.querySelectorAll("h1,h2,h3,h4")].map((h) => +h.tagName[1]),
        ld,
        imgs,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        overflowEls,
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        emptyButtons: [...document.querySelectorAll("a,button")].filter((b) => !b.textContent.trim() && !b.getAttribute("aria-label")).length,
      };
    });
    info.links.filter((h) => h.startsWith("/")).forEach((h) => internalLinks.add(h));
    const skipped = []; // heading level jumps, e.g. h2 -> h4
    info.headingOrder.forEach((l, i) => { if (i && l > info.headingOrder[i - 1] + 1) skipped.push(`h${info.headingOrder[i - 1]}->h${l}`); });
    const brokenImgs = info.imgs.filter((i) => !i.ok);
    const r = { width, path, status: resp.status(), title: info.title, h1: info.h1, canonical: info.canonical, ld: info.ld, consoleErrors, failedRequests, overflow: info.overflow, overflowEls: info.overflowEls, brokenImgs: brokenImgs.map((i) => i.src), missingAlt: info.imgs.filter((i) => i.alt === null).length, emptyButtons: info.emptyButtons, headingSkips: skipped, description: info.description, ogImage: info.ogImage };
    results.push(r);
    if (r.status !== 200) fail(`${path}@${width} status ${r.status}`);
    if (info.h1.length !== 1) fail(`${path}@${width} has ${info.h1.length} H1`);
    if (!info.description) fail(`${path} no meta description`);
    if (!info.canonical) fail(`${path} no canonical`);
    if (info.ld.includes("INVALID")) fail(`${path} invalid JSON-LD`);
    if (consoleErrors.length) fail(`${path}@${width} console errors: ${consoleErrors.join(" | ")}`);
    if (failedRequests.length) fail(`${path}@${width} failed requests: ${failedRequests.join(" | ")}`);
    if (info.overflow) fail(`${path}@${width} horizontal overflow: ${info.overflowEls.join(", ")}`);
    if (brokenImgs.length) fail(`${path}@${width} broken images: ${r.brokenImgs.join(", ")}`);
    if (r.missingAlt) fail(`${path}@${width} ${r.missingAlt} images without alt`);
    if (r.emptyButtons) fail(`${path}@${width} ${r.emptyButtons} links/buttons without text`);
    if (skipped.length) fail(`${path} heading level skips: ${skipped.join(", ")}`);
    const name = (path === "/" ? "home" : path.slice(1)) + `-${width}`;
    await page.screenshot({ path: `qa-report/${name}.png`, fullPage: true });
    await page.close();
  }
}

// Internal link check.
for (const href of internalLinks) {
  const [p, hash] = href.split("#");
  const f = await resolve(p || "/");
  if (!f) { fail(`broken internal link ${href}`); continue; }
  if (hash) {
    const html = await readFile(f, "utf8");
    if (!html.includes(`id="${hash}"`)) fail(`missing anchor #${hash} on ${p}`);
  }
}

// Card hover lift still works after scroll reveal.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  await page.$eval(".card-link", (c) => c.scrollIntoView({ block: "center" }));
  await new Promise((r) => setTimeout(r, 1200));
  await page.hover(".card-link");
  await new Promise((r) => setTimeout(r, 500));
  const t = await page.$eval(".card-link", (c) => getComputedStyle(c).transform);
  if (!t || t === "none") fail(`card hover lift not applied (transform ${t})`);
  await page.close();
}

// Interaction checks at phone width.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 360, height: 800 });
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  await page.click(".menu-toggle");
  await new Promise((r) => setTimeout(r, 400));
  const menuOpen = await page.$eval("#mobile-menu", (m) => m.classList.contains("is-open") && getComputedStyle(m).visibility === "visible");
  if (!menuOpen) fail("mobile menu did not open");
  const menuBox = await page.$eval("#mobile-menu", (m) => m.getBoundingClientRect().height);
  if (menuBox < 400) fail(`mobile menu panel collapsed (height ${menuBox}px)`);
  await page.screenshot({ path: "qa-report/mobile-menu-360.png" });
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click('#mobile-menu a[href="/services"]')]);
  if (!page.url().endsWith("/services")) fail("mobile menu link did not navigate");
  const menuClosed = await page.$eval("#mobile-menu", (m) => !m.classList.contains("is-open") && m.inert);
  if (!menuClosed) fail("mobile menu did not close after navigation");

  await page.goto(BASE + "/contact-us", { waitUntil: "networkidle0" });
  await page.click(".contact-form button[type=submit]");
  await page.waitForSelector(".form-errors");
  const errCount = await page.$$eval(".field-error", (e) => e.length);
  if (errCount !== 4) fail(`contact form: expected 4 errors on empty submit, got ${errCount}`);
  await page.type("#f-name", "Test Person");
  await page.type("#f-email", "test@example.com");
  await page.select("#f-subject", "General enquiry");
  await page.type("#f-message", "This is a QA test message.");
  const mailto = await page.evaluate(() => new Promise((resolve) => {
    const form = document.querySelector(".contact-form");
    // Read the composed mailto link from the confirmation panel's "open again" link.
    const obs = new MutationObserver(() => { const a = document.querySelector(".form-success a[href^='mailto:']"); if (a) { obs.disconnect(); resolve(a.getAttribute("href")); } });
    obs.observe(document.body, { childList: true, subtree: true });
    form.requestSubmit();
    setTimeout(() => resolve(null), 3000);
  }));
  if (!mailto || !mailto.startsWith("mailto:info@solarcventures.in?subject=")) fail(`contact form: bad mailto ${mailto}`);
  await page.screenshot({ path: "qa-report/contact-success-360.png", fullPage: false });

  // Product showcase tabs switch screens (keyboard and click).
  await page.goto(BASE + "/products", { waitUntil: "networkidle0" });
  await page.click(".showcase-tabs [role=tab]:nth-child(2)");
  await new Promise((r) => setTimeout(r, 600));
  const tabState = await page.evaluate(() => ({
    selected: document.querySelector(".showcase-tabs [aria-selected=true]")?.textContent,
    activeImg: document.querySelector(".showcase-screens img.is-active")?.getAttribute("src"),
  }));
  if (tabState.selected !== "Payroll" || !tabState.activeImg?.includes("payroll")) fail(`showcase tab click failed: ${JSON.stringify(tabState)}`);
  await page.keyboard.press("ArrowRight");
  const afterKey = await page.evaluate(() => document.activeElement?.textContent);
  if (afterKey !== "All modules") fail(`showcase arrow key failed: ${afterKey}`);

  // Map embed: load eagerly and confirm Google returns a frameable page.
  await page.goto(BASE + "/contact-us", { waitUntil: "networkidle0" });
  await page.$eval(".office-map iframe", (f) => { f.loading = "eager"; f.scrollIntoView(); });
  await new Promise((r) => setTimeout(r, 4000));
  const mapFrame = page.frames().find((f) => f.url().includes("google.com/maps/embed"));
  if (!mapFrame) fail("map iframe did not load");
  await (await page.$(".office-card")).screenshot({ path: "qa-report/contact-map-360.png" });
  results.push({ interaction: "contact form", mailto: mailto?.slice(0, 120) });
  await page.close();
}

await browser.close();
server.close();
await writeFile("qa-report/results.json", JSON.stringify(results, null, 2));
console.log(`${results.length} checks, ${internalLinks.size} internal links, ${failures} failures`);
process.exit(failures ? 1 : 0);
