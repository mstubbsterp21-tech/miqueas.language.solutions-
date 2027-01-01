import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, ArrowLeftRight, ArrowUpRight, BookOpen, Briefcase, CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Clock, Ear, Eye, FileText, GraduationCap, Hand, Heart, Lock, MapPin, MessageCircle, Phone, Search, Settings, ShieldCheck, Users, Video, UserRound, CircleDollarSign, RotateCcw } from "lucide-react";
import { resourcePages } from "../content/resourcePages";
import { audienceFAQPages, audienceHubLinks } from "../content/sectionHubs";
import SectionHero from "../components/SectionHero";
import { PricingOverview, ResourceTool } from "../components/ResourceTools";
import ClientRateGuide from "../components/ClientRateGuide";
import "./ResourceHub.css";

const icons = { users: Users, calendar: CalendarDays, check: CheckCircle2, book: BookOpen, shield: ShieldCheck, graduation: GraduationCap, file: FileText, eye: Eye, message: MessageCircle, clock: Clock, settings: Settings, phone: Phone, map: MapPin, heart: Heart, briefcase: Briefcase, arrow: ArrowRight, video: Video, hands: Hand, ear: Ear, lock: Lock };
const external = to => /^https?:\/\//.test(to);
function ResourceLink({ to, children, className, ...props }) {
  return external(to) ? <a href={to} target="_blank" rel="noopener noreferrer" className={className} {...props}>{children}</a>
    : to.startsWith("#") || to.startsWith("mailto:") || to.startsWith("tel:") ? <a href={to} className={className} {...props}>{children}</a>
      : <Link to={to} className={className} {...props}>{children}</Link>;
}
function StoryImage({ image, hero = false }) {
  return <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading={hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : "auto"} decoding="async" />;
}
function Hero({ page, parent, design }) {
  return <div className={"rh-hero rh-hero--" + design}><div className="rh-frame">
    <nav aria-label="Breadcrumb" className="rh-breadcrumb"><Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" />{!page.hub && <><Link to={parent}>{resourcePages[parent].title}</Link><ChevronRight size={14} aria-hidden="true" /></>}<span aria-current="page">{page.title}</span></nav>
    <div className="rh-hero-grid">
      <div className="rh-hero-copy"><h1>{page.headline}</h1><p>{page.intro}</p><div className="rh-actions"><ResourceLink to={page.primary.to} className="rh-button rh-primary">{page.primary.label}<ArrowRight size={18} aria-hidden="true" /></ResourceLink><ResourceLink to={page.secondary.to} className="rh-button rh-secondary">{page.secondary.label}</ResourceLink></div></div>
      <div className="rh-hero-image"><StoryImage image={page.hero} hero /></div>
    </div>
  </div></div>;
}
function ItemLink({ item }) {
  return item.href ? <ResourceLink to={item.href}>{item.title} {external(item.href) ? <ArrowUpRight size={15} aria-label="Opens in a new tab" /> : <ArrowRight size={15} aria-hidden="true" />}</ResourceLink> : item.title;
}
function Heading({ section }) {
  return <header className="rh-section-heading"><h2>{section.title}</h2>{section.intro && <p>{section.intro}</p>}</header>;
}
function Takeaways({ section, style = "line" }) {
  return <section className={"rh-section rh-takeaways rh-takeaways--" + style}><Heading section={section} /><div className="rh-takeaway-grid">{section.items.map(item => {
    const Icon = icons[item.icon] || CheckCircle2;
    return <article key={item.title} className="rh-takeaway"><span className="rh-item-symbol"><Icon size={25} strokeWidth={1.7} aria-hidden="true" /></span><div><h3><ItemLink item={item} /></h3><p>{item.text}</p></div></article>;
  })}</div></section>;
}
function Process({ section, mode = "horizontal" }) {
  return <section className={"rh-section rh-process rh-process--" + mode}><Heading section={section} /><ol className="rh-process-track">{section.items.map((item,index) => { const Icon = icons[item.icon] || CheckCircle2; return <li key={item.title}><div className="rh-process-node"><Icon size={23} aria-hidden="true" strokeWidth={1.7} /><span aria-hidden="true">{index+1}</span></div><div><h3><ItemLink item={item} /></h3><p>{item.text}</p></div></li>; })}</ol></section>;
}
const navIcons = { "booking-guide": CalendarDays, "working-with-interpreters": Users, "pricing-billing": CircleDollarSign, "ongoing-partnerships": Briefcase, "clients": FileText, "know-your-rights": ShieldCheck, "request-access": MessageCircle, "communication-options": Ear, "resources": BookOpen, "feedback": Heart, "faqs": BookOpen, "consumers": ShieldCheck };
function NavigationMosaic({ links, community = false }) {
  return <section className={"rh-navigation rh-mosaic " + (community ? "rh-community-mosaic" : "rh-client-mosaic")} aria-label="Explore resources"><h2>{community ? "What would you like to do?" : "What are you planning?"}</h2><div className="rh-mosaic-grid">{links.map(({title,href,copy}) => {
    const Icon = navIcons[href.split("/").at(-1)] || ArrowRight;
    return <ResourceLink key={href} to={href} className={"rh-mosaic-card rh-mosaic-" + href.split("/").at(-1)}><Icon size={30} strokeWidth={1.55} aria-hidden="true" /><div><h3>{title}</h3><p>{copy}</p></div><ArrowRight size={21} aria-hidden="true" /></ResourceLink>;
  })}</div></section>;
}
function QuickLinks({ links, title }) {
  return <section className="rh-quick-links"><h2>{title}</h2><div>{links.map(({ title: name, href }) => <ResourceLink key={href} to={href}>{name}{external(href) ? <ArrowUpRight size={17} aria-label="Opens in a new tab" /> : <ArrowRight size={17} aria-hidden="true" />}</ResourceLink>)}</div></section>;
}
function FAQ({ page }) {
  return <section className="rh-faq" aria-labelledby="rh-faq-heading"><h2 id="rh-faq-heading">Good to know.</h2><div>{page.faqs.map(({ question, answer }) => <details key={question}><summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div></section>;
}
function Sightline({ section }) {
  return <section className="rh-section rh-sightline-section"><Heading section={section} /><div className="rh-sightline-grid"><figure className="rh-sightline"><div className="rh-role rh-role-interpreter"><Users size={28} strokeWidth={1.6} aria-hidden="true" /><strong>Interpreter</strong><span>Facilitates access</span></div><div className="rh-sightline-branches" aria-hidden="true"><i /><i /></div><div className="rh-sightline-people"><div className="rh-role"><UserRound size={30} strokeWidth={1.6} aria-hidden="true" /><strong>Participant</strong></div><div className="rh-direct"><ArrowLeftRight size={30} aria-hidden="true" /><span>Direct conversation</span></div><div className="rh-role"><UserRound size={30} strokeWidth={1.6} aria-hidden="true" /><strong>Participant</strong></div></div><figcaption>Talk to each other. Keep the interpreter and shared visuals in view.</figcaption></figure><div className="rh-sightline-points">{section.items.map(item => { const Icon=icons[item.icon]; return <div key={item.title}><Icon aria-hidden="true" size={23} /><div><h3>{item.title}</h3><p>{item.text}</p></div></div>; })}</div></div></section>;
}
function QuoteAnatomy({ section }) {
  return <section className="rh-section rh-quote"><Heading section={section} /><div className="rh-equation">{section.items.map((item,i)=>{const Icon=icons[item.icon]||Clock;return <React.Fragment key={item.title}>{i>0&&<span className="rh-plus" aria-hidden="true">+</span>}<article><Icon size={27} strokeWidth={1.6} aria-hidden="true" /><h3>{item.title}</h3><p>{item.text}</p></article></React.Fragment>})}</div><div className="rh-equals"><span aria-hidden="true">=</span><strong>Your assignment-specific quote</strong></div></section>;
}
function PartnershipLoop({ section }) {
  return <section className="rh-section rh-loop"><Heading section={section} /><div className="rh-loop-track">{section.items.map((item,i) => {const Icon=icons[item.icon]||CalendarDays;return <article key={item.title}><div className="rh-loop-node"><Icon size={27} strokeWidth={1.5} aria-hidden="true" /></div><h3>{item.title}</h3><p>{item.text}</p>{i<2&&<ArrowRight className="rh-loop-arrow" aria-hidden="true" size={23} />}</article>})}<div className="rh-loop-return"><RotateCcw size={18} aria-hidden="true" /> Revisit as needs change</div></div></section>;
}
function RightsFinder({ section }) {
  return <section className="rh-section rh-rights-finder"><Heading section={section} /><div className="rh-rights-grid">{section.items.map((item,index)=>{const Icon=icons[item.icon]||ShieldCheck;return <ResourceLink to={item.href} key={item.title} className="rh-rights-card"><Icon size={32} strokeWidth={1.55} aria-hidden="true" /><div><h3>{item.title}</h3><p>{item.text}</p><strong>{["ADA effective communication","EEOC workplace guidance","U.S. Department of Education","NAD advocacy resources"][index]} <ArrowUpRight size={16} aria-hidden="true" /></strong></div></ResourceLink>})}</div></section>;
}
function CommunicationMatrix({ sections }) {
  return <section className="rh-section rh-communication-matrix">
    <div className="rh-modes" aria-label="Examples of ways to access information">{[[Eye,"Visual","Signing & speechreading"],[Hand,"Tactile","Tactile signing & PT (ProTactile)"],[FileText,"Text","Captions & written information"],[Ear,"Sound","Assistive listening"]].map(([Icon,label,examples])=><div key={label}><Icon size={31} strokeWidth={1.55} aria-hidden="true" /><strong>{label}</strong><span>{examples}</span></div>)}</div>
    <div className="rh-matrix-columns">{sections.map(section=><div className="rh-matrix-group" key={section.title}><Heading section={section} /><ul>{section.items.map(item=>{const Icon=icons[item.icon]||MessageCircle;return <li key={item.title}><Icon size={25} strokeWidth={1.6} aria-hidden="true" /><div><h3><ItemLink item={item}/></h3><p>{item.text}</p></div></li>})}</ul></div>)}</div>
  </section>;
}
function ConsumerTimeline({ sections }) {
  return <section className="rh-consumer-timeline" aria-label="Before, during and after your assignment">{sections.map((section,index)=><article className="rh-phase" key={section.title}><div className="rh-phase-label"><span className="rh-phase-dot">{[<CalendarDays key="a" size={23} />,<MessageCircle key="b" size={23} />,<Heart key="c" size={23} />][index]}</span><h2>{section.title}</h2></div><div className="rh-phase-points">{section.items.map(item=><div key={item.title}><h3><ItemLink item={item}/></h3><p>{item.text}</p></div>)}</div></article>)}</section>;
}
function DirectoryGuide({ section }) {
  return <section className="rh-directory-guide"><Heading section={section}/><div>{section.items.map(item=>{const Icon=icons[item.icon]||Search;return <article key={item.title}><Icon size={23} strokeWidth={1.65} aria-hidden="true"/><div><h3>{item.title}</h3><p>{item.text}</p></div></article>})}</div></section>;
}
function FeedbackChannels({ section }) {
  return <section className="rh-feedback-channels"><Heading section={section}/><div>{section.items.map(item=>{const Icon=icons[item.icon]||MessageCircle;return <article key={item.title}><Icon size={29} strokeWidth={1.55} aria-hidden="true"/><h3><ItemLink item={item}/></h3><p>{item.text}</p></article>})}</div></section>;
}
const C="/clients", D="/deaf-and-hard-of-hearing";
const designs = {[C]:"client-hub",[C+"/booking-guide"]:"booking",[C+"/working-with-interpreters"]:"client-work",[C+"/pricing-billing"]:"pricing",[C+"/ongoing-partnerships"]:"partnership",[D]:"community-hub",[D+"/know-your-rights"]:"rights",[D+"/request-access"]:"access",[D+"/communication-options"]:"options",[D+"/working-with-interpreters"]:"consumer-work",[D+"/resources"]:"directory",[D+"/feedback"]:"feedback"};
function PageBody({ design, page }) {
  const [a,b,c] = page.sections;
  // Each route uses a composition designed around its task, rather than the
  // previous image-and-card sequence. All factual sections stay available.
  switch(design) {
    case "client-hub": return <NavigationMosaic links={audienceHubLinks(C)}/>;
    case "booking": return <><Process section={a}/><ResourceTool type="booking"/><Takeaways section={b} style="checklist"/></>;
    case "client-work": return <><Sightline section={a}/><Takeaways section={b} style="feature"/><Process section={c} mode="notice"/></>;
    case "pricing": return <><ClientRateGuide/><PricingOverview/><QuoteAnatomy section={a}/><Process section={b} mode="vertical"/></>;
    case "partnership": return <><Takeaways section={a} style="feature"/><PartnershipLoop section={b}/><Takeaways section={c} style="sectors"/></>;
    case "community-hub": return <NavigationMosaic links={audienceHubLinks(D)} community/>;
    case "rights": return <><RightsFinder section={a}/><Process section={b} mode="vertical"/></>;
    case "access": return <><ResourceTool type="access"/><Process section={a}/><Takeaways section={b} style="checklist"/></>;
    case "options": return <><CommunicationMatrix sections={[a,b]}/><Takeaways section={c} style="feature"/></>;
    case "consumer-work": return <ConsumerTimeline sections={page.sections}/>;
    case "directory": return <><ResourceTool type="directory"/><DirectoryGuide section={a}/></>;
    case "feedback": return <><FeedbackChannels section={a}/><ResourceTool type="feedback"/><Process section={b} mode="notice"/></>;
    default: return null;
  }
}
export default function ResourceHub() {
  const path = useLocation().pathname.replace(/\/$/, "");
  const page = resourcePages[path];
  const parent = path.startsWith(C) ? C : D;
  const faqPage = audienceFAQPages[path];
  if (faqPage) return <div className="mls-resource-page rh-faq-page" key={path}>
    <header className="rh-faq-page-header"><div className="rh-frame">
      <Link to={parent} className="rh-back">← {resourcePages[parent].title}</Link>
      <h1>{faqPage.headline}</h1><p>{faqPage.intro}</p>
    </div></header>
    <div className="rh-frame rh-content"><FAQ page={faqPage}/><QuickLinks title="Explore resources" links={resourcePages[parent].navigation}/></div>
  </div>;
  if (!page) return <Navigate to={parent} replace />;
  const design=designs[path];
  return <div className={"mls-resource-page rh-design-" + design} data-resource-design={design} key={path}>
    {page.hub ? <SectionHero page={page} variant={path === C ? "client" : "community"}/> : <Hero page={page} parent={parent} design={design}/>}
    <div className="rh-frame rh-content">
      <PageBody design={design} page={page}/>
      {!page.hub && page.faqs?.length > 0 && <FAQ page={page}/>}
      {!page.hub && page.sources?.length > 0 && <QuickLinks title="Trusted resources" links={page.sources}/>}
      {page.related?.length > 0 && <QuickLinks title="Keep exploring." links={page.hub ? page.related.filter(link=>!audienceHubLinks(path).some(nav=>nav.href===link.href)) : page.related}/>}
      {!page.hub && <Link className="rh-back" to={parent}>← Back to {resourcePages[parent].title.toLowerCase()}</Link>}
      {!page.hub && <p className="rh-photo-note">Illustrative photography; not actual MLS clients or staff.</p>}
    </div>
  </div>;
}
