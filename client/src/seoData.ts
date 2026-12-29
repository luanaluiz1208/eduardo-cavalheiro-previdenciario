import { areas } from "./data/areas";
import { blogArticles, type BlogArticle } from "./data/blog";

export const SITE_URL = "https://adveduardocavalheiro.com.br";
export const DEFAULT_IMAGE = `${SITE_URL}/assets/og-default.png`;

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

export function absoluteSeoUrl(path: string) {
  return absoluteUrl(path);
}
