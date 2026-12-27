import { Link } from "react-router-dom";
import ServiceFinder from "../components/ServiceFinder";
import { ArrowRight } from "lucide-react";

const serviceGroups = [
  {
    title: "Live Interpreting",
    description: "Real-time communication, in person or online.",
    services: [
      { name: "In-Person Interpreting", detail: "Appointments, meetings and events", path: "/services/in-person-interpreting", image: "in-person", imageLabel: "In person", alt: "An in-person ASL interpreting interaction" },
      { name: "Video Remote Interpreting (VRI)", detail: "Virtual meetings and remote access", path: "/services/video-remote-interpreting", image: "vri", imageLabel: "VRI", alt: "Participants communicating with an ASL interpreter by video" },
    ],
  },
  {
    title: "Recorded Translation",
    description: "Accessible content in ASL and English.",
    services: [
      { name: "English to ASL Translation", detail: "ASL videos from English content", path: "/services/english-asl-translation", image: "english-asl", imageLabel: "English → ASL", alt: "An ASL presenter recording a translation in a studio" },
      { name: "ASL to English Translation", detail: "English transcripts, captions and translations", path: "/services/asl-english-translation", image: "asl-english", imageLabel: "ASL → English", alt: "ASL video being translated into English content" },
    ],
  },
];

const settings = [
  { name: "Healthcare", path: "/settings/medical" },
  { name: "Education", path: "/settings/educational" },
  { name: "Corporate & Workplace", path: "/settings/business" },
  { name: "Community", path: "/settings/community" },
  { name: "Conferences & Events", path: "/contact" },
  { name: "Travel & Hospitality", path: "/contact" },
];

const coverage = [
  { name: "Orlando", path: "/locations/orlando" },
  { name: "Ocala", path: "/locations/ocala" },
  { name: "Central Florida", path: "/locations/central-florida" },
  { name: "Nationwide VRI", path: "/services/video-remote-interpreting-nationwide" },
];

const ink = { color: "var(--mls-charcoal)" };
const muted = { color: "var(--mls-muted-text)" };
const brandInk = { color: "var(--mls-brand-ink)" };
const border = { borderColor: "var(--mls-border)" };
const frame = "mx-auto w-full max-w-[76rem]";
const label = "text-xs font-semibold uppercase tracking-[.15em]";
const textLink = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline";

function ServiceGroup({ group }) {
  return <section className="mls-service-family" aria-label={group.title}>
    <div className="mls-service-family-header"><h3>{group.title}</h3><p>{group.description}</p></div>
    <div className="mls-service-family-grid">
      {group.services.map(service => <Link key={service.path} to={service.path} className="mls-editorial-tile">
        <div className="mls-editorial-tile-image"><img src={`/service-stories/${service.image}.webp`} alt={service.alt} width="1500" height="1000" loading="lazy" decoding="async" /></div>
        <div className="mls-editorial-tile-body"><h4>{service.name}</h4><p>{service.detail}</p><span className="mls-editorial-tile-link">View service <ArrowRight size={17} aria-hidden="true" /></span></div>
      </Link>)}
    </div>
  </section>;
}

export default function Services() {
  return (
    <div className="mls-public-site" style={{ backgroundColor: "var(--mls-page)" }}>
      {/* Full-width services hero with its own editorial background. */}
      <section aria-labelledby="services-heading" className="mls-services-hero">
        <div className="mls-services-hero-media">
          <img src="/services-hero.webp" alt="Professionals communicating in ASL in a meeting with a remote video participant" width="1672" height="941" fetchPriority="high" decoding="async" />
        </div>
        <div className={frame}>
          <div className="mls-services-hero-copy">
            <p className={label}>ASL Interpreting &amp; Translation</p>
            <h1 id="services-heading" className="mt-5 max-w-xl text-[clamp(2.25rem,4.7vw,4rem)] font-bold leading-[1.035] tracking-[-.045em] [text-wrap:balance]">
              Communication made accessible.
            </h1>
            <p className="mls-services-hero-description mt-5 max-w-md text-base leading-7 md:text-lg md:leading-8">
              Professional ASL services designed around the people, places, and conversations that matter.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-8">
              <Link to="/contact#request-form" className="mls-premium-button">
                Request Services <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/services#service-finder" className="mls-premium-secondary">Find my service</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two service families replace the dense collection of individual cards. */}
      <section id="core-services" aria-labelledby="core-services-heading" className="px-5 pb-14 sm:px-8 md:pb-20">
        <div className={frame}>
          <div className="mb-8 border-t pt-9 md:mb-10 md:pt-12" style={border}>
            <h2 id="core-services-heading" className="text-3xl font-bold tracking-tight md:text-[2.5rem]" style={ink}>Choose the right communication service.</h2>
          </div>
          <div className="mls-service-families">
            {serviceGroups.map((group) => <ServiceGroup key={group.title} group={group} />)}
          </div>

        </div>
      </section>

      <section aria-label="Find a service" className="px-5 pb-10 sm:px-8 md:pb-14"><div className={frame}><ServiceFinder /><Link className={textLink+" mt-4"} style={brandInk} to="/clients/pricing-billing">Rates & billing <ArrowRight size={16} aria-hidden="true"/></Link></div></section>
      <section aria-label="Specialized and ongoing services" className="px-5 pb-12 sm:px-8 md:pb-16">
        <div className={frame + " grid gap-4 md:grid-cols-2"}>
          {[{title:"Specialized interpreting",detail:"Deaf interpreter, team and DeafBlind access coordination",to:"/contact#request-form"},{title:"Ongoing partnerships",detail:"Explore recurring services and long-term arrangements",to:"/clients/ongoing-partnerships"}].map(item=>
            <Link key={item.to} to={item.to} className="group flex items-center justify-between gap-4 rounded-xl border p-5 md:p-7" style={{...border,background:"var(--mls-muted-surface)"}}><div><h2 className="text-xl font-bold" style={ink}>{item.title}</h2><p className="mt-1 text-sm" style={muted}>{item.detail}</p></div><ArrowRight size={22} className="shrink-0" style={brandInk} aria-hidden="true"/></Link>)}
        </div>
      </section>
      <section aria-labelledby="settings-heading" className="px-5 pb-14 sm:px-8 md:pb-20">
        <div className={`${frame} grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:gap-16`}>
          <div>
            <h2 id="settings-heading" className="text-2xl font-bold tracking-tight md:text-3xl" style={ink}>Where We Work</h2>
            <ul className="mt-5 grid grid-cols-1 gap-x-7 sm:grid-cols-2">
              {settings.map(({ name, path }) => (
                <li key={name} className="border-b" style={border}>
                  <Link to={path} className="group flex min-h-12 items-center justify-between gap-2 py-3 text-sm font-semibold md:text-base" style={ink}>{name}<ArrowRight size={16} className="shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" style={brandInk} aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0" style={border}>
            <h2 className="text-2xl font-bold leading-snug tracking-tight md:text-3xl" style={ink}>Florida in person.<br />Nationwide online.</h2>
            <p className="mt-3 max-w-md text-sm leading-6" style={muted}>On-site coverage is subject to interpreter availability. Video remote interpreting is available nationwide, when appropriate.</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
              {coverage.map(({ name, path }) => (
                <Link key={path} to={path} className={textLink} style={brandInk}>{name}<ArrowRight size={13} aria-hidden="true" /></Link>
              ))}
            </div>
          </div>
        </div>
      </section>



    </div>
  );
}
