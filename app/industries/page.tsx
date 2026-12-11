import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import Icon from "@/components/Icon";
import InfoCard from "@/components/InfoCard";
import { claimTerms, company, industries, listText, services } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/industries",
  title: "Industries: LPG Distribution and Beyond",
  description:
    "Solarc Ventures builds software for LPG distribution through LPG Guru, and explores customised solutions for logistics, finance, retail and other sectors.",
  shareTitle: "Industries | Solarc Ventures",
});

const lpgChallenges = [
  { title: "Many customers, many records", text: "A distributorship serves a large consumer base, and every customer has details, history and requests to keep track of." },
  { title: "Daily operations at volume", text: "Routine work repeats every day, and each step done by hand adds time and the chance of error." },
  { title: "Staff and payroll", text: "Delivery, godown and office staff all need records, leave and pay handled correctly." },
  { title: "Financial and tax administration", text: "Invoicing, GST and accounting demand accuracy and take attention away from the business." },
];

// Each expansion area gets its own tint, so the four read as separate industries, not a grid of cards.
const tint: Record<string, string> = { logistics: "bg-blue", finance: "bg-sage", retail: "bg-mint", "other-sectors": "bg-lavender" };

export default function Industries() {
  const lpg = industries[0];
  const others = industries.slice(1);
  return (
    <>
      <PageHero
        tone="sage"
        crumbs={[{ href: "/industries", label: "Industries" }]}
        eyebrow="Industries"
        title="Software shaped by the realities of each industry"
        lead="We build where we understand the work. Today that means LPG distribution. Tomorrow, we aim to bring the same approach to logistics, finance, retail and beyond."
        asideOnMobile={false}
        aside={
          <InfoCard
            title="Industry focus"
            items={industries.map((ind) => ({ icon: ind.icon, label: ind.statusLabel, value: ind.title, href: `#${ind.id}`, tag: ind.status }))}
          />
        }
      />

      {/* LPG distribution: the live industry, with a real product screen */}
      <section className="section" id={lpg.id} aria-labelledby="lpg-dist">
        <div className="container grid-12">
          <div className="col-6">
            <span className="tag tag-live">{lpg.statusLabel}</span>
            <h2 id="lpg-dist">LPG Distribution</h2>
            <p className="statement statement-sm">
              LPG distribution is our current focus and the industry for which we built our flagship product, LPG Guru.
            </p>
            <p className="muted">
              Distributors manage customers, daily operations, staff and finances at the same time, often with
              registers, spreadsheets and disconnected tools.
            </p>
            <p className="mini-label mt-l">The challenges distributors face</p>
            <div className="challenge-grid">
              {lpgChallenges.map((c) => (
                <div key={c.title}>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="col-6">
            <div className="lpg-shot">
              <div className="hv-window">
                <div className="hv-bar"><i /><i /><i /><span>LPG Guru · Payroll</span></div>
                <Image src="/images/lpgguru-payroll-800.webp" alt="LPG Guru payroll management screen with salaried and commission-based employee tabs" width={800} height={500} sizes="(max-width: 1000px) 88vw, 560px" />
              </div>
            </div>
            <div className="mt-l">
              <p className="mini-label">How LPG Guru helps</p>
              <p>
                {`LPG Guru brings CRM and data management together with ${listText([...claimTerms(), "HRMS", "accounting", "workflow management"])} on one platform. Routine processes become faster and more consistent, and owners get one place to see their business.`}
              </p>
              <div className="btn-row">
                <Link href="/products" className="btn btn-primary">Explore LPG Guru <Icon name="arrow" size={18} /></Link>
                <a href={company.productUrl} className="btn btn-outline" target="_blank" rel="noopener">Visit lpgguru.in <Icon name="external" size={16} /></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Expansion areas: one chapter each */}
      <section className="section panel bg-ivory">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Expansion areas</p>
              <h2>Where customised software can help next</h2>
            </div>
            <p>
              These are sectors where we see opportunities for customised solutions. We do not yet have products for
              them. If you work in one of these industries, we would welcome a conversation about your challenges.
            </p>
          </div>
          {others.map((ind) => (
            <article key={ind.id} id={ind.id} className="ind-chapter">
              <div className={`ind-chapter-head ${tint[ind.id]}`}>
                <div className="chapter-top">
                  <span className="tile-icon"><Icon name={ind.icon} size={20} /></span>
                  <span className="tag tag-future">{ind.statusLabel}</span>
                </div>
                <h2>{ind.title}</h2>
                <p>{ind.text}</p>
              </div>
              <div className="ind-chapter-body">
                <div>
                  <h3>Typical challenges</h3>
                  <ul className="dot-list">{ind.challenges.map((c) => <li key={c}>{c}</li>)}</ul>
                </div>
                <div>
                  <h3>Where software can help</h3>
                  <ul className="check-list">{ind.help.map((h) => <li key={h}><Icon name="check" size={18} />{h}</li>)}</ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Cross-industry: the services apply in any sector */}
      <section className="section">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">In any industry</p>
              <h2>Services that apply across sectors</h2>
            </div>
            <p>Each of our services can be shaped around a business in any of these industries.</p>
          </div>
          <div className="svc-links">
            {services.map((s) => (
              <Link key={s.id} href={`/services#${s.id}`}>{s.title} <Icon name="arrow" size={18} /></Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand tone="sage" title="Facing an operational challenge in your industry?" text="Tell us how your business runs today. We'll explore whether customised software can help." cta="Start a Conversation" />
    </>
  );
}
