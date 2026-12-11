# Technical and functional audit, 8 Dec 2026

Method: `npm run audit` (`scripts/audit.mjs`) tests the built site in headless Chrome. It parses the exported HTML and fetches external links live. Final run: **25 pass, 1 warning, 0 failures.** Raw results are in `audit-report/audit.json`, and the visible text of every page is in `audit-report/visible-text.json`.

## What was tested
| Area | Test | Result |
|---|---|---|
| Links | 39 unique hrefs: internal routes, anchors, mailto, tel and external links (lpgguru.in and Google Maps fetched live) | 39/39 resolve |
| Header nav | All 7 links clicked from all 7 pages; checked landing URL, H1 and active state | 49/49 |
| CTAs and cards | Every internal button, card, text link and info-card row clicked; in-page targets checked to be in view | 42/42 |
| Footer | Every internal footer link clicked; back-to-top returns to the top | 15/15 |
| Mobile nav | Each item tapped at 390 px: menu opens full height, navigates, closes, unlocks scrolling; Escape closes it; closed menu is inert | 7/7 |
| Contact form | 6 invalid cases (inline errors, aria-invalid, focused summary); error clears on edit; valid submission builds a correct mailto (recipient, subject, all fields, special characters, line breaks); confirmation uses role=status; reset; Enter submits; longest message stays under the mailto limit | Pass |
| Responsive | 13 widths (320 to 1920 px) × 7 pages: page overflow, clipped text, image load, distortion and upscaling, header fit, nav mode at the 1139/1140 px breakpoint | 0 issues |
| Performance | Cold cache, throttled 4G (1.6 Mbps, 150 ms) with 4x CPU on a phone | LCP 0.68–1.26 s, CLS 0, 296–326 KB per first visit (123 KB of it JS) |
| Animation | Home hero frame rate with 4x CPU throttling | 60 fps, 0 long frames |
| Console | All pages with motion enabled | No errors or warnings |
| SEO | Titles, descriptions, canonicals, Open Graph and Twitter tags, heading order, alt text, JSON-LD, lang, sitemap, robots, 404 noindex and HTTP 404 status | Pass |
| Contrast | 1,542 text elements at 1280 and 390 px, against WCAG AA | Pass |
| No JavaScript | Content and navigation render with JavaScript disabled | 7/7 |
| Spelling | aspell (British English) on all visible text | Only proper nouns and technical terms flagged; British spellings used throughout |

## Issues found and fixed
1. **Mobile menu stayed open** when the visitor tapped the page they were already on. Links now close the menu.
2. **Social sharing tags lost on every page.** Next.js replaces nested metadata, so each page dropped `og:image`, `og:type`, `og:site_name` and `twitter:image`. A shared helper, `lib/seo.ts`, now gives every page the full set.
3. **Two meta descriptions were too long** (168 and 161 characters). Both are now 143–145 characters.
4. **Layout shift on a slow first visit** (CLS 0.104 on home). The headline re-wrapped when Montserrat loaded. Headings now use `font-display: optional`. CLS is 0, and Montserrat still loads on normal and 4G connections (verified).
5. **Serif fallback font.** There was no generic sans-serif fallback, so devices without Arial showed headings in a serif font while the font loaded. Sans-serif fallbacks are added to both fonts (verified).
6. **Hero text missed the first paint.** The fade-in made Chrome skip the headline as the largest element on Services and Industries. Headline text now only rises, with no fade.
7. **Long messages could break the mail link.** A 3,000-character message produced a 3,151-character mailto, which some mail clients truncate. The message is now capped at 1,000 characters with a live counter and a note to email directly for longer details.
8. **Images:** removed an unused 800 px screenshot. The logos dropped from 15 KB to 5 KB each and the SV mark from 26 KB to 6 KB, still sharp on 2x screens (verified).
9. **Structured data:** the Organization used an invalid `owns` property and listed the directors as `employee`. The directors are now `member` roles (Director), and WebSite and SoftwareApplication `author` data are added.
10. **robots.txt** had a non-standard `Host:` line, now removed. The sitemap now has `<lastmod>`.
11. **Button labels** mixed Title Case and sentence case. All buttons now use Title Case, matching the brief.
12. **Decorative "01–07" numbers** were exposed to screen readers and had low contrast. They are now `aria-hidden`.
13. **Hero animations ran while off screen.** They now pause when the hero is out of view.
14. **Tooling:**
    - `npm start` downloaded `serve` at runtime; it is replaced by `scripts/serve.mjs`, which serves clean URLs and the 404 page and gzips files.
    - `next lint` (deprecated) is replaced by the ESLint CLI.
    - An ESLint config warning is fixed.
    - `public/_headers` adds security and caching headers.

## Remaining
- **WARN, accepted:** the hero's pulse lines animate `stroke-dashoffset`, which is not GPU-composited. It is measured at 60 fps under 4x CPU throttling and paused off screen.
- **Build depends on Google Fonts.** One build failed on a transient Google Fonts error and passed on retry. Self-hosting the fonts would remove this dependency.
- **Next.js prefetches linked pages.** Header links prefetch the other pages' data (about 40 KB gzip in total) once the browser is idle. This is the Next.js default and makes navigation instant. It is not counted in the first-visit figures above.
- **Content needing owner input:** the domain, the exact address, the e-invoicing and GST filing claims, the privacy and terms pages, and a real form backend (see README, "Confirm before launch").

## Re-run after pre-launch changes, 8 Dec 2026
Changes since the audit above:
- Fonts are self-hosted.
- Launch gates were added to `lib/site.ts`.
- The claim wording now reads from `PRODUCT_CLAIMS`.
- A dormant Netlify Forms path was added to the contact form.

Results on a clean build made with outbound network access blocked:
- **Audit:** 25 pass, 1 warning (the same accepted `tv-pulse` animation), 0 failures. LCP 672–1008 ms, CLS 0, 297–327 KB per first visit.
- **`npm run qa`:** 0 failures. ESLint is clean and tsc is OK.
- **`npm run font-parity`:** all 14 views (7 pages at 390 and 1280 px) are pixel-identical to the Google Fonts build, with the same rendered fonts.
- **`npm run test:form-netlify`** (Netlify-mode build, local stand-in): 18/18.
- **`npm run prelaunch`:** 5 gates open (domain, address, e-invoicing, GST filing, legal pages). Tech verification is ticketed as AB#1933.
