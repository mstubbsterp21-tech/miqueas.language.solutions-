import { Link } from "react-router-dom";
import MlsSitePhoto from "../components/MlsSitePhoto";
import ServiceFinder from "../components/ServiceFinder";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarCheck2,
  CheckCircle2,
  ClipboardList,
  FileVideo,
  Globe,
  GraduationCap,
  Layers3,
  MapPin,
  MessageSquareText,
  Mic,
  Ship,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";

const services = [
  {
    id: "in-person-interpreting",
    icon: Users,
    title: "In-Person Interpreting",
    description: "Face-to-face communication access for appointments, meetings, conferences, and events.",
    pricing: "Hourly quote",
    alt: "People communicating through an ASL interpreter at a table",
  },
  {
    id: "video-remote-interpreting",
    icon: Video,
    title: "Video Remote Interpreting (VRI)",
    description: "Real-time virtual ASL interpreting for telehealth, online meetings, and remote interactions.",
    pricing: "Hourly quote",
    alt: "Video remote interpreting in a virtual communication setting",
  },
  {
    id: "english-asl-translation",
    icon: FileVideo,
    title: "English to ASL Translation",
    description: "Make written or spoken English accessible through recorded ASL videos for your audience.",
    pricing: "Project-based quote",
    alt: "A signer presenting content for an ASL video translation",
  },
  {
    id: "asl-english-translation",
    icon: Globe,
    title: "ASL to English Translation",
    description: "Turn recorded ASL content into English transcripts, captions, summaries, or written translations.",
    pricing: "Project-based quote",
    alt: "ASL video material being reviewed for English translation",
  },
];

const specialties = [
  { icon: Users, title: "Deaf Interpreter Coordination", description: "Coordinate Deaf and hearing interpreters when language, cultural, or communication needs call for a specialized team." },
  { icon: Layers3, title: "Team Interpreting", description: "Plan interpreter teams for longer, complex, or demanding assignments." },
  { icon: MessageSquareText, title: "DeafBlind Communication Access", description: "Review individual communication preferences and coordinate tactile or other specialized support when available." },
  { icon: Mic, title: "Platform & Conference Interpreting", description: "Plan access for presentations, conferences, panels, and larger events." },
  { icon: ClipboardList, title: "Specialized & Technical Assignments", description: "Review subject matter, preparation materials, and relevant interpreter experience." },
];

const settings = [
  { icon: Stethoscope, title: "Healthcare", description: "Appointments, consultations, and healthcare communication.", path: "/settings/medical" },
  { icon: GraduationCap, title: "Education", description: "Classrooms, school meetings, college courses, and trainings.", path: "/settings/educational" },
  { icon: BriefcaseBusiness, title: "Corporate & Workplace", description: "Interviews, meetings, onboarding, and employee training.", path: "/settings/business" },
  { icon: Users, title: "Community", description: "Public programs, appointments, and everyday interactions.", path: "/settings/community" },
  { icon: Mic, title: "Conferences & Events", description: "Presentations, professional gatherings, and live events.", path: "/contact" },
  { icon: Ship, title: "Travel & Hospitality", description: "Communication access for hospitality and travel-related experiences.", path: "/contact" },
];

const steps = [
  { icon: ClipboardList, title: "Submit a Request", description: "Tell us about your setting, schedule, and communication needs." },
  { icon: MessageSquareText, title: "Receive a Customized Quote", description: "We review the details, interpreter availability, staffing, and logistics." },
  { icon: CalendarCheck2, title: "Confirm Services", description: "Approve the quote and complete the applicable service agreement." },
];

const coverage = [
  { title: "Orlando", path: "/locations/orlando" },
  { title: "Ocala", path: "/locations/ocala" },
  { title: "Central Florida", path: "/locations/central-florida" },
  { title: "Nationwide VRI", path: "/services/video-remote-interpreting-nationwide" },
];

const primaryButton = "mls-cta-motion inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold";
const secondaryButton = "mls-cta-motion inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-bold";

