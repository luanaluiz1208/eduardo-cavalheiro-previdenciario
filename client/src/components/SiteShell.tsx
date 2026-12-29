/**
 * Direção visual: Arquivo de Confiança — navegação calma, materiais sóbrios e dourado pontual.
 * Este componente preserva a mesma rota de contato e a assinatura institucional em todas as páginas.
 */

import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, Instagram, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { areas, whatsappLink } from "@/data/areas";
import { mapsSearchLink, useSiteContent, useSiteImages } from "@/data/siteContent";

type SiteShellProps = {
  children: ReactNode;
};

const navItems = [
  { label: "O escritório", href: "/#sobre" },
  { label: "Dúvidas frequentes", href: "/#duvidas" },
  { label: "Providenciando a Previdência", href: "/blog" },
  { label: "Contato", href: "/#contato" },
];

const featuredAreaSlugs = [
  "aposentadoria-por-idade",
  "planejamento-previdenciario",
  "revisao-de-beneficios",
  "auxilio-acidente",
  "pensao-por-morte",
  "salario-maternidade",
  "bpc-loas",
  "beneficio-por-incapacidade-temporaria",
];

const featuredAreas = featuredAreaSlugs
  .map((slug) => areas.find((area) => area.slug === slug))
  .filter((area): area is (typeof areas)[number] => Boolean(area));

