import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./SectionHero.css";

export default function SectionHero({ page, variant = "client" }) {
  return <section className={`mls-section-hero mls-section-hero--${variant}`} aria-labelledby="section-hero-heading">
    <div className="mls-section-hero-media">
      <img src={page.hero.src} alt={page.hero.alt} width={page.hero.width} height={page.hero.height} fetchPriority="high" decoding="async" />
    </div>
    <div className="mls-section-hero-inner">
      <div className="mls-section-hero-copy">
        <p className="mls-section-hero-title">{page.title}</p>
        <h1 id="section-hero-heading">{page.headline}</h1>
        <p className="mls-section-hero-intro">{page.intro}</p>
        <div className="mls-section-hero-actions">
          <Link to={page.primary.to} className="mls-section-primary">{page.primary.label}<ArrowRight size={18} aria-hidden="true"/></Link>
          <Link to={page.secondary.to} className="mls-section-secondary">{page.secondary.label}</Link>
        </div>
      </div>
    </div>
  </section>;
}
