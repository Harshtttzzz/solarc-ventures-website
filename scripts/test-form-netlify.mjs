// Tests the contact form's Netlify Forms path against a local stand-in for Netlify (no account needed).
// Usage: NEXT_PUBLIC_FORM_BACKEND=netlify npm run build && node scripts/test-form-netlify.mjs
// Then rebuild normally (npm run build) so out/ goes back to the current mailto form.
import http from "node:http";
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import { createServer } from "./serve.mjs";

const PORT = 3141;
let mode = "ok";
const posts = [];
const statics = createServer();
const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      posts.push({ type: req.headers["content-type"], body: Object.fromEntries(new URLSearchParams(body)) });
      res.writeHead(mode === "ok" ? 200 : 500, { "content-type": "text/plain" });
      res.end(mode);
    });
    return;
  }
  statics.emit("request", req, res);
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const results = [];
const check = (ok, msg) => { results.push(ok); console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); };

// 1. Static HTML carries what Netlify's deploy-time form detection needs.
const html = await readFile("out/contact-us.html", "utf8");
check(/<form[^>]*name="contact"[^>]*data-netlify="true"|<form[^>]*data-netlify="true"[^>]*name="contact"/.test(html), "exported HTML has <form name=\"contact\" data-netlify=\"true\">");
check(/netlify-honeypot="website-url"/.test(html) && /name="website-url"/.test(html), "honeypot attribute and field are in the exported HTML");
check(/<input type="hidden" name="form-name" value="contact"/.test(html), "hidden form-name input is in the exported HTML");
for (const f of ["name", "company", "email", "phone", "subject", "message"]) check(new RegExp(`name="${f}"`).test(html), `field "${f}" is in the exported HTML`);

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
async function fillAndSend(page) {
  await page.type("#f-name", "Test Person");
  await page.type("#f-company", "Test & Co");
  await page.type("#f-email", "test@example.com");
  await page.type("#f-phone", "+91 98765 43210");
  await page.select("#f-subject", "LPG Guru");
  await page.type("#f-message", "Line one with ünïcode & symbols ₹\nLine two.");
  await page.click("button[type=submit]");
}

// 2. Successful delivery.
let page = await browser.newPage();
await page.goto(`http://127.0.0.1:${PORT}/contact-us`, { waitUntil: "networkidle0" });
check((await page.$eval("button[type=submit]", (b) => b.textContent.trim())).startsWith("Send Message"), "button reads Send Message");
await page.click("button[type=submit]");
check((await page.$$(".field-error")).length >= 3 && posts.length === 0, "invalid form shows errors and posts nothing");
await fillAndSend(page);
await page.waitForSelector(".form-success", { timeout: 5000 });
const p = posts.at(-1)?.body || {};
check(posts.length === 1 && posts[0].type === "application/x-www-form-urlencoded", "one urlencoded POST to /");
check(p["form-name"] === "contact" && p["website-url"] === "", "POST carries form-name=contact and an empty honeypot");
check(p.name === "Test Person" && p.company === "Test & Co" && p.email === "test@example.com" && p.phone === "+91 98765 43210" && p.subject === "[Website] LPG Guru: Test Person" && p.message === "Line one with ünïcode & symbols ₹\nLine two.", "all fields arrive intact (special characters, line break); subject is the notification subject line");
check(/has been sent/.test(await page.$eval(".form-success", (e) => e.textContent)) && (await page.$eval(".form-success", (e) => e.getAttribute("role"))) === "status", "success message shown only after acceptance, announced with role=status");
await page.click(".form-success button");
check((await page.$eval("#f-name", (e) => e.value)) === "", "Write Another Message resets the form");
await page.close();

// 3. Failed delivery falls back to email, and never claims success.
mode = "fail";
page = await browser.newPage();
await page.goto(`http://127.0.0.1:${PORT}/contact-us`, { waitUntil: "networkidle0" });
await fillAndSend(page);
await page.waitForSelector(".form-errors[role=alert]", { timeout: 5000 });
const fallback = await page.$eval(".form-errors a[href^='mailto:']", (a) => a.getAttribute("href"));
check(!(await page.$(".form-success")) && fallback.startsWith("mailto:info@solarcventures.in?subject="), "server error shows an alert with a pre-filled mailto fallback, no success message");
check(await page.$eval("#f-message", (e) => e.value.length > 0), "visitor's text is kept after a failure");
await page.close();

await browser.close();
server.close();
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed}/${results.length} netlify-mode checks passed`);
process.exit(failed ? 1 : 0);
