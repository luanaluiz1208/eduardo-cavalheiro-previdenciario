import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { areas } from "@/data/areas";
import { blogArticles as fallbackArticles, type BlogArticle } from "@/data/blog";
import { useSiteContent, type SiteContentValues } from "@/data/siteContent";

const SITE_URL = "https://adveduardocavalheiro.com.br";
const DEFAULT_IMAGE = `${SITE_URL}/assets/og-default.png`;
const PERSON_ID = `${SITE_URL}/#eduardo-ferreira-cavalheiro`;
const SERVICE_ID = `${SITE_URL}/#legal-service`;

function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function plainText(value: string) {
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function truncateDescription(value: string, maxLength = 155) {
  const text = plainText(value);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).replace(/\s+\S*$/, "").trim()}…`;
}

function articleImage(article: BlogArticle) {
  return article.ogImage ? absoluteUrl(article.ogImage) : DEFAULT_IMAGE;
}

function articleDateToIso(value: string) {
  const months: Record<string, string> = {
    jan: "01", janeiro: "01", fev: "02", fevereiro: "02", mar: "03", março: "03", abr: "04", abril: "04",
    mai: "05", maio: "05", jun: "06", junho: "06", jul: "07", julho: "07", ago: "08", agosto: "08",
    set: "09", setembro: "09", out: "10", outubro: "10", nov: "11", novembro: "11", dez: "12", dezembro: "12",
  };
  const match = value.toLocaleLowerCase("pt-BR").match(/(\d{1,2})\s+([a-zç]+)\.?\s+(\d{4})/);
  if (!match) return undefined;
  const month = months[match[2]];
  return month ? `${match[3]}-${month}-${match[1].padStart(2, "0")}` : undefined;
}

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }
  element.href = url;
}

function setStructuredData(value: Record<string, unknown>) {
  let script = document.head.querySelector<HTMLScriptElement>('script[data-seo-structured-data="true"]');
  const graph = value["@graph"];
  if (Array.isArray(graph) && graph.length === 0) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.seoStructuredData = "true";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(value);
}

function legalServiceSchema(content: SiteContentValues) {
  return {
    "@type": "LegalService",
    "@id": SERVICE_ID,
    name: "Eduardo Ferreira Cavalheiro",
    url: `${SITE_URL}/`,
    logo: DEFAULT_IMAGE,
    image: DEFAULT_IMAGE,
    email: content.email,
    telephone: `+55 ${content.whatsapp.replace(/\D/g, "")}`,
    areaServed: { "@type": "Country", name: "Brasil" },
    address: {
      "@type": "PostalAddress",
      streetAddress: content.officeAddress,
      addressLocality: "Itaperuna",
      addressRegion: "RJ",
      postalCode: "28300-000",
      addressCountry: "BR",
    },
    sameAs: [
      `https://www.instagram.com/${content.instagram.replace(/^@/, "")}/`,
      `https://www.tiktok.com/@${content.tiktok.replace(/^@/, "")}`,
    ],
  };
}

function personSchema() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Eduardo Ferreira Cavalheiro",
    jobTitle: "Advogado Previdenciarista",
    worksFor: { "@id": SERVICE_ID },
    url: `${SITE_URL}/#sobre`,
  };
}

function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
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

function getArticle(slug: string, articles: BlogArticle[]) {
  return articles.find((article) => article.slug === slug);
}

