/* Tiny static server for dist/ that mirrors Vercel's cleanUrls:
   /work -> work.html, unknown paths -> 404.html (status 404). */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain",
};

async function exists(p) { try { return (await stat(p)).isFile(); } catch { return false; } }

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (path === "/start") { res.writeHead(308, { Location: "/contact" }); return res.end(); }
  const safe = normalize(path).replace(/^(\.\.[/\\])+/, "");
  const candidates = safe === "/" ? ["index.html"] : [safe.slice(1), safe.slice(1) + ".html"];
  for (const c of candidates) {
    const file = join(dist, c);
    if (file.startsWith(dist) && (await exists(file))) {
      res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" });
      return res.end(await readFile(file));
    }
  }
  res.writeHead(404, { "Content-Type": types[".html"] });
  res.end(await readFile(join(dist, "404.html")));
}).listen(port, () => console.log(`serving dist on http://localhost:${port}`));
