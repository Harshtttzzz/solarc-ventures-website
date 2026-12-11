import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import Icon from "@/components/Icon";
import ProductShowcase from "@/components/ProductShowcase";
import CtaBand from "@/components/CtaBand";
import { company, homeCapabilities, industries, lpgGuruCapabilities, lpgGuruValue, whyChoose } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "Solarc Ventures | Software Development Company in Bhubaneswar",
  description:
    "Solarc Ventures builds customised, industry-specific software that simplifies operations and supports growth. Based in Bhubaneswar, Odisha. Makers of LPG Guru.",
  absoluteTitle: true,
});

export default function Home() {
  const lpg = industries[0];
  const others = industries.slice(1);
  return (
    <div className="home">
      {/* Hero: copy on the ivory page, a real LPG Guru screen on a dusty-blue panel */}
      <section className="home-hero">
        <div className="container">
          <div className="home-hero-grid">
            <div className="home-hero-copy">
              <p className="label enter">Software development company · Bhubaneswar, India</p>
              <h1 className="enter enter-1">Software built around the way your industry works.</h1>
              <p className="lead enter enter-2">
                Solarc Ventures develops customised, industry-specific software solutions that help businesses simplify
                operations, improve efficiency, and accelerate growth.
              </p>
              <div className="btn-row enter enter-3">
                <Link href="/contact-us" className="btn btn-primary btn-lg">Talk to Our Team <Icon name="arrow" size={18} /></Link>
                <Link href="/services" className="btn btn-outline btn-lg">Explore Our Services</Link>
              </div>
            </div>
            <div className="home-hero-media enter enter-2">
              <div className="hv-window">
                <div className="hv-bar"><i /><i /><i /><span>LPG Guru · All modules</span></div>
                <Image
                  src="/images/lpgguru-modules.webp"
                  alt="LPG Guru home screen listing modules including CRM, IVRS, daily operations, inventory, accounts, tickets, credit management, HRMS and payroll, and billing"
                  width={1440}
                  height={900}
                  sizes="(max-width: 1000px) 90vw, 640px"
                  priority
                />
              </div>
              <div className="shot-detail" aria-hidden="true">
                <Image src="/images/lpgguru-quick-actions.webp" alt="" width={480} height={480} sizes="220px" loading="eager" />
              </div>
            </div>
          </div>
          <p className="home-hero-note">Screens from LPG Guru, our flagship product (demo account).</p>
          <ul className="fact-row">
            <li><strong>Headquartered</strong><span>Bhubaneswar, Odisha</span></li>
            <li><strong>Flagship product</strong><span>LPG Guru</span></li>
            <li><strong>Focus</strong><span>Industry-specific software</span></li>
            <li><strong>After launch</strong><span>Ongoing support and maintenance</span></li>
          </ul>
        </div>
      </section>

      {/* Who we are: one statement, then the detail in a narrower column */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">Who we are</p>
            <h2>A software company built around how industries actually work</h2>
            <Link href="/about-us" className="text-link">More about Solarc Ventures <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="col-start-6">
            <p className="statement">
              Solarc Ventures Private Limited is a software development company based in Bhubaneswar, Odisha. We create
              customised, industry-specific software that helps businesses run more efficiently, streamline their
              operations and grow.
            </p>
            <p className="muted prose">
              Every industry has its own operational hurdles, and generic software rarely understands them. We bridge
              that gap: we work closely with each business to understand its processes, then build scalable,
              user-friendly software around them, so teams can spend less time on routine work and more on their core
              strengths.
            </p>
            <div className="intro-points white-card">
              <div><h3>What we do</h3><p>Design and develop custom and industry-specific software.</p></div>
              <div><h3>What we solve</h3><p>Manual, repetitive and disconnected operations.</p></div>
              <div><h3>How we work</h3><p>In close collaboration, from requirements to ongoing support.</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* What we do: a ruled list of services, heading held on the left */}
      <section className="section bg-mint panel">
        <div className="container grid-12">
          <div className="col-4 sticky">
            <p className="label">What we do</p>
            <h2>Capabilities aligned to real business needs</h2>
            <p className="muted">Six areas where our expertise helps businesses replace manual effort with dependable software.</p>
            <Link href="/services" className="text-link">All services in detail <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="col-start-6 card-list">
            {homeCapabilities.map((c) => (
              <Link key={c.title} href={c.href} className="svc-row card-link">
                <span className="tile-icon"><Icon name={c.icon} size={20} /></span>
                <div>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </div>
                <Icon name="arrow" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LPG Guru: the page's one navy band */}
      <section className="product-band bg-blue panel on-light" aria-labelledby="lpg-guru-heading">
        <div className="container">
          <div className="product-band-head">
            <div>
              <p className="label">Featured product</p>
              <h2 id="lpg-guru-heading">LPG Guru: one platform for LPG distribution management</h2>
            </div>
            <p>
              LPG Guru is Solarc Ventures&apos; flagship software, an integrated platform designed for the daily realities of
              LPG distributors. It brings customer management, operations, staff and finances into one place.
            </p>
          </div>
          <div className="product-band-grid">
            <ProductShowcase />
            <div className="white-card product-facts">
              <p className="mini-label">What it brings together</p>
              <ul className="cap-list">
                {lpgGuruCapabilities.map((c) => (
                  <li key={c.title}><Icon name={c.icon} size={18} />{c.title}</li>
                ))}
              </ul>
              <p className="mini-label">Why it matters</p>
              <ul className="check-list">
                {lpgGuruValue.map((v) => <li key={v}><Icon name="check" size={18} />{v}</li>)}
              </ul>
              <div className="btn-row">
                <Link href="/products" className="btn btn-primary btn-lg">Product Details <Icon name="arrow" size={18} /></Link>
                <a href={company.productUrl} className="btn btn-outline btn-lg" target="_blank" rel="noopener">
                  Visit lpgguru.in <Icon name="external" size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industries: the live industry as a sage feature, the expansion areas as a ruled list */}
      <section className="section">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Industries we focus on</p>
              <h2>Built for LPG distribution. Open to what comes next.</h2>
            </div>
            <p>
              Our current work is in LPG distribution through LPG Guru. We are committed to addressing operational
              challenges in other industries too, and we welcome conversations with businesses in these sectors.
            </p>
          </div>
          <div className="grid-12">
            <Link href={`/industries#${lpg.id}`} className="ind-feature on-white col-7">
              <div className="ind-feature-copy">
                <span className="tag tag-live">{lpg.statusLabel}</span>
                <h3>{lpg.title}</h3>
                <p>{lpg.text}</p>
                <span className="text-link">See how LPG Guru helps <Icon name="arrow" size={16} /></span>
              </div>
              <div className="ind-feature-shot" aria-hidden="true">
                <Image src="/images/lpgguru-payroll-800.webp" alt="" width={800} height={500} sizes="(max-width: 1000px) 85vw, 600px" />
              </div>
            </Link>
            <div className="col-5 card-list ind-list">
              {others.map((ind) => (
                <Link key={ind.id} href={`/industries#${ind.id}`}>
                  <span className="tile-icon sage"><Icon name={ind.icon} size={20} /></span>
                  <div><h3>{ind.title}</h3><p>{ind.text}</p></div>
                  <span className="tag tag-future">{ind.statusLabel}</span>
                </Link>
              ))}
            </div>
          </div>
          <p className="fine-print">
            <Icon name="compass" size={16} /> Logistics, finance, retail and other sectors are areas for customised
            solutions. We do not yet have products for these industries.
          </p>
        </div>
      </section>

      {/* Why Solarc: four commitments as white cards on dusty blue */}
      <section className="section bg-blue panel">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">Why Solarc Ventures</p>
            <h2>A partner focused on software that fits</h2>
            <p className="muted">Four commitments that shape how we design, build and support every solution.</p>
          </div>
          <div className="col-start-6 why-cards">
            {whyChoose.map((w) => (
              <div key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand tone="mint" />
    </div>
  );
}
