# Contact form: options and recommendation

**Today:** the form validates the enquiry, then opens the visitor's email app with the message addressed to `info@solarcventures.in`. It works and has been tested, but the enquiry is lost if the visitor has no email app set up or never presses send. It stays in place until a replacement is configured and tested.

**Recommendation: Netlify Forms**, together with hosting the site on Netlify (see `DOMAIN-AND-DNS.md`). No account has been created and nothing has been configured.

## Comparison
Prices and limits were checked on 8 Dec 2026 from each provider's pricing or documentation pages. Confirm them again when you sign up.

| Option | Cost | Setup | Spam protection | Email notifications | Fit with this site |
|---|---|---|---|---|---|
| **Netlify Forms** (recommended) | No charge: "Form submissions: Free … free and unlimited" on credit-based plans. Hosting is on the Free plan (300 credits a month; each production deploy uses 15). | Host on Netlify, then switch `FORM_BACKEND` to `"netlify"`. **The code is already written and was tested locally (18/18 checks).** | Akismet filters every submission; honeypot field (already added); optional reCAPTCHA 2 | Set in the Netlify dashboard. Recipients must be team members or confirm by email. The `email` field becomes the Reply-To. | Best. No extra vendor, no keys in the page, the site's own accessible form is kept, and DNS stays at GoDaddy. |
| Formspree | Free: 50 submissions a month, 30-day retention. Personal: $15/month (or $10/month billed yearly) for 200 a month. | Account, form ID in the code. Works on any host. | Formshield (machine learning), custom reCAPTCHA | Yes. The free plan allows 2 linked emails. | Good, but the free limits are low and paid plans are a recurring USD cost. |
| Web3Forms | Free tier reported at 250 submissions a month by third-party reviews (the official pricing page blocked automated reading). Paid prices are reported inconsistently. | Access key placed in the page (public by design). Works on any host. | hCaptcha on free. Turnstile and reCAPTCHA v3 are paid features (official docs). | Sends to the account email | Acceptable, but the pricing could not be confirmed from the source. |
| Cloudflare Pages Function + Turnstile | Pages and Turnstile have free tiers. Sending the email needs an email API. Cloudflare Email Routing would replace the Google Workspace MX records, so it cannot be used. | Custom server code, a third-party email API and secrets, plus moving the nameservers to Cloudflare | Turnstile (strong) | Through the chosen email API | Most work, most moving parts, and a risk to email |
| Zoho Forms | Free: 500 submissions a month, 3 forms | A Zoho account, then an embedded Zoho form (iframe) | Zoho CAPTCHA, reCAPTCHA, Turnstile | Yes | Poor. It replaces the site's own form, validation and design with an embedded form, which would undo tested accessibility and audit results. |
| Keep the email app (current) | Free | None | Not needed | The visitor sends it themselves | Works, but enquiries leak when visitors don't press send |

## Why Netlify Forms
1. **Lowest risk to email.** Netlify can host the apex domain with GoDaddy DNS. Cloudflare Pages would need a nameserver move, which puts the Google Workspace MX records at risk.
2. **No extra spend or vendor.** Form submissions are free on Netlify's credit plans, and the site fits the Free plan. It is about 300 KB per first visit, and bandwidth costs 20 credits per GB.
3. **Already built and tested.** `FORM_BACKEND = "netlify"` in `lib/site.ts` switches the form to post to Netlify. `npm run test:form-netlify` (after a Netlify-mode build) checks 18 things against a local stand-in for Netlify:
   - The exported HTML carries everything Netlify needs to detect the form.
   - Validation still blocks bad input.
   - One clean POST is sent with every field intact, including special characters and line breaks.
   - The page says "sent" only after the server accepts the message.
   - On a server error, the page offers a pre-filled email instead and keeps the visitor's text.

### Things to know
- **Free plan pause:** Netlify's docs say a Free-plan team that uses up its monthly credits has all its sites paused ("Site not available"), and forms stop receiving submissions until the next cycle. Extra credits cannot be bought on Free. At this site's size that is unlikely, but watch the usage emails (sent at 50%, 75% and 90%). The Personal plan ($9/month, 1,000 credits) removes most of this risk.
- **Where data goes:** submissions are stored in the Netlify dashboard and emailed from Netlify's shared sender. The Privacy Policy draft has a placeholder for this, to fill in once the choice is approved.
- **Notification recipient:** decide who receives enquiries (for example `info@solarcventures.in`). That address must accept Netlify's confirmation email.

## Switch-over steps (after approval)
1. Owner approves Netlify and creates the team account. The site does not create accounts.
2. Set `FORM_BACKEND` to `"netlify"` in `lib/site.ts`, build, and deploy to the Netlify preview URL.
3. Netlify dashboard: confirm the form "contact" was detected, enable form detection if asked, and add the email notification to the chosen inbox.
4. Send a real test enquiry from the preview URL. Confirm it appears in Netlify, the email arrives, and Reply-To is the visitor's address. Then test a honeypot submission.
5. Update the Privacy Policy section on the contact form (Netlify as processor) before the page goes live.
6. If anything fails, set `FORM_BACKEND` back to `"mailto"` and redeploy. The current behaviour returns exactly.

Sources: netlify.com/pricing; docs.netlify.com (Forms usage and billing, Spam filters, Notifications, Billing FAQ for credit-based plans, Configure external DNS); formspree.io/plans; docs.web3forms.com (pro features); zoho.com/forms/pricing; developers.cloudflare.com/pages/configuration/custom-domains.
