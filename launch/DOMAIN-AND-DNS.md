# Domain and DNS plan: solarcventures.in

Status: **proposed domain, not confirmed by the company.** No DNS record has been changed and nothing has been deployed.

## 1. What the domain looks like today
Checked on 8 Dec 2026 using public DNS, RDAP registry data and HTTP requests. No account access was used.

| Item | Finding |
|---|---|
| Registrar | GoDaddy |
| Registered / expires | 8 Nov 2023 / 8 Nov 2029 |
| Registry status | client transfer, delete, renew and update prohibited (registrar locks, normal for a protected domain) |
| DNSSEC | Off |
| Nameservers | `ns13.domaincontrol.com`, `ns14.domaincontrol.com`, which is **GoDaddy DNS, not Cloudflare**. The earlier README note saying the domain was on Cloudflare was wrong and has been corrected. |
| `A @` | `103.169.142.0`, a network registered to Canva Pty Ltd (APNIC) |
| `A www` | `103.169.142.0` (same Canva address) |
| `TXT` | `canva-domain-verify=…`: the domain was connected to a **Canva website** |
| Website response | HTTP returns `409` with body `error code: 1001`. HTTPS fails at the TLS handshake. **No working website is served today.** |
| `MX` | Google Workspace (`aspmx.l.google.com` and `alt1` to `alt4`). `info@solarcventures.in` mail runs on this. **Must not change.** |
| `TXT` (SPF) | `v=spf1 include:dc-aa8e722993._spfm.solarcventures.in ~all`, which resolves to `include:_spf.google.com`. **Keep.** |
| `TXT` | `google-site-verification=…` (Google Search Console ownership). **Keep.** |
| DMARC / CAA | None. Optional email-hardening item, not a launch blocker. |

### Questions for the company before any DNS change
1. Is `solarcventures.in` the domain to launch on? Should the main address be the bare domain or `www`? The build uses `https://solarcventures.in` (no `www`).
2. Is the Canva website connection still wanted anywhere? Pointing the domain at the new site disconnects it.
3. Who holds the GoDaddy login? DNS records can be edited there without lifting the registrar locks. A nameserver move (Cloudflare option only) may need the update lock lifted.

## 2. Recommended: Netlify, keeping DNS at GoDaddy
This option needs no nameserver change, so the Google Workspace email records are never moved or re-created. Netlify also provides the recommended contact form backend (see `CONTACT-FORM-OPTIONS.md`).

Records to change at GoDaddy (only after approval, and only after the Netlify site exists):

| Action | Type | Name | Value | Note |
|---|---|---|---|---|
| Replace | A | `@` | `75.2.60.5` | Netlify's apex load balancer. GoDaddy does not offer ALIAS at the apex, so Netlify's documented A-record fallback applies. |
| Replace | CNAME (was A) | `www` | `<site-name>.netlify.app` | The site name is known once the Netlify site is created. |
| Keep | MX ×5 | `@` | Google Workspace | Unchanged |
| Keep | TXT | `@` | SPF, google-site-verification | Unchanged |
| Optional, later | TXT | `@` | `canva-domain-verify=…` | Remove only if the company confirms Canva is no longer used |

Netlify settings: add `solarcventures.in` as the primary domain (Netlify then adds `www` and redirects it to the primary). HTTPS is issued automatically once DNS resolves.

Source: Netlify docs, "Configure external DNS" (apex `A 75.2.60.5` or ALIAS `apex-loadbalancer.netlify.com`; `www` CNAME to the site's `netlify.app` subdomain). Re-check the IP in the Netlify dashboard's "Pending DNS verification" panel on the day, because Netlify shows the value to use there.

## 3. Alternative: Cloudflare Pages
Cloudflare Pages can serve an apex domain only if the whole zone moves to Cloudflare nameservers (Cloudflare docs, "Custom domains"). That means:
1. Create a Cloudflare zone for `solarcventures.in`. Check that the import copied **all 5 MX records, the SPF TXT and the google-site-verification TXT** exactly.
2. Change the nameservers at GoDaddy. The registrar update lock may need lifting.
3. Add the custom domain in the Pages project. Cloudflare creates the CNAME itself.
4. Add a redirect rule from `www` to the apex.

If any email record is missed during the nameserver move, mail to `info@` stops. That risk is the main reason Netlify is recommended here. Cloudflare Pages remains a sound choice if the company prefers Cloudflare for other reasons.

## 4. Change procedure (either host)
1. Get written approval for the host, the domain and the main hostname (with or without `www`).
2. Two days before: screenshot the GoDaddy DNS page (rollback record) and lower the TTL on `@` and `www` to 600 seconds.
3. Deploy to the host's preview URL and run the post-deployment checks there (`FINAL-LAUNCH-CHECKLIST.md`, section 8).
4. Change only the `@` and `www` records listed above.
5. Verify with `dig +short solarcventures.in A`, `dig +short www.solarcventures.in`, `dig +short solarcventures.in MX` (must still show Google), then `curl -I https://solarcventures.in`.
6. **Rollback:** restore `A @ 103.169.142.0` and `A www 103.169.142.0`, the values recorded above. Note that these currently serve an error page.
