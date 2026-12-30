import fs from "node:fs/promises";
import path from "node:path";
import { renderRoute, areas, blogArticles, getSeoData, absoluteSeoUrl, getStructuredData } from "../dist-ssr/ssr.js";

const root = process.cwd();
const dist = path.join(root, "dist");
const template = await fs.readFile(path.join(dist, "index.html"), "utf8");

const publicRoutes = [
  "/",
  "/blog",
  ...areas.map((area) => `/areas/${area.slug}`),
  ...blogArticles.filter((article) => article.published !== false).map((article) => `/blog/${article.slug}`),
];

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function replaceMeta(html, route) {
  const seo = getSeoData(route, blogArticles);
  const structuredData = JSON.stringify(getStructuredData(route, blogArticles))
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
  const tags = [
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<link rel="canonical" href="${seo.path === "/" ? absoluteSeoUrl("/") : absoluteSeoUrl(seo.path)}" />`,
    `<meta property="og:type" content="${seo.type}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${absoluteSeoUrl(seo.path)}" />`,
    `<meta property="og:image" content="${seo.image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${seo.image}" />`,
    `<meta name="robots" content="${seo.robots}" />`,
    `<script type="application/ld+json" data-ssg-structured-data="true">${structuredData}</script>`,
  ].join("\n    ");
  const cleanHtml = html
    .replace(/<meta name="description"[^>]*\/>/, "")
    .replace(/<link rel="canonical"[^>]*\/>/, "")
    .replace(/<meta property="og:type"[^>]*\/>/, "")
    .replace(/<meta property="og:locale"[^>]*\/>/, "")
    .replace(/<meta property="og:title"[^>]*\/>/, "")
    .replace(/<meta property="og:description"[^>]*\/>/, "")
    .replace(/<meta property="og:url"[^>]*\/>/, "")
    .replace(/<meta property="og:image"[^>]*\/>/, "")
    .replace(/<meta name="twitter:card"[^>]*\/>/, "")
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(seo.title)}</title>`)
    .replace(/<meta name="twitter:title"[^>]*\/>/, "")
    .replace(/<meta name="twitter:description"[^>]*\/>/, "")
    .replace(/<meta name="twitter:image"[^>]*\/>/, "")
    .replace(/<meta name="robots"[^>]*\/>/, "");
  return cleanHtml.replace("</head>", `    ${tags}\n  </head>`);
}

for (const route of publicRoutes) {
  const rendered = renderRoute(route);
  const output = replaceMeta(template, route).replace('<div id="root"></div>', `<div id="root">${rendered}</div>`);
  const destination = route === "/" ? path.join(dist, "index.html") : path.join(dist, route.slice(1), "index.html");
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, output);
}

const monthIndexes = { jan: 1, janeiro: 1, fev: 2, fevereiro: 2, mar: 3, março: 3, abr: 4, abril: 4, mai: 5, maio: 5, jun: 6, junho: 6, jul: 7, julho: 7, ago: 8, agosto: 8, set: 9, setembro: 9, out: 10, outubro: 10, nov: 11, novembro: 11, dez: 12, dezembro: 12 };
function articleLastmod(value) {
  const match = value.toLocaleLowerCase("pt-BR").match(/(\d{1,2})\s+([a-zç]+)\.?\s+(\d{4})/);
  if (!match || !monthIndexes[match[2]]) return null;
  return `${match[3]}-${String(monthIndexes[match[2]]).padStart(2, "0")}-${String(match[1]).padStart(2, "0")}`;
}

const urls = [
  "  <url><loc>https://adveduardocavalheiro.com.br/</loc></url>",
  "  <url><loc>https://adveduardocavalheiro.com.br/blog</loc></url>",
  ...areas.map((area) => `  <url><loc>https://adveduardocavalheiro.com.br/areas/${area.slug}</loc></url>`),
  ...blogArticles.filter((article) => article.published !== false).map((article) => {
    const lastmod = articleLastmod(article.date);
    return `  <url><loc>https://adveduardocavalheiro.com.br/blog/${article.slug}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`;
  }),
];
await fs.writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
await fs.writeFile(path.join(dist, "robots.txt"), "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: https://adveduardocavalheiro.com.br/sitemap.xml\n");
console.log(`Pré-renderizadas ${publicRoutes.length} rotas públicas; sitemap.xml e robots.txt gerados.`);
