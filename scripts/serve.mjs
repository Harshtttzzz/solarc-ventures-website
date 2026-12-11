// Minimal static server for the exported site in out/, with clean URLs (/about-us -> about-us.html)
// the 404 page and gzip for text files, matching how static hosts such as Cloudflare Pages or Netlify serve it.
// Usage: node scripts/serve.mjs [port]      (also imported by the QA and audit scripts)
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = "out";
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2", ".ico": "image/x-icon", ".json": "application/json" };

export async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split("?")[0].split("#")[0])).replace(/^(\.\.[/\\])+/, "");
  for (const c of [clean, `${clean}.html`, join(clean, "index.html")]) {
    try { const f = join(ROOT, c); if ((await stat(f)).isFile()) return f; } catch {}
  }
  return null;
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const f = await resolveFile(req.url);
    if (!f) { res.writeHead(404, { "content-type": TYPES[".html"] }); res.end(await readFile(join(ROOT, "404.html"))); return; }
    const ext = extname(f);
    const immutable = f.includes(join("_next", "static")) || f.includes(join("out", "fonts"));
    let body = await readFile(f);
    const headers = { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": immutable ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate", vary: "Accept-Encoding" };
    if (/\.(html|css|js|txt|xml|json|svg)$/.test(f) && /gzip/.test(req.headers["accept-encoding"] || "")) { body = gzipSync(body); headers["content-encoding"] = "gzip"; }
    res.writeHead(200, headers);
    res.end(body);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 3100);
  createServer().listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
}
