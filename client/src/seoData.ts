import { areas } from "./data/areas";
import { blogArticles, type BlogArticle } from "./data/blog";
import { homeContentDefaults, siteContentDefaults } from "./data/siteContent";

export const SITE_URL = "https://adveduardocavalheiro.com.br";
export const DEFAULT_IMAGE = `${SITE_URL}/assets/og-default.png`;
export const PERSON_ID = `${SITE_URL}/#eduardo-ferreira-cavalheiro`;
export const SERVICE_ID = `${SITE_URL}/#legal-service`;

function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function plainText(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

export function truncateDescription(value: string, maxLength = 155) {
  const text = plainText(value);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).replace(/\s+\S*$/, "").trim()}…`;
}

function articleImage(article: BlogArticle) {
  return article.ogImage ? absoluteUrl(article.ogImage) : DEFAULT_IMAGE;
}

const months: Record<string, string> = {
  jan: "01", janeiro: "01", fev: "02", fevereiro: "02", mar: "03", março: "03", abr: "04", abril: "04",
  mai: "05", maio: "05", jun: "06", junho: "06", jul: "07", julho: "07", ago: "08", agosto: "08",
  set: "09", setembro: "09", out: "10", outubro: "10", nov: "11", novembro: "11", dez: "12", dezembro: "12",
};

export function articleDateToIso(value: string) {
  const match = value.toLocaleLowerCase("pt-BR").match(/(\d{1,2})\s+([a-zç]+)\.?\s+(\d{4})/);
  if (!match || !months[match[2]]) return undefined;
  return `${match[3]}-${months[match[2]]}-${match[1].padStart(2, "0")}`;
}

export type SeoData = {
  title: string;
  description: string;
  path: string;
  image: string;
  type: "website" | "article";
  robots: "index, follow" | "noindex, nofollow";
};

export function getSeoData(location: string, articles: BlogArticle[] = blogArticles): SeoData {
  const areaMatch = location.match(/^\/areas\/([^/]+)$/);
  const articleMatch = location.match(/^\/blog\/([^/]+)$/);
  const area = areaMatch ? areas.find((item) => item.slug === areaMatch[1]) : undefined;
  const article = articleMatch ? articles.find((item) => item.slug === articleMatch[1]) : undefined;
  const isAdmin = location.startsWith("/admin");
  const isNotFound = location === "/404";
  const isUnknownBlogArticle = Boolean(articleMatch && !article);
  const isUnknownRoute = isNotFound || isUnknownBlogArticle || (!areaMatch && location !== "/" && !location.startsWith("/blog") && location !== "/privacidade" && !isAdmin);

  if (location === "/blog") {
    return { title: "Blog de Direito Previdenciário | Eduardo Ferreira Cavalheiro", description: "Artigos informativos sobre INSS, aposentadorias, benefícios por incapacidade, BPC/LOAS e planejamento previdenciário.", path: "/blog", image: DEFAULT_IMAGE, type: "website", robots: "index, follow" };
  }
  if (articleMatch && article) {
    return { title: `${article.title} | Eduardo Ferreira Cavalheiro`, description: truncateDescription(article.excerpt), path: `/blog/${article.slug}`, image: articleImage(article), type: "article", robots: "index, follow" };
  }
  if (area) {
    return { title: `${area.title}: quem tem direito e requisitos | Eduardo Cavalheiro`, description: truncateDescription(`${area.title}: entenda quem pode ter direito, os requisitos gerais e como funciona a análise previdenciária em Itaperuna/RJ e on-line.`), path: `/areas/${area.slug}`, image: DEFAULT_IMAGE, type: "website", robots: "index, follow" };
  }
  if (location === "/privacidade") {
    return { title: "Aviso de privacidade | Eduardo Ferreira Cavalheiro", description: "Entenda como os dados enviados pelo site e pelos comentários são utilizados e protegidos.", path: "/privacidade", image: DEFAULT_IMAGE, type: "website", robots: "index, follow" };
  }
  if (isAdmin) {
    return { title: "Painel administrativo | Eduardo Ferreira Cavalheiro", description: "Área administrativa do site.", path: location, image: DEFAULT_IMAGE, type: "website", robots: "noindex, nofollow" };
  }
  if (isUnknownRoute) {
    return { title: "Página não encontrada | Eduardo Ferreira Cavalheiro", description: "A página solicitada não foi encontrada. Volte ao início para continuar a navegação.", path: location, image: DEFAULT_IMAGE, type: "website", robots: "noindex, nofollow" };
  }
  return { title: "Advogado Previdenciário em Itaperuna/RJ | Eduardo Ferreira Cavalheiro", description: "Advogado previdenciário em Itaperuna/RJ: orientação em aposentadorias, benefícios do INSS, BPC/LOAS e atendimento online em todo o Brasil.", path: "/", image: DEFAULT_IMAGE, type: "website", robots: "index, follow" };
}

function legalServiceSchema() {
  return {
    "@type": ["Attorney", "LegalService"],
    "@id": SERVICE_ID,
    name: "Eduardo Ferreira Cavalheiro",
    legalName: "Eduardo Ferreira Cavalheiro",
    jobTitle: "Advogado Previdenciário",
    description: "Advocacia especializada em Direito Previdenciário, com atendimento em Itaperuna/RJ e online em todo o Brasil.",
    url: absoluteUrl("/"),
    image: DEFAULT_IMAGE,
    logo: DEFAULT_IMAGE,
    telephone: "+55 22 99803-7866",
    email: siteContentDefaults.email,
    identifier: "OAB/RJ nº 26.639/23",
    areaServed: "Itaperuna/RJ e todo o Brasil (online)",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rua Thomas Teixeira dos Santos, nº 98, sala 403, Cidade Nova",
      addressLocality: "Itaperuna",
      addressRegion: "RJ",
      postalCode: "28300-000",
      addressCountry: "BR",
    },
    sameAs: [
      `https://www.instagram.com/${siteContentDefaults.instagram.replace(/^@/, "")}/`,
      `https://www.tiktok.com/@${siteContentDefaults.tiktok.replace(/^@/, "")}`,
    ],
  };
}

