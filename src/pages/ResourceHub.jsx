import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Briefcase, CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Clock, Ear, Eye, FileText, GraduationCap, Hand, Heart, Lock, MapPin, MessageCircle, Phone, Settings, ShieldCheck, Users, Video } from "lucide-react";
import { resourcePages } from "../content/resourcePages";
import { PricingOverview, ResourceTool } from "../components/ResourceTools";
import "./ResourceHub.css";

const icons = { users: Users, calendar: CalendarDays, check: CheckCircle2, book: BookOpen, shield: ShieldCheck, graduation: GraduationCap, file: FileText, eye: Eye, message: MessageCircle, clock: Clock, settings: Settings, phone: Phone, map: MapPin, heart: Heart, briefcase: Briefcase, arrow: ArrowRight, video: Video, hands: Hand, ear: Ear, lock: Lock };
const external = to => /^https?:\/\//.test(to);
function ResourceLink({ to, children, className }) {
  return external(to) ? <a href={to} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
    : to.startsWith("#") || to.startsWith("mailto:") || to.startsWith("tel:") ? <a href={to} className={className}>{children}</a>
      : <Link to={to} className={className}>{children}</Link>;
}
function StoryImage({ image, hero = false }) {
  return <img src={image.src} alt={image.alt} width="1440" height="960" loading={hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : "auto"} decoding="async" />;
}
function LinkList({ links, related = false }) {
  return <div className={related ? "rh-link-list rh-related-list" : "rh-link-list"}>{links.map(({ title, href, copy }, index) => {
    const Icon = [CalendarDays, Users, FileText, Briefcase, BookOpen, MessageCircle][index % 6];
    return <ResourceLink key={href} to={href} className="rh-nav-card"><span className="rh-nav-icon"><Icon size={24} strokeWidth={1.65} aria-hidden="true" /></span><div><h3>{title}</h3><p>{copy}</p></div><ArrowRight size={20} aria-hidden="true" /></ResourceLink>;
  })}</div>;
}
function StorySection({ section }) {
  const { title, intro, type, items, image } = section;
  return <section className={"rh-section rh-" + type}>
    <div className="rh-section-heading"><h2>{title}</h2>{intro && <p>{intro}</p>}</div>
    <div className="rh-section-body">
      {image && <div className="rh-section-image"><StoryImage image={image} /></div>}
      <div className="rh-items">{items.map(({ icon, title: name, text, href }, index) => {
        const Icon = icons[icon] || CheckCircle2;
        return <div className="rh-item" key={name}><div className="rh-item-symbol">{type === "steps" ? <span>{index + 1}</span> : <Icon size={26} strokeWidth={1.6} aria-hidden="true" />}</div><div><h3>{href ? <ResourceLink to={href}>{name} {external(href) ? <ArrowUpRight size={16} aria-label="Opens in a new tab" /> : <ArrowRight size={16} aria-hidden="true" />}</ResourceLink> : name}</h3><p>{text}</p></div></div>;
      })}</div>
    </div>
  </section>;
}
export default function ResourceHub() {
  const path = useLocation().pathname.replace(/\/$/, "");
  const page = resourcePages[path];
  const parent = path.startsWith("/clients") ? "/clients" : "/deaf-and-hard-of-hearing";
  if (!page) return <Navigate to={parent} replace />;
  return <div className="mls-resource-page" key={path}>
    <div className="rh-hero"><div className="rh-frame">
      <nav aria-label="Breadcrumb" className="rh-breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" />{!page.hub && <><Link to={parent}>{resourcePages[parent].title}</Link><ChevronRight size={14} aria-hidden="true" /></>}<span aria-current="page">{page.title}</span></nav>
      <div className="rh-hero-grid"><div className="rh-hero-copy"><h1>{page.headline}</h1><p>{page.intro}</p><div className="rh-actions"><ResourceLink to={page.primary.to} className="rh-button rh-primary">{page.primary.label}<ArrowRight size={18} aria-hidden="true" /></ResourceLink><ResourceLink to={page.secondary.to} className="rh-button rh-secondary">{page.secondary.label}</ResourceLink></div></div><div className="rh-hero-image"><StoryImage image={page.hero} hero /></div></div>
    </div></div>
    <div className="rh-frame rh-content">
      {page.navigation && <section className="rh-navigation" aria-label="Explore resources"><h2>{parent === "/clients" ? "Plan, book and work together." : "Explore your options."}</h2><LinkList links={page.navigation} /></section>}
      {page.tool && <ResourceTool key={path} type={page.tool} />}
      {page.pricing && <PricingOverview />}
      {page.sections.map(section => <StorySection key={section.title} section={section} />)}
      {page.faqs?.length > 0 && <section className="rh-faq" aria-labelledby="rh-faq-heading"><h2 id="rh-faq-heading">Good to know.</h2><div>{page.faqs.map(({ question, answer }) => <details key={question}><summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>}
      {page.sources?.length > 0 && <section className="rh-sources"><h2>Trusted resources</h2><div className="rh-directory">{page.sources.map(({ title, href, description }) => <a className="rh-directory-link" key={href} href={href} target="_blank" rel="noopener noreferrer"><div><strong>{title}</strong><p>{description}</p></div><ArrowUpRight size={20} aria-label="Opens in a new tab" /></a>)}</div></section>}
      {page.related?.length > 0 && <section className="rh-related"><h2>Keep exploring.</h2><LinkList links={page.related} related /></section>}
      {!page.hub && <Link className="rh-back" to={parent}>← Back to {resourcePages[parent].title.toLowerCase()}</Link>}
      <p className="rh-photo-note">Illustrative photography; not actual MLS clients or staff.</p>
    </div>
  </div>;
}