export default function Seo() {
  const [location] = useLocation();
  const content = useSiteContent();
  const [articles, setArticles] = useState<BlogArticle[]>(fallbackArticles);

  useEffect(() => {
    if (!location.startsWith("/blog")) return;
    let active = true;
    fetch("/api/articles")
      .then((response) => response.ok ? response.json() : null)
      .then((payload: { articles?: BlogArticle[] } | null) => {
        if (!active || !payload?.articles?.length) return;
        setArticles((current) => {
          const savedSlugs = new Set(payload.articles?.map((article) => article.slug));
          return [...(payload.articles || []), ...current.filter((article) => !savedSlugs.has(article.slug))];
        });
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [location]);

  useEffect(() => {
    const areaMatch = location.match(/^\/areas\/([^/]+)$/);
    const articleMatch = location.match(/^\/blog\/([^/]+)$/);
    const area = areaMatch ? areas.find((item) => item.slug === areaMatch[1]) : undefined;
    const article = articleMatch ? getArticle(articleMatch[1], articles) : undefined;
    const isAdmin = location.startsWith("/admin");
    const isNotFound = location === "/404";
    const isUnknownBlogArticle = Boolean(articleMatch && !article);
    const isUnknownRoute = isNotFound || isUnknownBlogArticle || (!areaMatch && location !== "/" && !location.startsWith("/blog"));

    let title = "Advogado Previdenciário em Itaperuna/RJ | Eduardo Ferreira Cavalheiro";
    let description = "Advogado previdenciário em Itaperuna/RJ: orientação em aposentadorias, benefícios do INSS, BPC/LOAS e atendimento online em todo o Brasil.";
    let path = location || "/";
    let image = DEFAULT_IMAGE;
    let schema: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@graph": [
        legalServiceSchema(content),
        personSchema(),
        { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: "Eduardo Ferreira Cavalheiro", inLanguage: "pt-BR" },
      ],
    };

    if (location === "/blog") {
      title = "Blog de Direito Previdenciário | Eduardo Ferreira Cavalheiro";
      description = "Artigos informativos sobre INSS, aposentadorias, benefícios por incapacidade, BPC/LOAS e planejamento previdenciário.";
      schema["@graph"] = [
        legalServiceSchema(content),
        personSchema(),
        pageSchema("CollectionPage", title, description, "/blog", { about: { "@id": SERVICE_ID } }),
        breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Blog", path: "/blog" }]),
      ];
    } else if (articleMatch && article) {
      title = `${article.title} | Eduardo Ferreira Cavalheiro`;
      description = truncateDescription(article.excerpt);
      path = `/blog/${article.slug}`;
      image = articleImage(article);
      schema["@graph"] = [
        legalServiceSchema(content),
        personSchema(),
        {
          "@type": "BlogPosting",
          "@id": `${absoluteUrl(path)}#article`,
          url: absoluteUrl(path),
          headline: article.title,
          description: article.excerpt,
          articleSection: article.category,
          datePublished: articleDateToIso(article.date),
          dateModified: articleDateToIso(article.date),
          author: { "@id": PERSON_ID },
          publisher: { "@id": SERVICE_ID },
          image,
          mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
        },
        pageSchema("WebPage", article.title, description, path),
        breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Blog", path: "/blog" }, { name: article.title, path }]),
      ];
    } else if (area) {
      title = `${area.title}: quem tem direito e requisitos | Eduardo Cavalheiro`;
      description = truncateDescription(`${area.title}: entenda quem pode ter direito, os requisitos gerais e como funciona a análise previdenciária em Itaperuna/RJ e on-line.`);
      path = `/areas/${area.slug}`;
      schema["@graph"] = [
        legalServiceSchema(content),
        personSchema(),
        {
          "@type": "Service",
          "@id": `${absoluteUrl(path)}#service`,
          name: area.title,
          description: area.summary,
          provider: { "@id": SERVICE_ID },
          areaServed: { "@type": "Country", name: "Brasil" },
          url: absoluteUrl(path),
        },
        pageSchema("WebPage", title, description, path),
        breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Áreas de atuação", path: "/#areas" }, { name: area.title, path }]),
      ];
    } else if (location === "/privacidade") {
      title = "Aviso de privacidade | Eduardo Ferreira Cavalheiro";
      description = "Entenda como os dados enviados pelo site e pelos comentários são utilizados e protegidos.";
      schema["@graph"] = [legalServiceSchema(content), pageSchema("WebPage", title, description, "/privacidade"), breadcrumbSchema([{ name: "Início", path: "/" }, { name: "Aviso de privacidade", path: "/privacidade" }])];
    } else if (isAdmin) {
      title = "Painel administrativo | Eduardo Ferreira Cavalheiro";
      description = "Área administrativa do site.";
      schema["@graph"] = [];
    } else if (isUnknownRoute) {
      title = "Página não encontrada | Eduardo Ferreira Cavalheiro";
      description = "A página solicitada não foi encontrada. Volte ao início para continuar a navegação.";
      schema["@graph"] = [];
    }

    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", absoluteUrl(path));
    setMeta("property", "og:type", article ? "article" : "website");
    setMeta("property", "og:image", image);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);
    setCanonical(absoluteUrl(path));
    setMeta("name", "robots", isAdmin || isUnknownRoute ? "noindex, nofollow" : "index, follow");
    setStructuredData(schema);
  }, [articles, content, location]);

  return null;
}
