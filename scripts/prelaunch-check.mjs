// Pre-launch gate: lists every company decision still open and exits 1 until all are closed.
// Reads the launch gates in lib/site.ts (Node 24 runs TypeScript files directly) and checks the build in out/.
// Usage: npm run prelaunch     (run after npm run build)
import { access, readFile } from "node:fs/promises";

const site = await import("../lib/site.ts");
const open = [];
const done = [];
const gate = (ok, label, how) => (ok ? done : open).push(ok ? label : `${label}\n      -> ${how}`);

gate(site.DOMAIN_CONFIRMED, `Domain ${site.SITE_URL} confirmed by the company`, "Confirm the domain, then set DOMAIN_CONFIRMED = true in lib/site.ts (change SITE_URL first if it differs).");
gate(site.ADDRESS_CONFIRMED, `Address confirmed (showing candidate "${site.ADDRESS_SHOWN}": ${site.company.address.line1})`, "Company confirms the exact address. Set ADDRESS_SHOWN (or add the confirmed address), update MAP_QUERY, then set ADDRESS_CONFIRMED = true.");
for (const [key, c] of Object.entries(site.PRODUCT_CLAIMS)) {
  gate(c.status !== "pending", `LPG Guru claim "${c.term}" resolved (status: ${c.status})`, `Tech verifies it in production -> status "verified", or set status "soften" in PRODUCT_CLAIMS.${key}.`);
}
gate(site.LEGAL_PAGES_APPROVED, "Privacy Policy and Terms approved and added to the site", "Legal review of legal-drafts/, add the pages and footer links, then set LEGAL_PAGES_APPROVED = true.");
if (site.LEGAL_PAGES_APPROVED) {
  for (const f of ["out/privacy-policy.html", "out/terms-and-conditions.html"]) {
    try { await access(f); done.push(`${f} exists`); } catch { open.push(`${f} missing\n      -> LEGAL_PAGES_APPROVED is true but the page is not in the build.`); }
  }
}
gate(true, `Contact form backend: ${site.FORM_BACKEND}`, "");
if (site.FORM_BACKEND === "netlify") {
  const html = await readFile("out/contact-us.html", "utf8").catch(() => "");
  gate(/data-netlify="true"/.test(html), "Built contact form carries data-netlify", "Rebuild after setting FORM_BACKEND.");
}
try {
  const html = await readFile("out/index.html", "utf8");
  gate(!/fonts\.googleapis|fonts\.gstatic/.test(html), "No runtime requests to Google Fonts", "Fonts must load from /fonts.");
  gate(html.includes(`${site.SITE_URL}`), `Build uses ${site.SITE_URL} in canonicals`, "Rebuild after changing SITE_URL.");
} catch {
  open.push("No build found in out/\n      -> Run npm run build first.");
}

console.log("Closed:");
done.forEach((d) => console.log(`  [x] ${d}`));
console.log(`\nOpen (${open.length}):`);
open.forEach((d) => console.log(`  [ ] ${d}`));
console.log(open.length ? "\nNOT READY TO LAUNCH" : "\nAll launch gates closed");
process.exit(open.length ? 1 : 0);
