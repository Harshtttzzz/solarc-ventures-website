import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Icon from "@/components/Icon";
import InfoCard from "@/components/InfoCard";
import { company, whyChoose } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/our-team",
  title: "Our Team: Leadership",
  description:
    "Meet the directors of Solarc Ventures Private Limited, Pravudutta Subudhi and Punit Subudhi, and learn about the principles behind our work.",
  shareTitle: "Our Team | Solarc Ventures",
});

export default function Team() {
  return (
    <>
      <PageHero
        tone="ivory"
        crumbs={[{ href: "/our-team", label: "Our Team" }]}
        eyebrow="Our team"
        title="The people leading Solarc Ventures"
        lead="Our team combines technical expertise with industry insight to deliver software that fits the way businesses work."
        aside={
          <InfoCard
            title="Leadership"
            items={[
              ...company.directors.map((d) => ({ icon: "team", image: d.photo, label: d.role, value: d.name, href: "#directors" })),
              { icon: "mail", label: "Work with us", value: company.email, href: `mailto:${company.email}` },
            ]}
          />
        }
      />

      {/* Directors: the photographs lead, at one size */}
      <section className="section" id="directors">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">Leadership</p>
            <h2>Directors</h2>
            <p className="muted">Solarc Ventures Private Limited is led by its two directors.</p>
          </div>
          <div className="col-start-6 directors">
            {company.directors.map((d) => (
              <figure key={d.name} className="director">
                <div className="director-photo">
                  <Image src={d.photo} alt={`Portrait of ${d.name}, ${d.role}, Solarc Ventures`} width={480} height={480} sizes="(max-width: 600px) 92vw, 340px" />
                </div>
                <figcaption>
                  <span className="director-role">{d.role}</span>
                  <h3>{d.name}</h3>
                  <p>{company.legalName}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Principles, on ivory */}
      <section className="section panel bg-ivory">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">What guides us</p>
            <h2>The principles behind our work</h2>
            <p className="muted">The commitments the company makes to every business it works with.</p>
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

      <section className="section">
        <div className="container">
          <div className="join-panel">
            <div>
              <p className="label">Work with us</p>
              <h2>Interested in joining or collaborating?</h2>
              <p>
                We are always glad to hear from technologists, industry specialists and partners who share our interest
                in solving real operational problems with software.
              </p>
            </div>
            <div className="join-actions">
              <a href={`mailto:${company.email}?subject=${encodeURIComponent("Working with Solarc Ventures")}`} className="btn btn-primary btn-lg">
                <Icon name="mail" size={18} /> Write to Us
              </a>
              <Link href="/contact-us" className="btn btn-outline btn-lg">Contact Page</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