function personSchema() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Eduardo Ferreira Cavalheiro",
    jobTitle: "Advogado Previdenciário",
    worksFor: { "@id": SERVICE_ID },
    url: absoluteUrl("/#sobre"),
  };
}

function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(items.at(-1)?.path || "/")}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function pageSchema(type: string, name: string, description: string, path: string, extra: Record<string, unknown> = {}) {
  return {
    "@type": type,
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    ...extra,
  };
}

export function getStructuredData(location: string, articles: BlogArticle[] = blogArticles) {
  const seo = getSeoData(location, articles);
  const articleMatch = location.match(/^\/blog\/([^/]+)$/);
  const areaMatch = location.match(/^\/areas\/([^/]+)$/);
  const article = articleMatch ? articles.find((item) => item.slug === articleMatch[1]) : undefined;
  const area = areaMatch ? areas.find((item) => item.slug === areaMatch[1]) : undefined;
  const graph: Array<Record<string, unknown>> = [legalServiceSchema(), personSchema()];

  if (location === "/") {
    graph.push(
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: absoluteUrl("/"), name: "Eduardo Ferreira Cavalheiro", inLanguage: "pt-BR" },
      pageSchema("WebPage", seo.title, seo.description, "/", { about: { "@id": SERVICE_ID } }),
      {
        "@type": "FAQPage",
        "@id": `${absoluteUrl("/")}#faqpage`,
        mainEntity: homeContentDefaults.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    );
  } else if (article) {
    const articlePath = `/blog/${article.slug}`;
    graph.push(
      {
        "@type": "BlogPosting",
        "@id": `${absoluteUrl(articlePath)}#article`,
        url: absoluteUrl(articlePath),
        headline: article.title,
        description: article.excerpt,
        articleSection: article.category,
        datePublished: articleDateToIso(article.date),
        dateModified: articleDateToIso(article.date),
        author: { "@id": PERSON_ID },
        publisher: { "@id": SERVICE_ID },
        image: articleImage(article),
        mainEntityOfPage: { "@id": `${absoluteUrl(articlePath)}#webpage` },
      },
      pageSchema("WebPage", article.title, seo.description, articlePath),
      breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Blog", path: "/blog" }, { name: article.title, path: articlePath }]),
    );
  } else if (area) {
    const areaPath = `/areas/${area.slug}`;
    graph.push(
      { "@type": "Service", "@id": `${absoluteUrl(areaPath)}#service`, name: area.title, description: area.summary, provider: { "@id": SERVICE_ID }, areaServed: "Itaperuna/RJ e todo o Brasil (online)", url: absoluteUrl(areaPath) },
      pageSchema("WebPage", seo.title, seo.description, areaPath),
      breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Áreas de atuação", path: "/#areas" }, { name: area.title, path: areaPath }]),
    );
  } else if (location === "/blog") {
    graph.push(pageSchema("CollectionPage", seo.title, seo.description, "/blog", { about: { "@id": SERVICE_ID } }), breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Blog", path: "/blog" }]));
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function absoluteSeoUrl(path: string) {
  return absoluteUrl(path);
}
