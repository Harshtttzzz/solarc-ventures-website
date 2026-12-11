import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import Icon from "@/components/Icon";
import { approach, services } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/services",
  title: "Custom Software & Business Automation Services",
  description:
    "Custom software, business process automation, digital transformation, CRM, data management and industry-specific software from Solarc Ventures.",
  shareTitle: "Software Development Services | Solarc Ventures",
});

export default function Services() {
  return (
    <>
      <PageHero
        tone="blue"
        crumbs={[{ href: "/services", label: "Services" }]}
        eyebrow="Services"
        title="Software services that fit the way your business works"
        lead="From custom applications to industry-specific platforms, our services help businesses reduce manual effort, connect their information and operate with confidence."
      >
        <div className="btn-row">
          <Link href="/contact-us" className="btn btn-primary btn-lg">Discuss Your Requirements <Icon name="arrow" size={18} /></Link>
        </div>
        <nav aria-label="Services on this page">
          <ul className="svc-index">
            {services.map((s) => (
              <li key={s.id}><a href={`#${s.id}`}><Icon name={s.icon} size={16} />{s.title}</a></li>
            ))}
          </ul>
        </nav>
      </PageHero>

      {/* One chapter per service, alternating white and ivory */}
      {services.map((s, i) => (
        <article key={s.id} id={s.id} className={`svc-chapter${i % 2 ? " bg-ivory panel" : ""}`}>
          <div className="container grid-12">
            <header className="col-5 svc-title">
              <span className="svc-num">{String(i + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}</span>
              <span className={`tile-icon ${i % 2 ? "" : "navy"}`}><Icon name={s.icon} size={22} /></span>
              <h2>{s.title}</h2>
              <p className="svc-short">{s.short}</p>
            </header>
            <div className="col-start-6 svc-body">
              <div>
                <h3>What it means</h3>
                <p>{s.means}</p>
              </div>
              <div>
                <h3>The problem it addresses</h3>
                <p>{s.problem}</p>
              </div>
              <div>
                <h3>How it helps</h3>
                <p>{s.helps}</p>
              </div>
              <div className="svc-uses">
                <h3>Example use cases</h3>
                <ul className="check-list">
                  {s.uses.map((u) => <li key={u}><Icon name="check" size={18} />{u}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </article>
      ))}

      {/* The company's documented working approach */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">How we engage</p>
            <h2>The approach behind every service</h2>
            <p className="muted">This is the working approach we follow when we take on a new solution.</p>
          </div>
          <ol className="col-start-6 ruled svc-approach">
            {approach.map((a, i) => (
              <li key={a.title}>
                <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{a.title}</h3><p>{a.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand tone="blue" title="Have a process that software could do better?" text="Tell us how your business works today. We'll help you work out where software can save time and reduce errors." cta="Discuss Your Requirements" />
    </>
  );
}
