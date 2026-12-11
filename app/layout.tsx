import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, company } from "@/lib/site";
import "./fonts.css";
import "./globals.css";

// Fonts are self-hosted from public/fonts (app/fonts.css), so the build needs no network access.
// Headings (Montserrat) use font-display: optional: on a slow first visit the fallback is kept rather than
// swapped mid-read, which would re-wrap headlines and shift the page (measured CLS 0.10 on throttled 4G).
// The Latin files are preloaded below, so normal connections and every later page view get the web fonts.
const FONT_PRELOADS = ["/fonts/montserrat-latin.904be59b.woff2", "/fonts/inter-latin.e4af272c.woff2"];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Solarc Ventures | Software Development Company in Bhubaneswar",
    template: "%s | Solarc Ventures",
  },
  description:
    "Solarc Ventures Private Limited is a Bhubaneswar-based software development company building customised, industry-specific software. Makers of LPG Guru.",
  applicationName: "Solarc Ventures",
  openGraph: {
    type: "website",
    siteName: "Solarc Ventures",
    locale: "en_IN",
    images: [{ url: "/images/og-solarc-ventures.png", width: 1200, height: 630, alt: "Solarc Ventures Pvt. Ltd." }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#00006B", width: "device-width", initialScale: 1 };

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: company.name,
  legalName: company.legalName,
  url: SITE_URL,
  logo: `${SITE_URL}/images/solarc-logo-navy.png`,
  email: company.email,
  telephone: "+91-783-783-3262",
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.line1,
    addressLocality: company.address.locality,
    addressRegion: company.address.region,
    postalCode: company.address.postalCode,
    addressCountry: company.address.countryCode,
  },
  member: company.directors.map((d) => ({ "@type": "OrganizationRole", roleName: d.role, member: { "@type": "Person", name: d.name } })),
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: company.name,
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        {FONT_PRELOADS.map((href) => <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="" />)}
        {/* Enables scroll-reveal styles only when JavaScript runs. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <RevealObserver />
        <JsonLd data={organization} />
        <JsonLd data={website} />
      </body>
    </html>
  );
}
