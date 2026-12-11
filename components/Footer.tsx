import Link from "next/link";
import Image from "next/image";
import { company, fullAddress, nav, services } from "@/lib/site";
import Icon from "./Icon";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Image src="/images/solarc-logo-white.png" alt="Solarc Ventures Pvt. Ltd." width={196} height={45} />
            <p>
              A Bhubaneswar-based software development company building customised, industry-specific solutions.
              Makers of <a href={company.productUrl} target="_blank" rel="noopener">LPG Guru</a>.
            </p>
          </div>
          <Link href="/contact-us" className="btn btn-light">Let&apos;s Talk <Icon name="arrow" size={16} /></Link>
        </div>

        <div className="footer-grid">
          <nav aria-labelledby="ft-company">
            <h2 className="footer-title" id="ft-company">Company</h2>
            <ul className="footer-links">
              {nav.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="ft-services">
            <h2 className="footer-title" id="ft-services">Services</h2>
            <ul className="footer-links">
              {services.map((s) => (
                <li key={s.id}><Link href={`/services#${s.id}`}>{s.title}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="footer-title">Get in touch</h2>
            <ul className="footer-contact">
              <li><Icon name="pin" size={18} /><span>{company.legalName}<br />{fullAddress}</span></li>
              <li><Icon name="mail" size={18} /><a href={`mailto:${company.email}`}>{company.email}</a></li>
              <li><Icon name="phone" size={18} /><a href={company.phoneHref}>{company.phoneDisplay}</a></li>
            </ul>
            <a href={company.productUrl} target="_blank" rel="noopener" className="footer-product">
              <span className="footer-product-label">Our product</span>
              <span className="footer-product-name">LPG Guru <Icon name="external" size={14} /></span>
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {company.legalName}. All rights reserved.</p>
          <a href="#top" className="back-to-top">Back to top <Icon name="arrow" size={14} className="icon-up" /></a>
        </div>
      </div>
    </footer>
  );
}
