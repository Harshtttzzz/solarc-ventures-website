# Final launch checklist: Solarc Ventures website

Prepared 8 Dec 2026. **Status: not ready to launch. Company decisions are still open.** Nothing has been deployed, no DNS has been changed and no legal text has been published.

`npm run prelaunch` checks the build and the launch gates in `lib/site.ts`. It exits with an error until every gate below is closed.

## 1. Confirmed and ready
- [x] **Seven pages built and audited** as a static export: 25 pass, 1 accepted warning, 0 failures. Section 6 has the re-run figures.
- [x] **Fonts self-hosted.** Montserrat and Inter are in `public/fonts` (`app/fonts.css`), so the build no longer contacts Google Fonts. It was verified with outbound access pointed at a dead proxy.
- [x] **Fonts visually identical.** All 7 pages at 390 and 1280 px are pixel-identical to the previous build, with the same rendered fonts (`npm run font-parity`).
- [x] **Company facts in one file.** The domain, both candidate addresses, the product claim switches, the form delivery mode and the legal-page gate are all in `lib/site.ts`.
- [x] **Contact form working** in its current mode: it opens the visitor's email app, addressed to info@solarcventures.in.
- [x] **Netlify Forms delivery path built and tested** against a local stand-in (18/18 checks). It is switched off.
- [x] **No tracking.** The site has no analytics, no tracking scripts and no first-party cookies or local storage (checked in the build). The only third-party content is the Google Maps embed on /contact-us.
- [x] **Email addresses and phone number** match the company profile: info@solarcventures.in and +91 783-783-3262.
- [x] **Directors' names, titles and photos** come from the company profile.

## 2. Pending company approvals
| # | Decision | Owner | Where it is applied | Detail |
|---|---|---|---|---|
| 1 | **Domain:** launch on `solarcventures.in`? Main address with or without `www`? | Company | `SITE_URL`, `DOMAIN_CONFIRMED` | `launch/DOMAIN-AND-DNS.md` |
| 2 | **Canva site:** the domain points to a Canva website (currently erroring). Can it be disconnected? | Company | DNS | `launch/DOMAIN-AND-DNS.md` §1 |
| 3 | **Address:** "4th Floor, One Janpath" (profile text) or "4th Floor, Sriya Square, 1 & 2, Janpath Road, Kharvela Nagar" (map listing in the profile)? Fix the Google listing name "Bizarc Ventures". | Company | `ADDRESS_SHOWN`, `MAP_QUERY`, `ADDRESS_CONFIRMED` | The site currently shows the profile text. **That is not a selection.** |
| 4 | **E-invoicing and GST filing:** live in production? | Tech | `PRODUCT_CLAIMS` (`verified` or `soften`) | Ticket **AB#1933** filed 8 Dec 2026 (assigned to Partha). Detail: `launch/LPG-GURU-CLAIMS-VERIFICATION.md` |
| 5 | **Hosting:** Netlify (recommended) or Cloudflare Pages; approval to create the account | Owner | n/a | `launch/DOMAIN-AND-DNS.md` §2–3 |
| 6 | **Contact form:** approve Netlify Forms; name the inbox that receives enquiries | Owner | `FORM_BACKEND` | `launch/CONTACT-FORM-OPTIONS.md` |
| 7 | **Optional:** director bios or LinkedIn links; vector (SVG) logo | Company | `lib/site.ts` | Nothing has been invented in the meantime |

## 3. Legal review requirements
- [ ] Lawyer reviews `legal-drafts/PRIVACY-POLICY-DRAFT.md`. Fill every `[CONFIRM]` and decide every `[LEGAL REVIEW]` item: the applicable law, the legal basis, rights, the grievance contact, retention, and the Google Maps consent question.
- [ ] Lawyer reviews `legal-drafts/TERMS-AND-CONDITIONS-DRAFT.md`, especially the liability and jurisdiction clauses.
- [ ] The company supplies its CIN, registered address and a privacy contact.
- [ ] If Netlify Forms is approved, add Netlify as the form processor in Privacy Policy §2.2. If another host is chosen, update §2.1.
- [ ] After approval, add `/privacy-policy` and `/terms-and-conditions` pages, footer links and sitemap entries. Then set `LEGAL_PAGES_APPROVED = true`. The drafts are deliberately not in the build.

