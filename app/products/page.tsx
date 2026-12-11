import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import Icon from "@/components/Icon";
import InfoCard from "@/components/InfoCard";
import JsonLd from "@/components/JsonLd";
import ProductShowcase from "@/components/ProductShowcase";
import { SITE_URL, claimTerms, company, listText, lpgGuruCapabilities, lpgGuruValue } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/products",
  title: "LPG Guru: LPG Distribution Management Software",
  description: `LPG Guru, Solarc Ventures' flagship platform for LPG distributors: ${listText(["CRM", "data management", ...claimTerms(), "HRMS", "accounting", "workflows"])}.`,
  shareTitle: "LPG Guru by Solarc Ventures",
});

const problems = [
  { icon: "database", title: "Records in too many places", text: "Customer details, stock, staff and accounts kept in registers, spreadsheets and separate tools." },
  { icon: "workflow", title: "Repetitive manual work", text: "The same information entered again and again across daily routines." },
  { icon: "calculator", title: "Heavy financial administration", text: "Invoicing, tax and accounting work that takes time away from running the business." },
  { icon: "team", title: "Staff management on paper", text: "Employee details, leave and payroll tracked by hand." },
];

export default function Products() {
  return (
    <>
      <PageHero
        tone="mint"
        crumbs={[{ href: "/products", label: "Products" }]}
        eyebrow="Our flagship product"
        title="LPG Guru: integrated LPG distribution management"
        lead="An all-in-one platform from Solarc Ventures, designed to simplify the complex daily work of running an LPG distributorship."
        wideAside
        aside={
          <div className="product-hero-shot">
            <div className="hv-window">
              <div className="hv-bar"><i /><i /><i /><span>LPG Guru · HRMS dashboard</span></div>
              <Image src="/images/lpgguru-hrms-dashboard-800.webp" alt="LPG Guru HRMS dashboard" width={800} height={500} sizes="(max-width: 1000px) 92vw, 640px" priority />
            </div>
            <div className="shot-detail" aria-hidden="true">
              <Image src="/images/lpgguru-quick-actions.webp" alt="" width={480} height={480} sizes="210px" />
            </div>
          </div>
        }
      >
        <div className="btn-row">
          <a href={company.productUrl} className="btn btn-primary btn-lg" target="_blank" rel="noopener">
            Visit lpgguru.in <Icon name="external" size={18} />
          </a>
          <a href="#features" className="btn btn-outline btn-lg">See Features</a>
        </div>
      </PageHero>

      {/* Who it is for */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-7">
            <p className="label">Product introduction</p>
            <h2>Built for the way LPG distributors work</h2>
            <p className="statement statement-sm">
              {/* One string, so the sentence is a single text node. */}
              {`LPG Guru is an integrated suite of tools designed for LPG distribution management. It brings CRM and data management together with ${listText([...claimTerms(), "HRMS", "accounting"])}, so a distributor can manage the whole workflow from one platform.`}
            </p>
            <p className="muted prose">
              By automating routine processes, LPG Guru helps distributors save time, reduce errors and focus on growing
              the business instead of on paperwork.
            </p>
          </div>
          <div className="col-5">
            <InfoCard
              title="LPG Guru at a glance"
              items={[
                { icon: "building", label: "Developed by", value: company.legalName },
                { icon: "flame", label: "Built for", value: "LPG distributors" },
                { icon: "layers", label: "Brings together", value: "Customers, operations, staff and finances" },
                { icon: "external", label: "Product website", value: "lpgguru.in", href: company.productUrl, external: true },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Real screens, on the page's navy band */}
      <section className="section panel band-navy">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Inside the product</p>
              <h2>Product screens</h2>
            </div>
            <p>Switch between real screens from the LPG Guru demo account.</p>
          </div>
          <div className="showcase-wide">
            <ProductShowcase />
          </div>
        </div>
      </section>

      {/* The problems it was designed around */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-4">
            <p className="label">Problems it addresses</p>
            <h2>The daily friction of running a distributorship</h2>
            <p className="muted">LPG Guru was designed around the work that slows distributors down every day.</p>
          </div>
          <div className="col-start-6 problem-grid">
            {problems.map((p) => (
              <div key={p.title}>
                <span className="tile-icon mint"><Icon name={p.icon} size={20} /></span>
                <div><h3>{p.title}</h3><p>{p.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features: the seven capabilities from the company profile */}
      <section className="section panel bg-mint" id="features">
        <div className="container">
          <div className="split-head">
            <div>
              <p className="label">Main features</p>
              <h2>One platform, seven core capabilities</h2>
            </div>
            <p>The tools a distributorship relies on every day, brought together on one platform.</p>
          </div>
          <div className="feature-list">
            {lpgGuruCapabilities.map((c) => (
              <div key={c.title}>
                <span className="tile-icon navy"><Icon name={c.icon} size={20} /></span>
                <div><h3>{c.title}</h3><p>{c.text}</p></div>
              </div>
            ))}
          </div>
          <div className="product-more bg-white">
            <p>See the full product: visit lpgguru.in for complete product details.</p>
            <a href={company.productUrl} className="btn btn-primary" target="_blank" rel="noopener">Visit lpgguru.in <Icon name="external" size={16} /></a>
          </div>
        </div>
      </section>

      {/* Business value */}
      <section className="section">
        <div className="container grid-12">
          <div className="col-5">
            <p className="label">Business benefits</p>
            <h2>More time for the business, less for the paperwork</h2>
            <p className="muted">
              LPG Guru simplifies customer management and financial administration so distributors can focus on
              growth.
            </p>
            <div className="btn-row">
              <a href={company.productUrl} className="btn btn-primary btn-lg" target="_blank" rel="noopener">
                Explore LPG Guru <Icon name="external" size={18} />
              </a>
            </div>
          </div>
          <ul className="col-start-6 benefit-list">
            {lpgGuruValue.map((v) => (
              <li key={v}><Icon name="check" size={20} />{v}</li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand tone="mint" title="Want to talk about your distributorship?" text="Our team can walk you through LPG Guru and how it fits the way you work." cta="Talk to Our Team" />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "LPG Guru",
          url: company.productUrl,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          description: `Integrated LPG distribution management platform covering ${listText(["CRM", "data management", ...claimTerms(), "HRMS", "accounting", "business workflows"])}.`,
          image: `${SITE_URL}/images/lpgguru-modules.webp`,
          publisher: { "@id": `${SITE_URL}/#organization` },
          author: { "@id": `${SITE_URL}/#organization` },
        }}
      />
    </>
  );
}
