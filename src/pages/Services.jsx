import { Link } from "react-router-dom";
import ServiceFinder from "../components/ServiceFinder";
import { ArrowRight, ChevronDown } from "lucide-react";

const serviceGroups = [
  {
    title: "Live Interpreting",
    description: "Real-time communication, in person or online.",
    services: [
      { name: "In-Person Interpreting", detail: "Appointments, meetings and events", path: "/services/in-person-interpreting", image: "in-person-interpreting", imageLabel: "In person", alt: "An in-person ASL interpreting interaction" },
      { name: "Video Remote Interpreting (VRI)", detail: "Virtual meetings and remote access", path: "/services/video-remote-interpreting", image: "video-remote-interpreting", imageLabel: "VRI", alt: "Participants communicating with an ASL interpreter by video" },
    ],
  },
  {
    title: "Recorded Translation",
    description: "Accessible content in ASL and English.",
    services: [
      { name: "English to ASL Translation", detail: "ASL videos from English content", path: "/services/english-asl-translation", image: "english-asl-translation", imageLabel: "English → ASL", alt: "An ASL presenter recording a translation in a studio" },
      { name: "ASL to English Translation", detail: "English transcripts, captions and translations", path: "/services/asl-english-translation", image: "asl-english-translation", imageLabel: "ASL → English", alt: "ASL video being translated into English content" },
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
const primary = "mls-cta-motion inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 py-3.5 text-sm font-semibold";
const textLink = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline";

function EditorialImage({ name, alt, className = "", priority = false }) {
  return (
    <div className={`relative isolate overflow-hidden rounded-xl ${className}`} style={{ backgroundColor: "var(--mls-muted-surface)" }}>
      <img
        src={`/${name}.png`}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        className="absolute inset-0 block h-full w-full object-cover object-[center_35%]"
        onError={(event) => { event.currentTarget.style.display = "none"; }}
      />
    </div>
  );
}

function ServiceSplitImage({ services }) {
  return (
    <div className="mls-service-split-image">
      {services.map(({ image, alt, imageLabel }, index) => (
        <div key={image} className={`mls-service-split-panel mls-service-split-panel--${index === 0 ? "left" : "right"}`}>
          <img
            src={`/${image}.png`}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={(event) => { event.currentTarget.style.display = "none"; }}
          />
          <span aria-hidden="true" className="mls-service-split-label">{imageLabel}</span>
        </div>
      ))}
      <span aria-hidden="true" className="mls-service-split-seam" />
    </div>
  );
}

function ServiceGroup({ group }) {
  return (
    <article className="min-w-0">
      <ServiceSplitImage services={group.services} />
      <div className="mt-6">
        <h3 className="text-2xl font-bold tracking-tight md:text-[1.85rem]" style={ink}>{group.title}</h3>
        <p className="mt-2 text-sm leading-6 md:text-base" style={muted}>{group.description}</p>
      </div>
      <div className="mt-5 border-t" style={border}>
        {group.services.map((service) => (
          <Link
            key={service.path}
            to={service.path}
            className="group flex min-h-[76px] items-center justify-between gap-4 border-b py-4 md:py-5"
            style={border}
          >
            <span className="min-w-0">
              <span className="block text-base font-semibold leading-snug md:text-lg" style={ink}>{service.name}</span>
              <span className="mt-1 block text-sm leading-5" style={muted}>{service.detail}</span>
            </span>
            <ArrowRight size={19} className="shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none" style={brandInk} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </article>
  );
}

export default function Services({ palette }) {
  return (
    <div className="mls-public-site" style={{ backgroundColor: "var(--mls-page)" }}>
      {/* Editorial hero: one message, one focal photograph, and a clear next step. */}
      <section aria-labelledby="services-heading" className="px-5 pb-12 pt-9 sm:px-8 md:pb-16 md:pt-14 lg:pt-16">
        <div className={`${frame} grid items-center gap-8 lg:grid-cols-[.86fr_1.14fr] lg:gap-14 xl:gap-18`}>
          <div className="min-w-0 lg:py-8">
            <p className={label} style={brandInk}>ASL Interpreting &amp; Translation</p>
            <h1 id="services-heading" className="mt-5 max-w-xl text-[clamp(2.25rem,4.7vw,4rem)] font-bold leading-[1.035] tracking-[-.045em] [text-wrap:balance]" style={ink}>
              Communication made accessible.
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 md:text-lg md:leading-8" style={muted}>
              Professional ASL services designed around the people, places, and conversations that matter.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-8">
              <Link to="/contact" className={primary} style={{ backgroundColor: palette.burgundy, color: "#fff" }}>
                Request Services <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a href="#core-services" className={textLink} style={brandInk}>Explore services</a>
            </div>
          </div>
          <EditorialImage
            name="home-hero"
            alt="Participants communicating with ASL interpretation in a professional meeting"
            priority
            className="aspect-[1.25/1] sm:aspect-[1.55/1] lg:aspect-[1.35/1]"
          />
        </div>
      </section>

      {/* Two service families replace the dense collection of individual cards. */}
      <section id="core-services" aria-labelledby="core-services-heading" className="px-5 pb-14 sm:px-8 md:pb-20">
        <div className={frame}>
          <div className="mb-8 border-t pt-9 md:mb-10 md:pt-12" style={border}>
            <h2 id="core-services-heading" className="text-3xl font-bold tracking-tight md:text-[2.5rem]" style={ink}>Our Services</h2>
          </div>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
            {serviceGroups.map((group) => <ServiceGroup key={group.title} group={group} />)}
          </div>

          <details id="service-finder" className="group mt-8 rounded-xl border md:mt-10" style={{ ...border, backgroundColor: "var(--mls-muted-surface)" }}>
            <summary className="flex min-h-[64px] cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4 sm:flex-nowrap md:px-7 [&::-webkit-details-marker]:hidden">
              <span className="font-semibold" style={ink}>Not sure which service you need?</span>
              <span className="flex shrink-0 items-center gap-2 text-sm font-semibold" style={brandInk}>
                Find your service <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </span>
            </summary>
            <div className="px-3 pb-3 sm:px-5 sm:pb-5">
              <ServiceFinder />
            </div>
          </details>
        </div>
      </section>

      {/* Single restrained brand feature rather than multiple competing panels. */}
      <section aria-labelledby="specialized-heading" className="px-5 pb-14 sm:px-8 md:pb-20">
        <div
          className={`${frame} overflow-hidden rounded-2xl px-6 py-10 sm:px-10 sm:py-12 md:px-12 lg:px-14 lg:py-14`}
          style={{ background: "linear-gradient(125deg, #48150d 0%, #721100 100%)", color: "#fff8f0", "--mls-focus": "#ffce83" }}
        >
          <div className="grid gap-9 lg:grid-cols-[.95fr_1.05fr] lg:gap-14 lg:items-center">
            <div>
              <h2 id="specialized-heading" className="max-w-lg text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-[2.75rem] [text-wrap:balance]" style={{ color: "#fffaf5" }}>
                Specialized &amp; ongoing access.
              </h2>
              <p className="mt-4 max-w-md text-base leading-7" style={{ color: "#f3ddd2" }}>
                Thoughtful coordination for complex assignments and organizations with recurring access needs.
              </p>
              <Link to="/contact" className={primary + " mt-6"} style={{ backgroundColor: "#fff8ef", color: "#721100" }}>Discuss Your Needs <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="grid gap-7 lg:border-l lg:pl-12" style={{ borderColor: "rgba(255,255,255,.24)" }}>
              <div>
                <h3 className="text-lg font-bold" style={{ color: "#fffaf5" }}>Specialized Interpreting</h3>
                <p className="mt-2 text-sm leading-7 sm:text-base" style={{ color: "#f3ddd2" }}>Deaf interpreter and team coordination, DeafBlind access, conferences, and technical assignments.</p>
              </div>
              <div className="border-t pt-7" style={{ borderColor: "rgba(255,255,255,.24)" }}>
                <h3 className="text-lg font-bold" style={{ color: "#fffaf5" }}>Ongoing Partnerships</h3>
                <p className="mt-2 text-sm leading-7 sm:text-base" style={{ color: "#f3ddd2" }}>Recurring services, semester-long assignments, and long-term service agreements.</p>
                <Link to="/clients" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4" style={{ color: "#fff8ef" }}>Client Planning Guide <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
              <p className="text-xs leading-5" style={{ color: "#f3ddd2" }}>Services are coordinated based on assignment fit and interpreter availability.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Compact setting and service-area information, with existing URLs retained. */}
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

      <section aria-labelledby="request-heading" className="px-5 pb-14 sm:px-8 md:pb-20">
        <div className={`${frame} flex flex-col items-start justify-between gap-5 border-t pt-9 sm:flex-row sm:items-center md:pt-11`} style={border}>
          <div>
            <h2 id="request-heading" className="text-2xl font-bold tracking-tight md:text-3xl" style={ink}>Let's make access happen.</h2>
            <p className="mt-2 text-sm leading-6" style={muted}>Submit your request, receive a customized quote, and confirm your services.</p>
          </div>
          <Link to="/contact" className={primary + " shrink-0"} style={{ backgroundColor: palette.burgundy, color: "#fff" }}>Request a Quote <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
