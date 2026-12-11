/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: the site builds to plain HTML in out/ and can be hosted anywhere.
  output: "export",
  // Images are pre-optimised by scripts/build-assets.mjs (WebP, sized), so no runtime optimiser is needed.
  images: { unoptimized: true },
  trailingSlash: false,
  poweredByHeader: false,
};
export default nextConfig;
