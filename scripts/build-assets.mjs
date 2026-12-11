// Builds optimised web assets in public/ from the originals in source-assets/.
// Sources: logo and director photos were extracted from the Solarc Ventures company
// profile PDF; product screenshots come from the LPG Guru demo account.
// Run: npm run assets
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "source-assets";
const OUT = "public/images";
const NAVY = { r: 0, g: 0, b: 107 }; // #00006B, sampled from the company profile
mkdirSync(OUT, { recursive: true });

// Rebuild a transparent logo from the PDF's colour layer + soft mask, in any fill colour.
async function tinted(alphaFile, fill, width) {
  const alpha = await sharp(`${SRC}/${alphaFile}`).resize({ width }).extractChannel(0).toBuffer();
  const meta = await sharp(alpha).metadata();
  return sharp({ create: { width: meta.width, height: meta.height, channels: 3, background: fill } })
    .joinChannel(alpha)
    .png({ compressionLevel: 9 });
}

const white = { r: 255, g: 255, b: 255 };
// Logos are shown at up to 196px wide: 400px covers 2x screens. The SV mark is shown at 72px and
// used as a CSS mask up to ~620px wide. Palette PNGs keep them small.
const small = (img) => img.png({ palette: true, quality: 90, compressionLevel: 9, effort: 10 });
await small(await tinted("wordmark-alpha.png", white, 400)).toFile(`${OUT}/solarc-logo-white.png`);
await small(await tinted("wordmark-alpha.png", NAVY, 400)).toFile(`${OUT}/solarc-logo-navy.png`);
await small(await tinted("sv-mark-alpha.png", white, 640)).toFile(`${OUT}/sv-mark-white.png`);

// Favicons: white SV mark on brand navy.
async function icon(size, file) {
  const pad = Math.round(size * 0.18);
  const mark = await (await tinted("sv-mark-alpha.png", white, size - pad * 2)).toBuffer();
  const m = await sharp(mark).metadata();
  await sharp({ create: { width: size, height: size, channels: 4, background: { ...NAVY, alpha: 1 } } })
    .composite([{ input: mark, left: Math.round((size - m.width) / 2), top: Math.round((size - m.height) / 2) }])
    .png()
    .toFile(file);
}
await icon(512, "app/icon.png");
await icon(180, "app/apple-icon.png");

// Open Graph image (1200x630): navy panel, wordmark, one factual line.
{
  const logo = await (await tinted("wordmark-alpha.png", white, 640)).toBuffer();
  const lm = await sharp(logo).metadata();
  const text = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00006B"/><stop offset="1" stop-color="#000040"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <circle cx="1080" cy="80" r="260" fill="#3A95E2" opacity="0.14"/>
    <circle cx="1140" cy="560" r="180" fill="#22D3EE" opacity="0.10"/>
    <rect x="96" y="420" width="72" height="6" rx="3" fill="#3A95E2"/>
    <text x="96" y="480" font-family="DejaVu Sans, sans-serif" font-size="34" fill="#E6ECFF">Industry-specific software from Bhubaneswar, India</text>
    <text x="96" y="530" font-family="DejaVu Sans, sans-serif" font-size="26" fill="#9FB4FF">Makers of LPG Guru</text>
  </svg>`);
  await sharp(text)
    .composite([{ input: logo, left: 96, top: 360 - lm.height }])
    .png()
    .toFile(`${OUT}/og-solarc-ventures.png`);
}

// Director portraits (square, from the company profile).
for (const name of ["pravudutta-subudhi", "punit-subudhi"]) {
  await sharp(`${SRC}/${name}.png`).resize(480, 480, { fit: "cover", position: "top" }).webp({ quality: 86 }).toFile(`${OUT}/${name}.webp`);
}

// LPG Guru product screenshots (demo account).
for (const name of ["lpgguru-modules", "lpgguru-hrms-dashboard", "lpgguru-payroll"]) {
  await sharp(`${SRC}/${name}.png`).resize({ width: 1440 }).webp({ quality: 82 }).toFile(`${OUT}/${name}.webp`);
}
// 800px versions only where a page shows the screen small.
for (const name of ["lpgguru-hrms-dashboard", "lpgguru-payroll"]) {
  await sharp(`${SRC}/${name}.png`).resize({ width: 800 }).webp({ quality: 80 }).toFile(`${OUT}/${name}-800.webp`);
}
// Detail crop for the product showcase: the HRMS "Quick Actions" panel, readable at card size.
await sharp(`${SRC}/lpgguru-hrms-dashboard.png`).extract({ left: 1092, top: 364, width: 318, height: 318 }).resize({ width: 480 }).webp({ quality: 88 }).toFile(`${OUT}/lpgguru-quick-actions.webp`);

console.log("assets built");
