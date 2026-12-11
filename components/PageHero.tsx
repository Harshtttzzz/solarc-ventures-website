import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import JsonLd from "./JsonLd";

type Crumb = { href: string; label: string };
export type HeroTone = "ivory" | "blue" | "sage" | "mint";

// Inner-page hero: a rounded tinted panel with breadcrumb, label, heading, lead and an optional aside.
// Each page picks its own tone, so the seven pages do not open the same way.
export default function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  children,
  aside,
  asideOnMobile = true,
  wideAside = false,
  tone = "ivory",
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  lead: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  /** false hides the aside below 1000px, for asides that only repeat the page's own sections. */
  asideOnMobile?: boolean;
  /** true gives the aside the larger column, for a product screen that should lead the hero. */
  wideAside?: boolean;
  tone?: HeroTone;
}) {
  const all = [{ href: "/", label: "Home" }, ...crumbs];
  return (
    <section className={`page-hero tone-${tone}`}>
      <div className="container">
        <nav aria-label="Breadcrumb" className="breadcrumbs">
          <ol>
            {all.map((c, i) => (
              <li key={c.href}>
                {i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <div className={`page-hero-inner${aside ? " has-aside" : ""}${aside && wideAside ? " wide-aside" : ""}`}>
          <div className="page-hero-copy enter">
            <p className="label">{eyebrow}</p>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
            {children}
          </div>
          {aside && <div className={`page-hero-aside enter enter-2${asideOnMobile ? "" : " desktop-only"}`}>{aside}</div>}
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            item: `${SITE_URL}${c.href === "/" ? "" : c.href}`,
          })),
        }}
      />
    </section>
  );
}
