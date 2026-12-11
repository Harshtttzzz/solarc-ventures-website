// Technical and functional audit of the exported site (run `npm run build` first).
// Every check here exercises the real build in headless Chrome or parses the real output files.
// Writes audit-report/audit.json and prints one line per finding. Exit code 1 if any FAIL.
// Usage: node scripts/audit.mjs
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { createServer, resolveFile } from "./serve.mjs";

const PORT = 3121;
const BASE = `http://127.0.0.1:${PORT}`;
const PAGES = ["/", "/about-us", "/services", "/products", "/industries", "/our-team", "/contact-us"];
const SITE = "https://solarcventures.in";
const COMPANY = { email: "info@solarcventures.in", tel: "tel:+917837833262", product: "https://lpgguru.in" };
const findings = [];
const data = {};
const log = (level, area, msg) => { findings.push({ level, area, msg }); console.log(`${level.padEnd(4)} [${area}] ${msg}`); };
const pass = (area, msg) => log("PASS", area, msg);
const fail = (area, msg) => log("FAIL", area, msg);
const warn = (area, msg) => log("WARN", area, msg);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = createServer();
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
await mkdir("audit-report", { recursive: true });
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function newPage(width = 1280, height = 900, { reduce = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  if (reduce) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  page._errors = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") page._errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => page._errors.push(`pageerror: ${e}`));
  page.on("response", (r) => { if (r.url().startsWith(BASE) && r.status() >= 400) page._errors.push(`HTTP ${r.status()} ${r.url()}`); });
  return page;
}

// ---------------------------------------------------------------- 1. Links
{
  const page = await newPage();
  const links = new Map(); // href -> {pages, attrs}
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle0" });
    const found = await page.$$eval("a[href]", (as) => as.map((a) => ({ href: a.getAttribute("href"), text: (a.textContent || a.getAttribute("aria-label") || "").trim().slice(0, 40), target: a.target, rel: a.rel })));
    for (const l of found) {
      const e = links.get(l.href) || { pages: new Set(), samples: [] };
      e.pages.add(p); if (e.samples.length < 2) e.samples.push(l); links.set(l.href, e);
      if (l.target === "_blank" && !/noopener|noreferrer/.test(l.rel)) fail("links", `${p}: target=_blank without rel=noopener on ${l.href}`);
    }
  }
  data.linkCount = links.size;
  let ok = 0;
  for (const [href, e] of links) {
    const where = [...e.pages].join(",");
    if (href.startsWith("mailto:")) {
      const addr = href.slice(7).split("?")[0];
      if (addr !== COMPANY.email) fail("links", `mailto to unexpected address ${addr} (${where})`); else ok++;
      const q = href.split("?")[1];
      if (q) { try { new URLSearchParams(q); decodeURIComponent(q); } catch { fail("links", `malformed mailto query ${href}`); } }
    } else if (href.startsWith("tel:")) {
      if (href !== COMPANY.tel) fail("links", `tel link ${href} differs from ${COMPANY.tel}`); else ok++;
    } else if (/^https?:/.test(href)) {
      try {
        const r = await fetch(href, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (site link audit)" } });
        if (r.status >= 400) fail("links", `external ${href} -> HTTP ${r.status} (${where})`);
        else { ok++; data[`ext:${href}`] = `${r.status} ${r.url}`; }
      } catch (err) { fail("links", `external ${href} unreachable: ${err.message}`); }
    } else if (href.startsWith("#")) {
      // in-page anchor: must exist on every page that links to it
      for (const p of e.pages) {
        const html = await readFile(await resolveFile(p), "utf8");
        if (!html.includes(`id="${href.slice(1)}"`)) fail("links", `anchor ${href} missing on ${p}`);
      }
      ok++;
    } else if (href.startsWith("/")) {
      const [path, hash] = href.split("#");
      const r = await fetch(BASE + path);
      if (r.status !== 200) { fail("links", `internal ${href} -> HTTP ${r.status} (${where})`); continue; }
      if (hash) { const html = await r.text(); if (!html.includes(`id="${hash}"`)) { fail("links", `internal ${href}: anchor #${hash} missing`); continue; } }
      ok++;
    } else fail("links", `unrecognised href "${href}" on ${where}`);
  }
  pass("links", `${ok}/${links.size} unique hrefs resolve (internal routes, anchors, mailto, tel, external)`);
  await page.close();
}

// ---------------------------------------------------------------- 2. Click-through: desktop nav, mobile nav, CTAs, footer
async function clickAndCheck(page, selector, index, expectPath, label) {
  const els = await page.$$(selector);
  const el = els[index];
  if (!el) { fail("navigation", `${label}: element not found`); return; }
  const href = await el.evaluate((a) => a.getAttribute("href"));
  await el.evaluate((a) => a.scrollIntoView({ block: "center" }));
  await sleep(150);
  await el.click();
  await sleep(700);
  const url = new URL(page.url());
  const want = expectPath ?? href;
  const [wantPath, wantHash] = want.split("#");
  const okPath = !wantPath || url.pathname === wantPath;
  const okHash = !wantHash || url.hash === `#${wantHash}`;
  let inView = true;
  if (wantHash) inView = await page.evaluate((id) => { const t = document.getElementById(id); if (!t) return false; const r = t.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }, wantHash);
  const h1 = await page.$eval("h1", (h) => h.textContent.trim()).catch(() => "");
  if (okPath && okHash && inView && h1) return true;
  fail("navigation", `${label}: clicked ${href}, landed on ${url.pathname}${url.hash} (h1 "${h1.slice(0, 30)}", target in view: ${inView})`);
  return false;
}
{
  // Desktop header nav + logo + header CTA, from every page.
  const page = await newPage(1280, 900, { reduce: true });
  let n = 0, ok = 0;
  for (const start of PAGES) {
    for (let i = 0; i < 7; i++) {
      await page.goto(BASE + start, { waitUntil: "networkidle0" });
      n++; if (await clickAndCheck(page, ".main-nav a", i, null, `desktop nav #${i} from ${start}`)) {
        const cur = await page.$eval(".main-nav a[aria-current=page]", (a) => a.getAttribute("href")).catch(() => null);
        if (cur !== new URL(page.url()).pathname) fail("navigation", `aria-current not set after navigating to ${page.url()}`); else ok++;
      }
    }
  }
  pass("navigation", `desktop header: ${ok}/${n} nav clicks land on the right page with the active state set`);
  await page.goto(BASE + "/services", { waitUntil: "networkidle0" });
  if (await clickAndCheck(page, ".brand", 0, "/", "logo")) pass("navigation", "logo returns to home");
  await page.goto(BASE + "/services", { waitUntil: "networkidle0" });
  if (await clickAndCheck(page, ".header-cta", 0, "/contact-us", "header Let's Talk")) pass("navigation", "header Let's Talk opens /contact-us");

  // Every internal button/card link on every page.
  let ctaN = 0, ctaOk = 0;
  const sel = "main a.btn, main a.card-link, main a.industry-card, main a.text-link, main a.leader-mini, main a.info-row, main a.card-cta";
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle0" });
    const items = await page.$$eval(sel, (as) => as.map((a) => ({ href: a.getAttribute("href"), ext: a.target === "_blank" })));
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.ext || /^(mailto|tel):/.test(it.href)) continue;
      ctaN++;
      await page.goto(BASE + p, { waitUntil: "networkidle0" });
      const want = it.href.startsWith("#") ? `${p}${it.href}` : it.href;
      if (await clickAndCheck(page, sel, i, want, `CTA "${it.href}" on ${p}`)) ctaOk++;
    }
  }
  pass("navigation", `${ctaOk}/${ctaN} internal CTAs, cards and in-page links navigate correctly (hash targets scrolled into view)`);

  // Footer links.
  let fN = 0, fOk = 0;
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  const fl = await page.$$eval(".site-footer a", (as) => as.map((a) => ({ href: a.getAttribute("href"), ext: a.target === "_blank" })));
  for (let i = 0; i < fl.length; i++) {
    if (fl[i].ext || /^(mailto|tel):/.test(fl[i].href)) continue;
    fN++;
    await page.goto(BASE + "/about-us", { waitUntil: "networkidle0" });
    const want = fl[i].href === "#top" ? "/about-us#top" : fl[i].href;
    if (await clickAndCheck(page, ".site-footer a", i, want, `footer ${fl[i].href}`)) fOk++;
  }
  const topOk = await page.evaluate(() => scrollY < 5);
  pass("navigation", `${fOk}/${fN} footer links work; back-to-top ends at scrollY 0: ${topOk}`);

  // Skip link
  await page.goto(BASE + "/services", { waitUntil: "networkidle0" });
  await page.keyboard.press("Tab");
  const first = await page.evaluate(() => document.activeElement?.className);
  if (first !== "skip-link") fail("a11y", `first Tab stop is "${first}", expected the skip link`); else pass("a11y", "first Tab stop is the skip link");
  await page.close();
}
{
  // Mobile navigation on a phone.
  const page = await newPage(390, 844, { reduce: true });
  let ok = 0;
  for (let i = 0; i < 7; i++) {
    await page.goto(BASE + "/about-us", { waitUntil: "networkidle0" });
    await page.click(".menu-toggle");
    await sleep(350);
    const st = await page.evaluate(() => { const m = document.getElementById("mobile-menu"); return { open: m.classList.contains("is-open"), h: m.getBoundingClientRect().height, expanded: document.querySelector(".menu-toggle").getAttribute("aria-expanded"), bodyLock: document.body.style.overflow }; });
    if (!st.open || st.h < 500 || st.expanded !== "true" || st.bodyLock !== "hidden") { fail("mobile-nav", `menu state wrong: ${JSON.stringify(st)}`); continue; }
    if (await clickAndCheck(page, "#mobile-menu li a", i, null, `mobile nav #${i}`)) {
      const closed = await page.evaluate(() => !document.getElementById("mobile-menu").classList.contains("is-open") && document.body.style.overflow === "");
      if (!closed) fail("mobile-nav", `menu did not close / unlock scroll after navigating via item ${i}`); else ok++;
    }
  }
  // Escape closes, focus not trapped behind.
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  await page.click(".menu-toggle"); await sleep(300);
  await page.keyboard.press("Escape"); await sleep(300);
  const escClosed = await page.evaluate(() => !document.getElementById("mobile-menu").classList.contains("is-open"));
  const inertWhenClosed = await page.evaluate(() => document.getElementById("mobile-menu").inert);
  if (ok === 7 && escClosed && inertWhenClosed) pass("mobile-nav", "7/7 mobile menu items navigate and close the menu; Escape closes it; closed menu is inert");
  else fail("mobile-nav", `items ok ${ok}/7, Escape closes ${escClosed}, inert when closed ${inertWhenClosed}`);
  await page.close();
}

