import type { MetadataRoute } from "next";
import { SITE_URL, nav } from "@/lib/site";

export const dynamic = "force-static";

// lastModified is the build date: the site is static, so every page changes only when it is rebuilt.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date().toISOString().slice(0, 10);
  return nav.map((n) => ({ url: `${SITE_URL}${n.href === "/" ? "" : n.href}`, lastModified }));
}