## 4. Domain and DNS requirements
Today the DNS is at GoDaddy (`ns13/ns14.domaincontrol.com`). `@` and `www` point to Canva (`103.169.142.0`) and serve an error. Mail is Google Workspace.

- [ ] Approval: domain, main hostname and host (§2, items 1, 2 and 5).
- [ ] Before the change: screenshot the GoDaddy DNS page and lower the TTL on `@` and `www` to 600 seconds.
- [ ] Netlify (recommended): `A @ 75.2.60.5` and `CNAME www <site>.netlify.app`. Re-check both values in the Netlify dashboard.
- [ ] **Do not touch** the MX records, the SPF TXT or the google-site-verification TXT.
- [ ] Cloudflare Pages (alternative only): this requires a nameserver move. Check every MX and TXT record in the imported zone before switching.
- [ ] Optional email hardening, not a launch blocker: add a DMARC record.

## 5. Contact form configuration
- [ ] Approval of Netlify Forms and of the recipient inbox.
- [ ] Set `FORM_BACKEND = "netlify"`, build, then deploy to the preview URL.
- [ ] Confirm the "contact" form is detected in the Netlify dashboard, and set up the email notification. The recipient must confirm.
- [ ] Send a real test enquiry from the preview URL. It must reach the Netlify dashboard and the inbox, with Reply-To set to the sender.
- [ ] If the test fails, set `FORM_BACKEND = "mailto"` again. The current behaviour comes back exactly.

## 6. Final technical verification (run on the final build)
```
npm ci
npm run build
npm run lint && npm run typecheck
npm run qa             # 3 widths x 7 pages
npm run audit          # expect 25 pass, 1 warn (tv-pulse animation, accepted), 0 fail
npm run font-parity -- capture <dir>    # optional visual regression capture
npm run prelaunch      # must print "All launch gates closed"
```
If Netlify Forms is on: `NEXT_PUBLIC_FORM_BACKEND=netlify npm run build && npm run test:form-netlify`, then build again in the final mode.

**Last run, 8 Dec 2026, after this round of changes:**
- ESLint clean and tsc OK
- qa: 0 failures
- audit: 25 pass, 1 warn, 0 fail
- font parity: 14/14 views identical
- Netlify form test: 18/18
- prelaunch: 5 gates open (domain, address, e-invoicing, GST filing, legal pages)

## 7. Deployment steps (only after sections 2–6 are done and the owner approves)
1. Create the Netlify site from the repository or folder:
   - build command `npm run build`
   - publish directory `out`
   - Node 22 or later
   - deploy it as a plain static site (no Next.js server runtime is needed)
2. Check the deploy preview URL against section 8.
3. Add the custom domain in Netlify and make the DNS changes in section 4.
4. Wait for HTTPS to be issued, then confirm the redirect from `www` to the apex (or the reverse, as decided).
5. Make sure the canonical domain in the build (`SITE_URL`) matches the live hostname.

## 8. Post-deployment verification
- [ ] `https://solarcventures.in` loads over HTTPS with a valid certificate. `http://` and `www` redirect to it.
- [ ] Response headers from `public/_headers` are present: HSTS, nosniff, Referrer-Policy and X-Frame-Options. `/fonts/*` and `/_next/static/*` are cached for one year.
- [ ] Clean URLs work (`/about-us`), and an unknown URL returns HTTP 404 with the custom page.
- [ ] Text responses are compressed (gzip or brotli).
- [ ] All 7 pages, the header menu on mobile, footer links, the phone and email links, and the lpgguru.in link work.
- [ ] Contact form: a real submission arrives (Netlify mode), or the email app opens correctly (mailto mode).
- [ ] The map loads on /contact-us and shows the confirmed address.
- [ ] `robots.txt` and `sitemap.xml` load and use the live domain.
- [ ] Share preview: test one URL in a link-preview tool. The OG image should show.
- [ ] Google Search Console: the domain is already verified by TXT. Submit `sitemap.xml` and request indexing of the home page.
- [ ] PageSpeed Insights on mobile for the home page and /contact-us. Compare with the audit figures (LCP about 0.7 to 1.3 s on throttled 4G).
- [ ] Email still works after the DNS change: send to and from info@solarcventures.in.
- [ ] Record the launch in Ownr (`log_work`) with the live URL and date.
