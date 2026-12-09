/* Tiny static server for dist/ that mirrors Vercel's cleanUrls:
   /work -> work.html, unknown paths -> 404.html (status 404).
   POST /api/intake runs api/intake.js, in dry-run mode unless
   INTAKE_DRY_RUN=0, so local testing never reaches the real queue. */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

process.env.INTAKE_DRY_RUN ??= "1";
const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain",
};

async function exists(p) { try { return (await stat(p)).isFile(); } catch { return false; } }

createServer((req, res) => handle(req, res).catch((e) => {
  console.error(e);
  if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain" });
  res.end("Internal error");
})).listen(port, () => console.log(`serving dist on http://localhost:${port}`));

async function handle(req, res) {
  let path;
  try { path = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400); return res.end(); }
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (path === "/api/intake") return intake(req, res);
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
}

async function intake(req, res) {
  const { POST, GET } = await import("../api/intake.js");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const request = new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: req.method === "POST" ? Buffer.concat(chunks) : undefined,
  });
  const out = await (req.method === "POST" ? POST : GET)(request);
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}