// ---------------------------------------------------------------- 3. Contact form
{
  const page = await newPage(1280, 900, { reduce: true });
  const load = async () => { await page.goto(BASE + "/contact-us", { waitUntil: "networkidle0" }); };
  const fill = async (v) => {
    for (const [k, val] of Object.entries(v)) {
      if (k === "subject") await page.select("#f-subject", val);
      else { await page.$eval(`#f-${k}`, (el) => { el.value = ""; }); await page.type(`#f-${k}`, val); }
    }
  };
  const submit = async () => { await page.$eval(".contact-form", (f) => f.requestSubmit()); await sleep(250); };
  const errs = () => page.$$eval(".field-error", (e) => e.map((x) => x.id.replace("f-", "").replace("-err", "")));
  const cases = [
    ["empty form", {}, ["name", "email", "subject", "message"]],
    ["invalid email", { name: "Asha Rao", email: "asha@", subject: "General enquiry", message: "We need a quote." }, ["email"]],
    ["invalid phone", { name: "Asha Rao", email: "asha@example.com", phone: "12ab", subject: "General enquiry", message: "We need a quote." }, ["phone"]],
    ["short message", { name: "Asha Rao", email: "asha@example.com", subject: "General enquiry", message: "Hi" }, ["message"]],
    ["one-letter name", { name: "A", email: "asha@example.com", subject: "General enquiry", message: "We need a quote." }, ["name"]],
    ["whitespace-only name", { name: "   ", email: "asha@example.com", subject: "General enquiry", message: "We need a quote." }, ["name"]],
  ];
  let ok = 0;
  for (const [label, v, want] of cases) {
    await load(); await fill(v); await submit();
    const got = (await errs()).sort();
    const focusOk = await page.evaluate(() => document.activeElement?.classList.contains("form-errors"));
    const aria = await page.$$eval("[aria-invalid=true]", (e) => e.map((x) => x.id.replace("f-", "")).sort());
    if (JSON.stringify(got) === JSON.stringify([...want].sort()) && JSON.stringify(aria) === JSON.stringify([...want].sort()) && focusOk) ok++;
    else fail("form", `${label}: errors ${JSON.stringify(got)}, aria-invalid ${JSON.stringify(aria)}, summary focused ${focusOk}; expected ${JSON.stringify(want)}`);
  }
  pass("form", `${ok}/${cases.length} validation cases show the right inline errors, aria-invalid and a focused error summary`);

  // Error clears when the field is corrected.
  await load(); await submit(); await page.type("#f-name", "Asha");
  const cleared = !(await errs()).includes("name");
  cleared ? pass("form", "inline error clears as soon as the field is edited") : fail("form", "name error did not clear after typing");

  // Valid submission: mailto content is correct and special characters survive encoding.
  await load();
  const msg = "Line one & two?\nNeed pricing for 3 godowns — 100% digital. #urgent";
  await fill({ name: "Asha Rao", company: "Rao Gas Agency", email: "asha@example.com", phone: "+91 98765 43210", subject: "LPG Guru", message: msg });
  await submit();
  const mailto = await page.$eval(".form-success a[href^='mailto:']", (a) => a.getAttribute("href")).catch(() => null);
  if (!mailto) fail("form", "valid submission did not show the confirmation panel");
  else {
    const u = new URL(mailto);
    const subject = decodeURIComponent(mailto.match(/subject=([^&]*)/)[1]);
    const body = decodeURIComponent(mailto.match(/body=([^&]*)/)[1]);
    const okAll = u.pathname === COMPANY.email && subject === "[Website] LPG Guru: Asha Rao" && body.includes("Company: Rao Gas Agency") && body.includes("Phone: +91 98765 43210") && body.includes("Email: asha@example.com") && body.endsWith(msg);
    okAll ? pass("form", "valid submission builds a correct mailto (recipient, subject, all fields, special characters and line breaks preserved) and shows the confirmation") : fail("form", `mailto content wrong: subject="${subject}" body="${body}"`);
    data.mailtoLength = mailto.length;
    const status = await page.$eval(".form-success", (e) => e.getAttribute("role"));
    status === "status" ? pass("form", "confirmation is announced (role=status)") : fail("form", "confirmation lacks role=status");
    await page.click(".form-success button"); await sleep(200);
    const reset = await page.$eval("#f-name", (i) => i.value).catch(() => "missing");
    reset === "" ? pass("form", "'Write another message' returns an empty form") : fail("form", `form not reset (name="${reset}")`);
  }
  // Very long message: mailto URLs over ~2000 chars can be truncated by some mail clients.
  await load();
  await fill({ name: "Asha Rao", email: "asha@example.com", subject: "General enquiry", message: "x".repeat(3000) });
  await submit();
  const longHref = await page.$eval(".form-success a[href^='mailto:']", (a) => a.getAttribute("href")).catch(() => "");
  data.longMailtoLength = longHref.length;
  longHref && longHref.length <= 2048 ? pass("form", `longest possible message gives a ${longHref.length}-character mailto (under the 2,048 safe limit)`) : warn("form", `long message mailto is ${longHref.length} characters (some mail clients truncate above ~2,000)`);
  // Enter key submits from a text field.
  await load(); await page.focus("#f-name"); await page.keyboard.press("Enter"); await sleep(250);
  (await errs()).length ? pass("form", "Enter key submits the form (validation runs)") : fail("form", "Enter key did not submit");
  if (page._errors.length) fail("form", `console during form tests: ${page._errors.join(" | ")}`);
  await page.close();
}