export default function SiteShell({ children }: SiteShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();
  const content = useSiteContent();
  const images = useSiteImages();
  const officeMapsLink = mapsSearchLink(content.officeAddress);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>(
      "main section:not(.hero-section):not(.motion-section), main article, main .blog-featured-card, main .blog-card, main .detail-block"
    ));
    if (!targets.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -7% 0px" });

    targets.forEach((target) => {
      target.classList.add("site-motion-target");
      observer.observe(target);
    });
    return () => observer.disconnect();
  }, [location]);

  const closeMenu = () => setMenuOpen(false);
  const isAreasActive = location.startsWith("/areas");

  const areasNavigation = (mobile = false) => mobile ? (
    <div className="mobile-area-group">
      <a href="/#areas" className={isAreasActive ? "active" : undefined} onClick={closeMenu}>Áreas de atuação</a>
      <div className="mobile-area-links">
        {featuredAreas.map((area) => <a href={`/areas/${area.slug}`} onClick={closeMenu} key={area.slug}>{area.title}</a>)}
        <a href="/#areas" className="mobile-area-all" onClick={closeMenu}>Ver todas as áreas <span aria-hidden="true">→</span></a>
      </div>
    </div>
  ) : (
    <div className={`nav-dropdown${isAreasActive ? " is-active" : ""}`}>
      <a href="/#areas" className="nav-dropdown-trigger" aria-haspopup="true">Áreas de atuação <ChevronDown size={15} aria-hidden="true" /></a>
      <div className="nav-dropdown-menu" role="menu">
        <div className="nav-dropdown-grid">
          {featuredAreas.map((area) => <a href={`/areas/${area.slug}`} role="menuitem" key={area.slug}><strong>{area.title}</strong><span>{area.summary}</span></a>)}
        </div>
        <a href="/#areas" className="nav-dropdown-all">Ver todas as áreas <span aria-hidden="true">→</span></a>
      </div>
    </div>
  );

  return (
    <div className="site-shell">
      <a className="skip-link" href="#conteudo-principal">Ir para o conteúdo</a>
      <div className="top-line">
        <div className="content-width top-line-inner">
          <span><MapPin size={14} aria-hidden="true" /> Itaperuna · Rio de Janeiro <strong className="top-line-oab">· OAB/RJ nº 26.639/23</strong></span>
          <span className="top-line-availability">Atendimento presencial e online em todo o Brasil</span>
        </div>
      </div>

      <header className="site-header">
        <div className="content-width nav-inner">
          <nav className="desktop-nav" aria-label="Navegação principal">
            {navItems.slice(0, 1).map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
            {areasNavigation()}
            {navItems.slice(1).map((item) => <a href={item.href} className={location.startsWith("/blog") && item.href === "/blog" ? "active" : undefined} key={item.href}>{item.label}</a>)}
          </nav>

          <a href={whatsappLink("Olá, Eduardo. Gostaria de falar sobre meu caso previdenciário.", content.whatsapp)} className="header-cta" target="_blank" rel="noreferrer">
            <img src="/assets/whatsapp-mark.svg" alt="" className="header-whatsapp-icon" /> Falar no WhatsApp
          </a>

          <button className="mobile-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen}>
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
        {menuOpen && (
          <div className="mobile-menu">
            <nav aria-label="Navegação móvel">
              {navItems.slice(0, 1).map((item) => <a href={item.href} onClick={closeMenu} key={item.href}>{item.label}</a>)}
              {areasNavigation(true)}
              {navItems.slice(1).map((item) => <a href={item.href} className={location.startsWith("/blog") && item.href === "/blog" ? "active" : undefined} onClick={closeMenu} key={item.href}>{item.label}</a>)}
            </nav>
            <a href={whatsappLink("Olá, Eduardo. Gostaria de falar sobre meu caso previdenciário.", content.whatsapp)} className="button button-gold" target="_blank" rel="noreferrer" onClick={closeMenu}>
              <img src="/assets/whatsapp-mark.svg" alt="" className="header-whatsapp-icon" /> Falar no WhatsApp
            </a>
          </div>
        )}
      </header>

      <main id="conteudo-principal" tabIndex={-1}>{children}</main>

      <footer className="site-footer">
        <div className="content-width footer-grid">
          <div className="footer-brand">
            <Link href="/" className="footer-logo-link" aria-label="Voltar ao início">
              <img src={images.headerLogo} alt="Eduardo Ferreira Cavalheiro — Advogado Previdenciário" className="footer-logo" />
            </Link>
          </div>
          <div className="footer-column">
            <p className="footer-label">Navegue</p>
            <a href="/#sobre">O escritório</a>
            <a href="/#areas">Áreas de atuação</a>
            <a href="/#duvidas">Dúvidas frequentes</a>
            <a href="/blog">Providenciando a Previdência</a>
            <a href="/#contato">Contato</a>
          </div>
            <div className="footer-column">
            <p className="footer-label">Canais de contato</p>
            <a href={whatsappLink("Olá, Eduardo. Gostaria de falar sobre meu caso previdenciário.", content.whatsapp)} target="_blank" rel="noreferrer"><Phone size={15} aria-hidden="true" />{content.whatsapp}</a>
            <a href={`mailto:${content.email}`}><Mail size={15} aria-hidden="true" />{content.email}</a>
            <a href={`https://www.instagram.com/${content.instagram.replace(/^@/, "")}/`} target="_blank" rel="noreferrer"><Instagram size={15} aria-hidden="true" />{content.instagram}</a>
            <a href={officeMapsLink} target="_blank" rel="noreferrer"><MapPin size={15} aria-hidden="true" />Ver no Google Maps</a>
            <p className="footer-meta"><MapPin size={15} aria-hidden="true" />{content.officeAddress}</p>
            <p className="footer-meta"><span aria-hidden="true">◷</span>{content.officeHours}</p>
          </div>
        </div>
        <div className="content-width footer-bottom">
          <p>© {new Date().getFullYear()} Eduardo Ferreira Cavalheiro. OAB/RJ nº 26.639/23.</p>
          <p>Conteúdo informativo. A análise depende das particularidades de cada caso.</p>
          <Link href="/privacidade" className="footer-privacy-link">Aviso de privacidade</Link>
        </div>
      </footer>

      <a href={whatsappLink("Olá, Eduardo. Gostaria de falar sobre meu caso previdenciário.", content.whatsapp)} className="whatsapp-fab" target="_blank" rel="noreferrer" aria-label="Abrir conversa no WhatsApp" title="Falar com Eduardo pelo WhatsApp">
        <span className="whatsapp-fab-icon" aria-hidden="true">
          <img src="/assets/whatsapp-mark.svg" alt="" />
        </span>
      </a>
    </div>
  );
}
