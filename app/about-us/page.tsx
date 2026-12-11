import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import Icon from "@/components/Icon";
import InfoCard from "@/components/InfoCard";
import { approach, company, whyChoose } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/about-us",
  title: "About Us: Industry-Specific Software Company",
  description:
    "Solarc Ventures Private Limited is a software development company in Bhubaneswar, Odisha. Learn about our mission, vision, approach and industry focus.",
  shareTitle: "About Solarc Ventures",
});

const expertise = [
  { icon: "code", title: "Custom software development", text: "Applications designed around a specific organisation's processes." },
  { icon: "transform", title: "Digital transformation", text: "Moving manual and paper-based operations onto modern systems." },
  { icon: "workflow", title: "Workflow automation", text: "Automating the daily routines that consume time and invite errors." },
  { icon: "scale", title: "Scalable, user-friendly software", text: "Systems that stay simple to use as the business grows." },
  { icon: "layers", title: "Industry-specific development", text: "Products shaped by the realities of a single sector." },
];

export default function About() {
  return (
    <>
      <PageHero
        tone="ivory"
        crumbs={[{ href: "/about-us", label: "About Us" }]}
        eyebrow="About Solarc Ventures"
        title="Bridging the gap between technology and industry"
        lead="Solarc Ventures Private Limited is a Bhubaneswar-based software development company focused on creating innovative, industry-specific solutions."
        aside={
          <InfoCard
            title="At a glance"
            items={[
              { icon: "building", label: "Company", value: company.legalName },
              { icon: "pin", label: "Headquarters", value: "Bhubaneswar, Odisha, India" },
              { icon: "flame", label: "Flagship product", value: "LPG Guru", href: "/products" },
              { icon: "layers", label: "Focus", value: "Customised, industry-specific software" },
            ]}
          />
        }
      />

      {/* Company overview */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-5">
            <p className="label">Company introduction</p>
            <h2>Software that starts with the business, not the technology</h2>
          </div>
          <div className="col-start-6 prose">
            <p className="statement">
              We build customised software that enhances efficiency, streamlines operations and supports growth.
            </p>
            <p>
              Our work begins with understanding the unique challenges of a sector, then applying technology to solve them
              so that companies can optimise their processes and focus on their core strengths.
            </p>
            <p>
              Our flagship product, <a href={company.productUrl} target="_blank" rel="noopener">LPG Guru</a>, applies
              this approach to LPG distribution. It reflects how we work with every client: learn the operation first,
              then build software that fits it.
            </p>
          </div>
        </div>
      </section>

      {/* Mission and vision: one sage panel, two voices */}
      <section className="panel bg-sage">
        <div className="container mv-panel">
          <div>
            <p className="label">Our mission</p>
            <h2 className="mv-h">Empower businesses through software built for them</h2>
            <p className="statement">{company.mission}</p>
          </div>
          <div className="mv-vision">
            <p className="label">Our vision</p>
            <h2 className="mv-h">A trusted technology partner for industries generic software overlooks</h2>
            <p>
              Starting with LPG distribution, we want to help businesses in sectors such as logistics, finance and
              retail solve their operational challenges with software designed around their work.
            </p>
          </div>
        </div>
      </section>

      {/* Approach: a real sequence, so it is numbered */}
      <section className="section">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Our approach</p>
              <h2>How we work with businesses</h2>
            </div>
            <p>This is the working approach we follow when we take on a new solution.</p>
          </div>
          <ol className="steps">
            {approach.map((s, i) => (
              <li key={s.title}>
                <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Expertise on ivory */}
      <section className="section panel bg-ivory">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">Our expertise</p>
            <h2>Where we focus our skills</h2>
            <p className="muted">
              Every industry has distinct operational hurdles. Our team works closely with clients to develop scalable,
              user-friendly software that meets those needs, from digital transformation to automating daily workflows.
            </p>
          </div>
          <div className="col-start-6 expertise">
            {expertise.map((e) => (
              <div key={e.title}>
                <span className="tile-icon sage"><Icon name={e.icon} size={20} /></span>
                <div><h3>{e.title}</h3><p>{e.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industry focus */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-5">
            <p className="label">Industry focus</p>
            <h2>LPG distribution today, more industries ahead</h2>
            <p className="muted">
              We currently build software for the LPG distribution sector through LPG Guru. Our vision is to expand
              and address operational challenges in industries such as logistics, finance, retail and beyond.
            </p>
            <Link href="/industries" className="text-link">Explore industries <Icon name="arrow" size={16} /></Link>
          </div>
          <ul className="col-start-6 focus-list">
            <li className="is-live"><Icon name="flame" /><div><strong>LPG distribution</strong><span>Current focus, with LPG Guru</span></div></li>
            <li><Icon name="truck" /><div><strong>Logistics</strong><span>Expansion area</span></div></li>
            <li><Icon name="landmark" /><div><strong>Finance</strong><span>Expansion area</span></div></li>
            <li><Icon name="cart" /><div><strong>Retail</strong><span>Expansion area</span></div></li>
          </ul>
        </div>
      </section>

      {/* Leadership */}
      <section className="section panel bg-sage">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Leadership</p>
              <h2>The directors behind Solarc Ventures</h2>
            </div>
            <Link href="/our-team" className="text-link">Meet the team <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="leader-strip">
            {company.directors.map((d) => (
              <Link key={d.name} href="/our-team" className="leader-mini">
                <Image src={d.photo} alt={`Portrait of ${d.name}`} width={480} height={480} sizes="68px" />
                <span><strong>{d.name}</strong>{d.role}</span>
                <Icon name="arrow" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Values: the four commitments from the company profile */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">Why Solarc Ventures</p>
            <h2>Your partner in progress</h2>
            <p className="muted">We are dedicated to turning operational challenges into opportunities through software.</p>
          </div>
          <div className="col-start-6 ruled-grid">
            {whyChoose.map((w) => (
              <div key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand tone="sage" />
    </>
  );
}