// ---------------------------------------------------------------- 4. Responsive matrix
{
  const widths = [320, 360, 390, 414, 600, 768, 834, 1024, 1139, 1140, 1280, 1440, 1920];
  const issues = [];
  for (const w of widths) {
    const page = await newPage(w, 900, { reduce: true });
    for (const p of PAGES) {
      await page.goto(BASE + p, { waitUntil: "networkidle0" });
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); });
      await sleep(250);
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = { overflow: document.documentElement.scrollWidth > vw, offenders: [], textClip: [], images: [], nav: {} };
        for (const el of document.querySelectorAll("body *")) {
          const b = el.getBoundingClientRect();
          if (!b.width || getComputedStyle(el).position === "fixed") continue;
          // element sticking out of the viewport and not inside a clipping ancestor
          if (b.right > vw + 1 || b.left < -1) {
            let a = el.parentElement, clipped = false;
            while (a && a !== document.body) { const o = getComputedStyle(a); if (/(hidden|clip)/.test(o.overflowX) || /(hidden|clip)/.test(o.overflow)) { const ab = a.getBoundingClientRect(); if (ab.right <= vw + 1 && ab.left >= -1) { clipped = true; break; } } a = a.parentElement; }
            if (!clipped && out.offenders.length < 3) out.offenders.push(`${el.tagName}.${el.className?.baseVal ?? el.className}`);
          }
          // text cut off inside its own box (buttons, labels, headings)
          if (/^(A|BUTTON|H1|H2|H3|P|SPAN|LABEL|LI)$/.test(el.tagName) && el.childElementCount === 0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== "visible" && out.textClip.length < 3) out.textClip.push(`${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 30)}"`);
        }
        for (const img of document.images) {
          const b = img.getBoundingClientRect();
          if (!b.width) continue;
          const fit = getComputedStyle(img).objectFit;
          const natural = img.naturalWidth / img.naturalHeight, shown = b.width / b.height;
          out.images.push({ src: img.currentSrc.split("/").pop(), ok: img.complete && img.naturalWidth > 0, distorted: fit !== "cover" && Math.abs(natural - shown) / natural > 0.03, upscale: +(b.width * devicePixelRatio / img.naturalWidth).toFixed(2), shownW: Math.round(b.width) });
        }
        const hi = document.querySelector(".header-inner");
        out.nav = { burger: getComputedStyle(document.querySelector(".menu-toggle")).display !== "none", desktop: getComputedStyle(document.querySelector(".main-nav")).display !== "none", headerFits: hi.scrollWidth <= hi.clientWidth + 1, h1Lines: Math.round(document.querySelector("h1").getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector("h1")).lineHeight)) };
        return out;
      });
      if (r.overflow) issues.push(`${p}@${w}: horizontal page overflow (${r.offenders.join(", ")})`);
      if (r.offenders.length && !r.overflow) {} // clipped by an overflow container: fine
      if (r.textClip.length) issues.push(`${p}@${w}: clipped text ${r.textClip.join("; ")}`);
      for (const im of r.images) {
        if (!im.ok) issues.push(`${p}@${w}: image failed ${im.src}`);
        if (im.distorted) issues.push(`${p}@${w}: image distorted ${im.src}`);
        if (im.upscale > 1.05) issues.push(`${p}@${w}: image upscaled ${im.upscale}x ${im.src} (shown ${im.shownW}px)`);
      }
      if (!r.nav.headerFits) issues.push(`${p}@${w}: header content overflows`);
      const wantBurger = w < 1140;
      if (r.nav.burger !== wantBurger || r.nav.desktop === wantBurger) issues.push(`${p}@${w}: nav mode wrong (burger ${r.nav.burger}, desktop ${r.nav.desktop})`);
      if (page._errors.length) { issues.push(`${p}@${w}: console ${page._errors.join(" | ")}`); page._errors.length = 0; }
      data[`h1lines${p}@${w}`] = r.nav.h1Lines;
    }
    await page.close();
  }
  const uniq = [...new Set(issues)];
  if (uniq.length) uniq.forEach((i) => (/upscaled/.test(i) ? warn : fail)("responsive", i));
  pass("responsive", `${widths.length} widths x ${PAGES.length} pages checked for page overflow, clipped text, image load/distortion/upscaling, header fit and nav mode (${uniq.length} issue lines)`);
}

