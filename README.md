# Solarc Ventures corporate website

The corporate website for Solarc Ventures Private Limited, built on 8 Dec 2026 from the company profile PDF (`source-assets/Solarc_Ventures-company-profile.pdf`). **It has not been deployed.**

## Stack
- Next.js 15 (App Router) and TypeScript, exported as a static site (`out/`). It needs no server and can be hosted on any static host (Cloudflare Pages, Netlify, Azure Static Web Apps, S3 and similar).
- One design system in `app/globals.css`. The brand navy `#00006B` and accent `#3A95E2` were sampled from the company profile. Fonts are Montserrat for headings and Inter for body text.
- Company facts live in one place: `lib/site.ts`. Pages read from it.

## Commands
```
npm install
npm run assets     # rebuild optimised images from source-assets/ (logo, portraits, screenshots, OG image, favicons)
npm run dev        # http://localhost:3100
npm run build      # static export to out/ (type-check and lint run as part of the build)
npm run start      # serve out/ locally (clean URLs, 404 page, gzip) on http://localhost:3100
npm run lint       # ESLint
npm run qa         # serves out/ and checks every page at 360/768/1280 px; screenshots go to qa-report/
npm run audit      # full technical audit (links, clicks, form, 13 widths, performance, SEO, contrast, no-JS); report in audit-report/
npm run prelaunch  # lists the company decisions still open; exits 1 until all launch gates in lib/site.ts are closed
npm run font-parity -- capture <dir> | compare <a> <b>   # pixel and font comparison of two builds
npm run test:form-netlify   # after NEXT_PUBLIC_FORM_BACKEND=netlify npm run build: tests the Netlify Forms path
```

Launch documents: `FINAL-LAUNCH-CHECKLIST.md`, `launch/` (domain and DNS, contact form options, LPG Guru claims) and `legal-drafts/` (privacy policy and terms; drafts, not published).

## Hosting notes
- Deploy the contents of `out/`. The host must serve clean URLs (`/about-us` from `about-us.html`) and use `404.html` for unknown paths. Cloudflare Pages and Netlify do both by default.
- `public/_headers` sets security and caching headers on Cloudflare Pages and Netlify. On any other host, set the same headers in that host's configuration.
- Text files must be served compressed (gzip or brotli). All static hosts listed above do this automatically.
- Fonts are self-hosted (`public/fonts`, `app/fonts.css`), so the build needs no internet access. They are the same files `next/font/google` used before, and the output is pixel-identical. See `public/fonts/README.md`.

## Pages
| URL | Page |
|---|---|
| `/` | Home: hero, introduction, what we do, featured LPG Guru, industries, why choose us, closing CTA |
| `/about-us` | Introduction, mission, vision, working approach, expertise, industry focus, why Solarc Ventures |
| `/services` | Six services, each with what it means, the problem, how it helps and example use cases |
| `/products` | LPG Guru: introduction, problems, features, screenshots, benefits, links to lpgguru.in |
| `/industries` | LPG distribution in depth, plus logistics, finance, retail and other sectors as expansion areas |
| `/our-team` | The two directors, with photos from the company profile |
| `/contact-us` | Address, email, phone, enquiry form and map |

Also generated: `sitemap.xml`, `robots.txt`, a favicon and Apple icon, a 404 page, Open Graph tags with a share image, and Organization, BreadcrumbList and SoftwareApplication JSON-LD.

## Design system (refined 8 Dec 2026)
- **Colour:** brand navy `#00006B` with deeper navies for dark sections, white and a pale tint for reading surfaces, and cyan `#22D3EE` with electric blue `#3A95E2` as accents (gradients, focus rings, active states).
- **Type:** Montserrat 600–800 for headings and labels, Inter for body text, one fluid type scale defined in `app/globals.css`.
- **Shared components:** `Header` (sticky, shrinks on scroll, animated mobile menu with contact details), `PageHero` (breadcrumb, heading block and an optional `InfoCard` aside on every inner page), `InfoCard`, `ProductShowcase` (tabbed viewer of real LPG Guru screens with keyboard support), `HeroVisual` (illustration of the Solarc mark connected to its service areas), `CtaBand` and `Footer`.
- **Cards:** one card pattern (icon tile, optional index number, title, text, optional link) with the same hover: lift, accent bar, icon tile inverts.
- **Motion:** a staggered entrance on load, scroll reveals (fade and rise, or scale for media), pulses along the hero connections, and floating detail cards. All of it is switched off under `prefers-reduced-motion`, and content stays visible without JavaScript.

## Where content came from
| Content | Source |
|---|---|
| Company description, mission, expertise, industry focus, the four "why choose" points, LPG Guru capabilities | Company profile PDF |
| Logo | Rebuilt from the PDF's logo layers (white and navy versions in `public/images/`) |
| Director photos | Company profile PDF |
| Product screenshots | LPG Guru demo account (`org/departments/content/platform-map/shots/`), labelled as demo data on the site |
| Vision, service explanations, example use cases, industry challenges | Written for the site from the profile's stated purpose. They describe what each service is and are not claims about past projects |

The site contains no statistics, customer numbers, testimonials, client logos, awards, certifications, partnerships, pricing or biographies.

## Contact form
`FORM_BACKEND` in `lib/site.ts` sets how the form delivers.
- `"mailto"` (current): the form validates the enquiry, then opens the visitor's email app with the message addressed to info@solarcventures.in. The page says this before and after submission, so the form never claims a message was sent.
- `"netlify"`: the form posts to Netlify Forms (Akismet spam filter plus a honeypot field). The page reports "sent" only after Netlify accepts the post, and on failure it offers a pre-filled email instead. This is built and tested locally but not switched on. See `launch/CONTACT-FORM-OPTIONS.md`.

## Confirm before launch
The full list is in `FINAL-LAUNCH-CHECKLIST.md`, and `npm run prelaunch` enforces it.

1. **Domain.** `SITE_URL` in `lib/site.ts` is set to `https://solarcventures.in`, which matches the email domain. It is proposed, not confirmed. The domain's DNS is at GoDaddy (an earlier note here said Cloudflare, which was wrong). It currently points to a Canva website that returns an error. See `launch/DOMAIN-AND-DNS.md`.
2. **Address.** The profile text says "4th Floor, One Janpath". The Google Maps listing printed in the same profile shows "4th floor, Sriya Square, 1 & 2, Janpath Rd, Kharvela Nagar, Bhubaneswar 751001", under the name "Bizarc Ventures". Both are stored in `ADDRESS_CANDIDATES` in `lib/site.ts`. The site shows the profile text only because it was already in the build. Neither has been selected. Please confirm the exact address and correct the Google Business Profile name.
3. **LPG Guru capabilities.** E-invoicing, GST filing, HRMS and accounting are listed as in the company profile. HRMS and payroll appear in the demo screenshots. As of the 7 Dec 2026 product-claims check, e-invoicing and GST filing were not confirmed as live in production. Confirm them with tech before launch. Each claim has a switch in `PRODUCT_CLAIMS` (`lib/site.ts`): `"verified"` or `"soften"`. Softening keeps the layout. See `launch/LPG-GURU-CLAIMS-VERIFICATION.md`.
4. **Legal pages.** The profile footer mentions a Privacy Policy and Terms and Conditions, but supplied no text for them. Drafts for legal review are in `legal-drafts/`. They are not in the build and must not be published until approved.
5. **Director details.** Only names and titles are shown. Add biographies or LinkedIn profiles here if the directors want them.
