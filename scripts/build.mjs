/* ============================================================
   Build: bundle the client, pre-render every route to static
   HTML, copy public files. Output goes to dist/ (Vercel serves
   it as-is; see vercel.json).

     npm run build          one-off production build
     npm run dev            rebuild on change + local server
   ============================================================ */
import * as esbuild from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
const tmp = join(root, ".build");
const watch = process.argv.includes("--watch");

const shared = {
  bundle: true,
  jsx: "automatic",
  logLevel: "warning",
  define: { "process.env.NODE_ENV": '"production"' },
};

async function build() {
  const t0 = Date.now();
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });

  // 1. Client bundle (JS + CSS + fonts, content-hashed for long caching)
  const client = await esbuild.build({
    ...shared,
    entryPoints: { app: join(root, "src/entry-client.jsx") },
    outdir: join(out, "assets"),
    entryNames: "[name]-[hash]",
    assetNames: "[name]-[hash]",
    publicPath: "/assets",
    format: "esm",
    target: ["es2020", "safari15", "chrome100", "firefox100"],
    minify: true,
    legalComments: "none",
    loader: { ".woff2": "file" },
    metafile: true,
  });
  const outputs = Object.keys(client.metafile.outputs).map((f) => "/" + relative(out, join(root, f)).split("\\").join("/"));
  const js = outputs.find((f) => f.endsWith(".js"));
  const css = outputs.find((f) => f.endsWith(".css"));
  const fonts = outputs.filter((f) => f.endsWith(".woff2") && !f.includes("latin-ext"));

  // 2. Server bundle for pre-rendering
  await esbuild.build({
    ...shared,
    entryPoints: [join(root, "src/entry-server.jsx")],
    outfile: join(tmp, "server.mjs"),
    platform: "node",
    format: "esm",
    packages: "external",
    loader: { ".css": "empty", ".woff2": "empty" },
  });
  const server = await import(pathToFileURL(join(tmp, "server.mjs")).href + `?t=${Date.now()}`);

  // 3. One HTML file per route
  const template = await readFile(join(root, "src/template.html"), "utf8");
  const origin = "https://www.ovlk.tech"; // primary domain (apex redirects here)
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  for (const page of server.PAGES) {
    const url = origin + (page.path === "/" ? "/" : page.path);
    const html = template
      .replaceAll("%TITLE%", esc(page.title))
      .replaceAll("%DESCRIPTION%", esc(page.description))
      .replaceAll("%URL%", url)
      .replace("%ROBOTS%", page.notFound ? "noindex" : "index, follow")
      .replace("%PRELOAD%", fonts.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join("\n"))
      .replace("%CSS%", `<link rel="stylesheet" href="${css}">`)
      .replace("%JS%", `<script type="module" src="${js}"></script>`)
      .replace("%APP%", () => server.render(page.path));
    const file = page.path === "/" ? "index.html" : page.path.slice(1) + ".html";
    await mkdir(dirname(join(out, file)), { recursive: true });
    await writeFile(join(out, file), html);
  }

  // 4. Static files, sitemap, robots
  await cp(join(root, "public"), out, { recursive: true });
  const urls = server.PAGES.filter((p) => !p.notFound).map((p) => `  <url><loc>${origin}${p.path === "/" ? "/" : p.path}</loc></url>`);
  await writeFile(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
  await writeFile(join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);

  await rm(tmp, { recursive: true, force: true });
  console.log(`built ${server.PAGES.length} pages in ${Date.now() - t0}ms  ${js}  ${css}`);
}

await build();

if (watch) {
  const { watch: fsWatch } = await import("node:fs");
  let timer = null;
  fsWatch(join(root, "src"), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => build().catch((e) => console.error(e.message)), 80);
  });
  await import("./serve.mjs");
}