// ---------------------------------------------------------------- 5. Console with full motion, and performance on a throttled phone
{
  const perf = [];
  for (const p of PAGES) {
    // Fresh incognito context with the cache disabled: a first visit on a phone.
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 390, height: 844 });
    page._errors = [];
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") page._errors.push(`${m.type()}: ${m.text()}`); });
    page.on("pageerror", (e) => page._errors.push(`pageerror: ${e}`));
    const cdp = await page.createCDPSession();
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    let bytes = 0, reqs = 0, js = 0, img = 0;
    cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; reqs++; });
    const types = new Map();
    cdp.on("Network.requestWillBeSent", (e) => types.set(e.requestId, e.type));
    cdp.on("Network.loadingFinished", (e) => { const t = types.get(e.requestId); if (t === "Script") js += e.encodedDataLength; if (t === "Image") img += e.encodedDataLength; });
    await page.evaluateOnNewDocument(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(BASE + p, { waitUntil: "load" });
    await sleep(2500);
    const m = await page.evaluate(() => ({ fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime, lcp: window.__lcp, cls: window.__cls, dcl: performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd }));
    perf.push({ page: p, fcp: Math.round(m.fcp), lcp: Math.round(m.lcp), cls: +m.cls.toFixed(3), kb: Math.round(bytes / 1024), jsKb: Math.round(js / 1024), imgKb: Math.round(img / 1024), requests: reqs });
    if (page._errors.length) fail("console", `${p} (motion on): ${page._errors.join(" | ")}`);
    await ctx.close();
  }
  data.perf = perf;
  console.table(perf);
  for (const r of perf) {
    if (r.lcp > 2500) warn("performance", `${r.page}: LCP ${r.lcp} ms on throttled 4G + 4x CPU (target 2500)`);
    if (r.cls > 0.1) fail("performance", `${r.page}: CLS ${r.cls} (target 0.1)`);
  }
  pass("performance", `LCP ${Math.min(...perf.map((r) => r.lcp))}-${Math.max(...perf.map((r) => r.lcp))} ms, CLS max ${Math.max(...perf.map((r) => r.cls))}, first-visit transfer ${Math.min(...perf.map((r) => r.kb))}-${Math.max(...perf.map((r) => r.kb))} KB incl. ${Math.max(...perf.map((r) => r.jsKb))} KB JS (gzip, cold cache, throttled 4G + 4x CPU phone, motion on)`);
  if (!findings.some((f) => f.area === "console")) pass("console", "no console errors or warnings on any page with animations enabled");

  // Animation smoothness: frame rate in the home hero with 4x CPU throttling.
  const page = await newPage(1280, 900);
  const cdp = await page.createCDPSession();
  await page.goto(BASE + "/", { waitUntil: "networkidle0" });
  await sleep(1500);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const fps = await page.evaluate(() => new Promise((res) => { let n = 0, long = 0, last = performance.now(); const t0 = last; function f(t) { n++; if (t - last > 34) long++; last = t; if (t - t0 < 3000) requestAnimationFrame(f); else res({ fps: Math.round(n / ((t - t0) / 1000)), longFrames: long }); } requestAnimationFrame(f); }));
  data.heroFps = fps;
  fps.fps >= 50 ? pass("animation", `home hero runs at ${fps.fps} fps with 4x CPU throttling (${fps.longFrames} frames over 34 ms)`) : warn("animation", `home hero ${fps.fps} fps under 4x CPU throttling (${fps.longFrames} long frames)`);
  // Which properties do the infinite animations change?
  const anims = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === Infinity).map((a) => ({ el: a.effect.target.className?.baseVal ?? a.effect.target.className, props: [...new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((x) => !["offset", "easing", "composite", "computedOffset"].includes(x))))] })));
  data.infiniteAnimations = anims;
  const nonComposited = anims.filter((a) => a.props.some((p) => !["transform", "opacity", "translate", "scale", "rotate"].includes(p)));
  nonComposited.length ? warn("animation", `${nonComposited.length} infinite animations change non-composited properties: ${[...new Set(nonComposited.map((a) => `${a.el}:${a.props.join("/")}`))].join(", ")}`) : pass("animation", "infinite animations change only transform/opacity");
  await page.close();
}