function ServiceCard({ service }) {
  const Icon = service.icon;
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[1.55rem] border shadow-sm transition-shadow hover:shadow-lg" style={{ borderColor: "var(--mls-border)", backgroundColor: "var(--mls-card)" }}>
      <div className="relative aspect-[16/10] overflow-hidden" style={{ backgroundColor: "var(--mls-muted-surface)" }}>
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center" style={{ color: "var(--mls-accent-ink)" }}>
          <Icon size={46} strokeWidth={1.4} />
        </div>
        <img
          src={`/${service.id}.png`}
          alt={service.alt}
          className="relative block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transform-none"
          loading="eager"
          decoding="async"
          onError={(event) => { event.currentTarget.style.display = "none"; }}
        />
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold" style={{ color: "var(--mls-accent-ink)" }}>
          <Icon size={17} aria-hidden="true" />
          {service.pricing}
        </div>
        <h3 className="text-xl font-black leading-tight tracking-tight" style={{ color: "var(--mls-charcoal)" }}>{service.title}</h3>
        <p className="mb-5 mt-3 text-sm leading-6 sm:text-base sm:leading-7" style={{ color: "var(--mls-muted-text)" }}>{service.description}</p>
        <Link to={`/services/${service.id}`} aria-label={`Explore ${service.title}`} className="mt-auto inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-bold transition-all group-hover:gap-3" style={{ color: "var(--mls-brand-ink)", borderColor: "var(--mls-border)" }}>
          Explore service <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default function Services({ palette }) {
  const primaryStyle = { backgroundColor: palette.burgundy, color: "#fff" };
  const surface = { backgroundColor: "var(--mls-muted-surface)", borderColor: "var(--mls-border)" };
  const card = { backgroundColor: "var(--mls-card)", borderColor: "var(--mls-border)" };
  const heading = { color: "var(--mls-charcoal)" };
  const muted = { color: "var(--mls-muted-text)" };

  return (
    <div className="mls-public-site" style={{ backgroundColor: "var(--mls-page)" }}>
      <section aria-labelledby="services-heading" className="px-5 pt-5 sm:pt-8 md:px-8">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem]" style={{ background: "linear-gradient(125deg, #721100 0%, #561206 75%, #37130e 100%)", color: "#fff" }}>
          <div className="grid items-stretch lg:grid-cols-[1.05fr_.95fr]">
            <div className="flex flex-col justify-center px-7 py-10 sm:px-12 sm:py-14 lg:py-16">
              <h1 id="services-heading" className="max-w-2xl text-4xl font-black leading-[1.06] tracking-tight sm:text-5xl xl:text-[3.65rem]" style={{ color: "#fffaf5" }}>
                Communication access that meets you where you are.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 sm:text-lg sm:leading-8" style={{ color: "#f8e7dd" }}>
                Professional ASL interpreting and translation solutions tailored to your organization, your environment, and the people you serve.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link to="/contact" className={primaryButton} style={{ backgroundColor: "#fff8ef", color: "#721100" }}>
                  Request Services <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <a href="#core-services" className={secondaryButton} style={{ color: "#fff", borderColor: "#e9c6b5" }}>
                  Explore Our Services
                </a>
              </div>
            </div>
            <div className="relative min-h-[230px] sm:min-h-[320px] lg:min-h-full" style={{ backgroundColor: "#3b1b15" }}>
              <MlsSitePhoto name="home-hero" alt="Diverse participants communicating in a professional meeting with ASL interpretation" priority className="!absolute inset-0 !h-full !w-full !rounded-none object-cover object-center" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block" style={{ background: "linear-gradient(90deg, rgba(114,17,0,.18), transparent 30%)" }} />
            </div>
          </div>
        </div>
      </section>

      <section id="core-services" aria-labelledby="core-services-heading" className="px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="core-services-heading" className="text-3xl font-black tracking-tight md:text-4xl" style={heading}>Our Core Services</h2>
              <p className="mt-2 max-w-2xl text-base leading-7" style={muted}>Live interpreting or recorded translation, thoughtfully coordinated for your needs.</p>
            </div>
            <a href="#service-finder" className="inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline" style={{ color: "var(--mls-brand-ink)" }}>
              Not sure which service? <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service) => <ServiceCard key={service.id} service={service} />)}
          </div>
        </div>
      </section>

      <section aria-labelledby="specialty-heading" className="px-5 py-10 md:px-8 md:py-14" style={{ backgroundColor: "var(--mls-muted-surface)" }}>
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[.78fr_1.22fr] lg:items-start">
            <div className="lg:pr-8">
              <h2 id="specialty-heading" className="text-3xl font-black leading-tight tracking-tight md:text-4xl" style={heading}>Specialized Communication Access</h2>
              <p className="mt-4 max-w-md leading-7" style={muted}>
                Some situations require more than a standard interpreting arrangement. MLS helps assess individual communication needs, preparation, and staffing before confirming a service plan.
              </p>
              <p className="mt-3 text-sm leading-6" style={muted}>Specialized services are subject to assignment fit and interpreter availability.</p>
              <Link to="/contact" className={primaryButton + " mt-6"} style={primaryStyle}>Discuss Your Needs <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {specialties.map(({ icon: Icon, title, description }, index) => (
                <div key={title} className={`flex gap-3 rounded-2xl border p-4 sm:p-5 ${index === 4 ? "sm:col-span-2" : ""}`} style={card}>
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: "rgba(221,125,0,.12)", color: "var(--mls-accent-ink)" }}><Icon size={21} aria-hidden="true" /></div>
                  <div className="min-w-0">
                    <h3 className="font-black leading-snug" style={heading}>{title}</h3>
                    <p className="mt-2 text-sm leading-6" style={muted}>{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="industries-heading" className="px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 id="industries-heading" className="text-center text-3xl font-black tracking-tight md:text-4xl" style={heading}>Industries We Serve</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {settings.map(({ icon: Icon, title, description, path }) => (
              <Link key={title} to={path} className="group flex min-w-0 items-start gap-4 rounded-2xl border p-5 transition-shadow hover:shadow-md" style={card}>
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: "rgba(221,125,0,.12)", color: "var(--mls-accent-ink)" }}><Icon size={23} aria-hidden="true" /></div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-black" style={heading}>{title}</h3>
                  <p className="mt-1.5 text-sm leading-6" style={muted}>{description}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--mls-brand-ink)" }}>{path === "/contact" ? "Discuss a request" : "Explore setting"} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="partnership-heading" className="px-5 pb-12 md:px-8 md:pb-16">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] lg:grid-cols-[.9fr_1.1fr]" style={{ backgroundColor: "#202020", color: "#fff8f0" }}>
          <div className="relative min-h-[230px] sm:min-h-[300px] lg:min-h-full" style={{ backgroundColor: "#332b27" }}>
            <MlsSitePhoto name="in-person-interpreting" alt="A professional meeting in which participants use ASL interpreting" className="!absolute inset-0 !h-full !w-full !rounded-none object-cover" />
          </div>
          <div className="p-7 sm:p-10 lg:p-12">
            <h2 id="partnership-heading" className="text-3xl font-black leading-tight tracking-tight md:text-4xl" style={{ color: "#fff8f0" }}>Your Partner for Ongoing Access</h2>
            <p className="mt-3 leading-7" style={{ color: "#eaded5" }}>Need more than a single appointment? MLS works with organizations to plan recurring interpreting services and build sustainable communication access.</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {["Recurring assignments", "Semester-long educational access", "Long-term service agreements", "Consistent interpreter coordination"].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm font-semibold leading-6"><CheckCircle2 size={18} className="mt-0.5 shrink-0" style={{ color: "#ffce83" }} aria-hidden="true" />{item}</li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/contact" className={primaryButton} style={{ backgroundColor: "#a65300", color: "#fff" }}>Discuss a Partnership <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/clients" className={secondaryButton} style={{ borderColor: "#bda89c", color: "#fff8f0" }}>Client Planning Guide</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="workflow-heading" className="px-5 py-10 md:px-8 md:py-14" style={{ backgroundColor: "var(--mls-muted-surface)" }}>
        <div className="mx-auto max-w-6xl">
          <h2 id="workflow-heading" className="text-center text-3xl font-black tracking-tight md:text-4xl" style={heading}>How to Get Started</h2>
          <ol className="mt-7 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <li key={title} className="rounded-2xl border p-6" style={card}>
                <div className="flex items-center justify-between gap-2">
                  <div className="grid h-11 w-11 place-items-center rounded-xl" style={{ backgroundColor: "rgba(221,125,0,.12)", color: "var(--mls-accent-ink)" }}><Icon size={23} aria-hidden="true" /></div>
                  <span className="text-sm font-black" style={{ color: "var(--mls-accent-ink)" }}>Step {index + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-black leading-tight" style={heading}>{title}</h3>
                <p className="mt-2 text-sm leading-6" style={muted}>{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="coverage-heading" className="px-5 py-10 md:px-8 md:py-14">
        <div className="mx-auto max-w-6xl rounded-[1.75rem] border p-6 md:p-8" style={surface}>
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 shrink-0" size={25} style={{ color: "var(--mls-accent-ink)" }} aria-hidden="true" />
            <div>
              <h2 id="coverage-heading" className="text-2xl font-black tracking-tight md:text-3xl" style={heading}>Florida In Person. Nationwide Online.</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 sm:text-base" style={muted}>Explore our local Florida service areas or request video remote interpreting anywhere in the United States. Availability depends on assignment fit and interpreter coverage.</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {coverage.map(({ title, path }) => (
              <Link key={path} to={path} className="group flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-bold transition-shadow hover:shadow-sm" style={{ ...card, color: "var(--mls-brand-ink)" }}>{title}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></Link>
            ))}
          </div>
        </div>
      </section>

      <section id="service-finder" aria-labelledby="service-finder-title" className="px-5 pb-12 md:px-8 md:pb-16">
        <div className="mx-auto max-w-6xl">
          <ServiceFinder />
        </div>
      </section>

      <section aria-labelledby="request-heading" className="px-5 pb-12 md:px-8 md:pb-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-[1.75rem] px-7 py-8 sm:flex-row sm:items-center md:px-10" style={{ backgroundColor: "#721100", color: "#fff8f0" }}>
          <div>
            <h2 id="request-heading" className="text-2xl font-black tracking-tight md:text-3xl" style={{ color: "#fff8f0" }}>Let's plan your communication access.</h2>
            <p className="mt-2 text-sm leading-6" style={{ color: "#f8e7dd" }}>Share your request and MLS will follow up with the next steps.</p>
          </div>
          <Link to="/contact" className={primaryButton + " shrink-0"} style={{ backgroundColor: "#fff8ef", color: "#721100" }}>Request a Quote <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
