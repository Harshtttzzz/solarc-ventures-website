import type { Metadata } from "next";

// Builds complete page metadata. Next.js replaces (does not merge) nested objects such as
// openGraph and twitter when a page sets them, so every page must pass the full set here,
// or it loses the share image, site name and type from the root layout.
const OG_IMAGE = { url: "/images/og-solarc-ventures.png", width: 1200, height: 630, alt: "Solarc Ventures Pvt. Ltd." };

export function pageMetadata({
  path,
  title,
  description,
  shareTitle,
  absoluteTitle = false,
}: {
  path: string;
  title: string;
  description: string;
  /** Title used for social sharing cards; defaults to the page title with the brand suffix. */
  shareTitle?: string;
  /** Use the title as-is, without the "| Solarc Ventures" template. */
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | Solarc Ventures`;
  const social = shareTitle ?? fullTitle;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Solarc Ventures",
      locale: "en_IN",
      url: path,
      title: social,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: social, description, images: [OG_IMAGE.url] },
  };
}