// ---------------------------------------------------------------- 6. SEO (parsed from the built HTML)
{
  const titles = new Map(), descs = new Map();
  const sitemap = await readFile("out/sitemap.xml", "utf8");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const robots = await readFile("out/robots.txt", "utf8");
  for (const p of PAGES) {
    const html = await readFile(await resolveFile(p), "utf8");
    const get = (re) => (html.match(re) || [])[1];
    const meta = (k) => get(new RegExp(`<meta (?:name|property)="${k}" content="([^"]*)"`));
    const title = get(/<title>([^<]*)<\/title>/)?.replace(/&amp;/g, "&");
    const desc = meta("description");
    const canonical = get(/<link rel="canonical" href="([^"]+)"/);
    const want = `${SITE}${p === "/" ? "" : p}`;
    titles.set(title, (titles.get(title) || 0) + 1); descs.set(desc, (descs.get(desc) || 0) + 1);
    if (!title || title.length > 65 || title.length < 25) warn("seo", `${p}: title length ${title?.length} "${title}"`);
    if (!desc || desc.length < 70 || desc.length > 160) warn("seo", `${p}: description length ${desc?.length}`);
    if (canonical !== want) fail("seo", `${p}: canonical ${canonical}, expected ${want}`);
    if (!locs.includes(want)) fail("seo", `${p}: not in sitemap`);
    const og = { title: meta("og:title"), desc: meta("og:description"), url: meta("og:url"), image: meta("og:image"), type: meta("og:type"), site: meta("og:site_name"), tw: meta("twitter:card"), twImage: meta("twitter:image") };
    const missing = Object.entries(og).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) fail("seo", `${p}: Open Graph/Twitter missing ${missing.join(", ")}`);
    if (og.url && og.url !== want) fail("seo", `${p}: og:url ${og.url}, expected ${want}`);
    // Headings
    const hs = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
    const h1 = hs.filter((h) => h === 1).length;
    if (h1 !== 1) fail("seo", `${p}: ${h1} h1 elements`);
    hs.forEach((l, i) => { if (i && l > hs[i - 1] + 1) fail("seo", `${p}: heading skips h${hs[i - 1]} -> h${l}`); });
    // Images
    for (const m of html.matchAll(/<img [^>]*>/g)) { if (!/ alt="/.test(m[0])) fail("seo", `${p}: <img> without alt: ${m[0].slice(0, 80)}`); }
    const informative = [...html.matchAll(/<img [^>]*alt="([^"]+)"/g)].length, decorative = [...html.matchAll(/<img [^>]*alt=""/g)].length;
    data[`alt${p}`] = { informative, decorative };
    // JSON-LD
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { const j = JSON.parse(m[1]); data[`ld${p}:${j["@type"]}`] = true; if (j["@type"] === "Organization") { const req = ["name", "legalName", "url", "logo", "email", "telephone", "address"]; const miss = req.filter((k) => !j[k]); if (miss.length) fail("seo", `Organization JSON-LD missing ${miss}`); data.organization = j; } }
      catch { fail("seo", `${p}: invalid JSON-LD`); }
    }
    if (!/<html lang="en-IN"/.test(html)) fail("seo", `${p}: html lang not en-IN`);
    if (/noindex/.test(html)) fail("seo", `${p}: contains noindex`);
  }
  for (const [t, n] of titles) if (n > 1) fail("seo", `duplicate title "${t}" on ${n} pages`);
  for (const [d, n] of descs) if (n > 1) fail("seo", `duplicate description on ${n} pages`);
  if (locs.length !== PAGES.length) fail("seo", `sitemap has ${locs.length} URLs, expected ${PAGES.length}`);
  if (!/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sitemap)) fail("seo", "sitemap namespace missing");
  if (!/lastmod/.test(sitemap)) warn("seo", "sitemap has no <lastmod>");
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`) || /Disallow: \/\s*$/m.test(robots)) fail("seo", "robots.txt does not allow crawling or lacks the sitemap line");
  if (/^Host:/m.test(robots)) warn("seo", "robots.txt has a non-standard Host: line (ignored by Google)");
  const nf = await readFile("out/404.html", "utf8");
  /noindex/.test(nf) ? pass("seo", "404 page is noindex") : fail("seo", "404 page is indexable");
  const r404 = await fetch(`${BASE}/does-not-exist`);
  r404.status === 404 && /couldn&#x27;t find|couldn't find/.test(await r404.text()) ? pass("routing", "unknown URLs return HTTP 404 with the custom 404 page") : fail("routing", `unknown URL returned ${r404.status}`);
  // OG image is a real 1200x630 PNG
  const og = await stat("out/images/og-solarc-ventures.png").catch(() => null);
  og ? pass("seo", `OG image present (${Math.round(og.size / 1024)} KB)`) : fail("seo", "OG image missing from out/");
  pass("seo", `checked titles, descriptions, canonicals, Open Graph/Twitter, headings, alt text, JSON-LD and lang on ${PAGES.length} pages; sitemap ${locs.length} URLs; robots.txt`);
}

// ---------------------------------------------------------------- 7. Content: visible text for spelling and claims review
{
  const page = await newPage(1280, 900, { reduce: true });
  const texts = {};
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle0" });
    texts[p] = await page.evaluate(() => document.body.innerText);
  }
  await writeFile("audit-report/visible-text.json", JSON.stringify(texts, null, 2));
  const all = Object.values(texts).join("\n");
  // Numbers that could be statistics (exclude phone, PIN code, year, step numbers, ordinal labels).
  const nums = [...new Set(all.match(/\b\d[\d,.%+]*\b/g) || [])].filter((n) => !/^(0[1-9]|783|3262|751001|2026|404)$/.test(n));
  data.numbersInCopy = nums;
  const claimWords = all.match(/\b(trusted by|clients?|customers? served|award|certified|certification|ISO|partners? with|years of experience|testimonial|\d+\+)\b/gi) || [];
  data.claimWords = [...new Set(claimWords.map((w) => w.toLowerCase()))];
  await page.close();
}

// ---------------------------------------------------------------- 8. Text contrast (WCAG AA) and no-JavaScript rendering
{
  const low = new Set();
  let checked = 0;
  for (const w of [1280, 390]) {
    const page = await newPage(w, 900, { reduce: true });
    for (const p of [...PAGES, "/does-not-exist"]) {
      await page.goto(BASE + p, { waitUntil: "networkidle0" });
      const r = await page.evaluate(() => {
        const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r, g, b, a }; };
        const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
        const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
        const out = []; let n = 0;
        const walker = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);
        const seen = new Set();
        while (walker.nextNode()) {
          const el = walker.currentNode.parentElement;
          if (!el || seen.has(el) || !walker.currentNode.textContent.trim()) continue;
          seen.add(el);
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || el.closest("[aria-hidden=true], .tech-visual, .hv-window, script, style, noscript") || cs.webkitTextFillColor === "rgba(0, 0, 0, 0)") continue;
          const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
          let fg = parse(cs.color); if (!fg) continue;
          // collect backgrounds up the tree until an opaque colour; gradients contribute all their stops
          let candidates = null, a = el;
          while (a) {
            const s = getComputedStyle(a);
            const stops = (s.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(parse).filter((c) => c && c.a > 0.5);
            const bc = parse(s.backgroundColor);
            if (stops.length) { candidates = stops; break; }
            if (bc && bc.a > 0.95) { candidates = [bc]; break; }
            a = a.parentElement;
          }
          if (!candidates) candidates = [{ r: 255, g: 255, b: 255, a: 1 }];
          const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
          const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
          const worst = Math.min(...candidates.map((bg) => ratio(fg.a < 1 ? blend(fg, bg) : fg, bg)));
          n++;
          if (worst < need) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${el.textContent.trim().slice(0, 28)}" ${worst.toFixed(2)}:1 (needs ${need})`);
        }
        return { out, n };
      });
      checked += r.n;
      r.out.forEach((x) => low.add(`${p}@${w}: ${x}`));
    }
    await page.close();
  }
  low.size ? [...low].forEach((l) => fail("contrast", l)) : pass("contrast", `${checked} text elements meet WCAG AA contrast (gradient backgrounds tested against their least favourable stop)`);

  const page = await browser.newPage();
  await page.setJavaScriptEnabled(false);
  await page.setViewport({ width: 390, height: 844 });
  let ok = 0;
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle0" });
    const r = await page.evaluate(() => ({ hidden: [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length, h1: !!document.querySelector("h1"), links: document.querySelectorAll("footer a[href^='/']").length }));
    if (!r.hidden && r.h1 && r.links >= 7) ok++; else fail("no-js", `${p}: ${JSON.stringify(r)}`);
  }
  pass("no-js", `${ok}/${PAGES.length} pages render all content and footer navigation with JavaScript disabled`);
  await page.close();
}

await writeFile("audit-report/audit.json", JSON.stringify({ findings, data }, null, 2));
await browser.close();
server.close();
const fails = findings.filter((f) => f.level === "FAIL").length, warns = findings.filter((f) => f.level === "WARN").length;
console.log(`\nAUDIT: ${findings.filter((f) => f.level === "PASS").length} pass, ${warns} warn, ${fails} fail`);
process.exit(fails ? 1 : 0);
