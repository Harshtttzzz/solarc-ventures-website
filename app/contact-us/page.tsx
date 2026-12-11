import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Icon from "@/components/Icon";
import { FORM_BACKEND, MAP_QUERY, company, fullAddress } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/contact-us",
  title: "Contact Us: Bhubaneswar, Odisha",
  description:
    "Contact Solarc Ventures Private Limited, 4th Floor, One Janpath, Bhubaneswar, Odisha 751001. Email info@solarcventures.in or call +91 783-783-3262.",
  shareTitle: "Contact Solarc Ventures",
});

export default function Contact() {
  // Google's keyless embed format (search query, zoom 16).
  const mapSrc = `https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s${encodeURIComponent(MAP_QUERY)}!6i16`;
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;
  return (
    <>
      <PageHero
        tone="mint"
        crumbs={[{ href: "/contact-us", label: "Contact Us" }]}
        eyebrow="Contact us"
        title="Let's talk about your business"
        lead="Have an operational challenge, a software idea or a question about LPG Guru? Reach us by email or phone, or send an enquiry below."
      >
        <div className="contact-tiles">
          <a className="contact-tile" href={`mailto:${company.email}`}>
            <span className="tile-icon"><Icon name="mail" size={20} /></span>
            <small>Email</small>
            <strong>{company.email}</strong>
          </a>
          <a className="contact-tile" href={company.phoneHref}>
            <span className="tile-icon"><Icon name="phone" size={20} /></span>
            <small>Phone</small>
            <strong>{company.phoneDisplay}</strong>
          </a>
          <a className="contact-tile" href="#office">
            <span className="tile-icon"><Icon name="pin" size={20} /></span>
            <small>Office</small>
            <strong>{fullAddress}</strong>
          </a>
        </div>
      </PageHero>

      <section className="section">
        <div className="container contact-grid">
          <div className="form-card">
            <p className="label">Enquiry</p>
            <h2 className="h3">Send us a message</h2>
            <p className="muted">Fields marked * are required.</p>
            <ContactForm />
          </div>

          <aside className="office-card" id="office" aria-labelledby="office-title">
            <div className="office-head">
              <p className="label">Our office</p>
              <h2 id="office-title" className="h3">{company.legalName}</h2>
              <address>{fullAddress}, India</address>
            </div>
            <div className="office-map">
              <iframe
                title="Map showing the Solarc Ventures office on Janpath, Bhubaneswar"
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <ul className="office-links">
              <li><a href={directions} target="_blank" rel="noopener"><Icon name="pin" size={18} /> Get directions <Icon name="external" size={14} /></a></li>
              <li><a href={`mailto:${company.email}`}><Icon name="mail" size={18} /> {company.email}</a></li>
              <li><a href={company.phoneHref}><Icon name="phone" size={18} /> {company.phoneDisplay}</a></li>
              <li><a href={company.productUrl} target="_blank" rel="noopener"><Icon name="external" size={18} /> lpgguru.in</a></li>
            </ul>
          </aside>
        </div>
      </section>

      {/* What happens next: only what the site actually does */}
      <section className="section panel bg-ivory">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Next steps</p>
              <h2>Three ways to reach us</h2>
            </div>
            <p>Choose whichever suits you.</p>
          </div>
          <div className="next-steps">
            <div>
              <span className="tile-icon mint"><Icon name="mail" size={20} /></span>
              <div>
                <h3>Send the enquiry form</h3>
                <p>
                  {FORM_BACKEND === "mailto"
                    ? `Submitting opens your email app with your message addressed to ${company.email}. You then press send.`
                    : "Your message is sent to our team directly from this page."}
                </p>
              </div>
            </div>
            <div>
              <span className="tile-icon mint"><Icon name="phone" size={20} /></span>
              <div>
                <h3>Call us</h3>
                <p>Speak to us on <a href={company.phoneHref}>{company.phoneDisplay}</a>.</p>
              </div>
            </div>
            <div>
              <span className="tile-icon mint"><Icon name="external" size={20} /></span>
              <div>
                <h3>Looking at LPG Guru?</h3>
                <p>Product details are on <a href={company.productUrl} target="_blank" rel="noopener">lpgguru.in</a>.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
