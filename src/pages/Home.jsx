import { useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  FileText,
  FileVideo,
  Globe,
  Send,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatBlogDate, getBlogPostImage, getFeaturedBlogPost } from "../content/blogPostsLive";
import MlsSitePhoto from "../components/MlsSitePhoto";

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0 },
};

const serviceCards = [
  { icon: Users, title: "In-Person Interpreting", path: "/services/in-person-interpreting", image: "in-person-interpreting", copy: "On-site access for appointments, meetings, events, and live settings." },
  { icon: Video, title: "Video Remote Interpreting", path: "/services/video-remote-interpreting", image: "video-remote-interpreting", copy: "Real-time ASL access for virtual meetings, telehealth, and remote support." },
  { icon: FileVideo, title: "English → ASL Translation", path: "/services/english-asl-translation", image: "english-asl-translation", copy: "Recorded ASL video translation for public-facing or internal information." },
  { icon: Globe, title: "ASL → English Translation", path: "/services/asl-english-translation", image: "asl-english-translation", copy: "Transcripts, captions, summaries, and English-ready documentation." },
];

export default function Home({ palette }) {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start 25%", "end start"],
  });
  const heroScale = useTransform(heroProgress, [0, 1], [1.045, 1.14]);
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "6%"]);
  const heroBlur = useTransform(heroProgress, [0, 1], ["blur(0px)", "blur(5px)"]);
  const sectorsRef = useRef(null);
  const { scrollYProgress: sectorProgress } = useScroll({
    target: sectorsRef,
    offset: ["start end", "end start"],
  });
  const bridgeY = useTransform(sectorProgress, [0, 1], [-22, 22]);
  const bridgeScale = useTransform(sectorProgress, [0, 1], [1.025, 1.07]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [activeService, setActiveService] = useState(0);
  const featuredArticle = getFeaturedBlogPost();
  const featuredImage = getBlogPostImage(featuredArticle);

  const sectors = [
    { id: "medical", icon: Stethoscope, label: "Medical", description: "Appointments, consultations, and healthcare interactions where clarity matters." },
    { id: "educational", icon: Building2, label: "Educational", description: "School meetings, classroom settings, trainings, and access planning." },
    { id: "business", icon: BriefcaseBusiness, label: "Business", description: "Workplace meetings, interviews, trainings, and organizational communication." },
    { id: "community", icon: Users, label: "Community", description: "Public services, events, social services, and everyday community access." },
  ];

  const testimonials = [
    {
      quote:
        "I had the pleasure of working with this interpreter during my web development courses. His clarity and professionalism were unmatched. Unlike many interpreters I’ve encountered, he ensured I fully understood everything and clarified when needed. I even told my agency I want him every time! If you need an interpreter who is clear, reliable, and respectful, he is the one.",
      role: "Deaf Consumer – Web Development Education",
    },
    {
      quote:
        "Micah is very involved in the interpreting field and Deaf community. He consistently makes every effort to adapt to the needs of his Deaf consumers, appropriately anticipates my needs, and follows through.",
      role: "Deaf Consumer",
    },
    {
      quote:
        "Micah is a highly intelligent, motivated, and skilled interpreter. He is respectful, professional, and actively seeks ways to continue learning and growing. You will have no regrets in hiring Micah Stubbs.",
      role: "Interpreter Mentor",
    },
    {
      quote:
        "Micah is professional and competent. He works well as part of an interpreting team, communicates well about consumer needs, and demonstrates humility by continuing to learn without going beyond the scope of his skills and experience.",
      role: "Interpreter Colleague",
    },
  ];

  const goToPreviousTestimonial = () => {
    setActiveTestimonial((current) => (current === 0 ? testimonials.length - 1 : current - 1));
  };

  const goToNextTestimonial = () => {
    setActiveTestimonial((current) => (current + 1) % testimonials.length);
  };

  const goldButton = { backgroundColor: palette.burgundy, color: "#ffffff" };

  return (
    <div className="mls-public-site mls-home-quiet overflow-hidden bg-white">
      <section
        ref={heroRef}
        aria-labelledby="mls-home-heading"
        className="relative isolate overflow-hidden bg-[#211410] px-5 pb-12 pt-[15.5rem] sm:pt-[19rem] md:px-8 md:pb-16 lg:flex lg:min-h-[650px] lg:items-center lg:py-20"
        style={{ "--mls-focus": "#ffb23f" }}
      >
        {/* Keep the photograph clipped beneath the stationary contrast scrim.
            Scroll position controls the zoom, movement and soft focus in both
            directions; no looping animation or movement for reduced-motion users. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[19rem] overflow-hidden sm:h-[24rem] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[82%]">
          <motion.div
            className="mls-hero-photo-motion h-full w-full origin-center lg:origin-right"
            style={{
              scale: reduceMotion ? 1.045 : heroScale,
              y: reduceMotion ? "0%" : heroY,
              filter: reduceMotion ? "none" : heroBlur,
            }}
          >
            <MlsSitePhoto
              name="home-hero"
              alt="Diverse participants communicating with ASL interpretation in a professional meeting"
              priority
              className="!h-full !rounded-none object-cover object-[center_38%] lg:object-[center_42%]"
            />
          </motion.div>
        </div>

        {/* Keep faces visible on the right/above the copy, with a high-contrast
            scrim that remains independent of the site's light or dark theme. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[19.5rem] sm:h-[24.5rem] lg:hidden"
          style={{ background: "linear-gradient(180deg, rgba(33,20,16,0.04) 0%, rgba(33,20,16,0.1) 35%, rgba(33,20,16,0.55) 59%, rgba(33,20,16,0.91) 78%, #211410 100%)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{ background: "linear-gradient(90deg, #211410 0%, #211410 15%, rgba(33,20,16,0.98) 29%, rgba(33,20,16,0.94) 42%, rgba(33,20,16,0.84) 56%, rgba(33,20,16,0.34) 74%, rgba(33,20,16,0.12) 100%)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{ background: "linear-gradient(0deg, rgba(33,20,16,0.55), transparent 30%)" }}
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <div className="min-w-0 max-w-3xl lg:max-w-[56%]">
            <p className="mb-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#ffce83]">
              <span aria-hidden="true" className="h-px w-8 shrink-0 bg-[#ffce83]" />
              People first. Access always.
            </p>
            <h1 id="mls-home-heading" className="text-4xl font-black leading-[1.03] tracking-tight text-[#fffaf5] [overflow-wrap:anywhere] sm:text-5xl xl:text-6xl">
              Professional ASL interpreting. Meaningful communication access.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#f3eae4] sm:text-lg md:leading-8">
              In-person ASL-English interpreting in Florida, nationwide video remote interpreting, and ASL video translation — with thoughtful preparation and people at the center.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/contact" className="mls-cta-motion inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#ba765b] px-6 py-3 text-sm font-bold shadow-md transition hover:-translate-y-0.5 hover:shadow-lg" style={goldButton}>
                Request an Interpreter
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/services" className="mls-cta-motion inline-flex min-h-12 items-center justify-center rounded-full border border-[#e4c8b8] bg-[#211410]/70 px-6 py-3 text-sm font-bold text-[#fffaf5] transition hover:-translate-y-0.5 hover:bg-[#35241d]">
                Explore Services
              </Link>
            </div>
          </div>
        </div>
      </section>


      <section
        ref={sectorsRef}
        className="relative isolate overflow-hidden border-y border-[#721100]/10 px-5 py-14 md:px-8 md:py-20 lg:py-24"
        aria-labelledby="mls-sectors-heading"
        style={{ backgroundColor: "var(--mls-muted-surface)" }}
      >
        {/* The brand artwork is oversized without distortion. Only its background
            layer follows scroll progress; all controls and text stay stationary. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[24rem] overflow-hidden sm:h-[30rem] lg:inset-0 lg:h-full">
          <motion.img
            src="/bridge.png"
            alt=""
            loading="lazy"
            decoding="async"
            className="mls-sector-bridge-motion absolute inset-x-0 top-0 h-full w-full origin-right object-contain object-right-top opacity-[0.32] lg:bottom-[-7%] lg:top-auto lg:h-[118%] lg:object-right-bottom lg:opacity-[0.70] [.theme-dark_&]:opacity-[0.64] [.theme-dark_&]:brightness-150"
            style={{
              y: reduceMotion ? 0 : bridgeY,
              scale: reduceMotion ? 1.04 : bridgeScale,
            }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{ background: "linear-gradient(90deg, var(--mls-muted-surface) 0%, color-mix(in srgb, var(--mls-muted-surface) 85%, transparent) 19%, color-mix(in srgb, var(--mls-muted-surface) 45%, transparent) 40%, transparent 65%)" }}
        />
        <div className="relative z-10 mx-auto max-w-6xl">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp} transition={{ duration: 0.45 }} className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em]" style={{ color: palette.brandText }}>Who we support</p>
              <h2 id="mls-sectors-heading" className="mt-2 text-2xl font-black md:text-3xl" style={{ color: palette.charcoal }}>Communication matters in every setting.</h2>
            </div>
            <Link to="/services" className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-sm font-bold shadow-sm" style={{ borderColor: palette.border, color: palette.brandText }}>Explore services <ArrowRight size={16} aria-hidden="true" /></Link>
          </motion.div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sectors.map(({ id, icon: Icon, label, description }, index) => (
              <motion.div key={id} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} variants={fadeUp} transition={{ duration: 0.4, delay: index * 0.08 }} className="mls-sector-glass group overflow-hidden rounded-[1.3rem] border border-[#721100]/10 shadow-sm transition-shadow duration-300 hover:shadow-lg focus-within:shadow-lg">
                <Link to={"/settings/" + id} aria-label={"Explore " + label.toLowerCase() + " interpreting support"} className="flex h-full flex-col p-5 focus-visible:rounded-[1.3rem] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-[#dd7d00]">
                  <Icon size={24} style={{ color: palette.goldText }} aria-hidden="true" />
                  <h3 className="mt-3 text-base font-black" style={{ color: palette.charcoal }}>{label}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6" style={{ color: "var(--mls-body)" }}>{description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-black transition-all group-hover:gap-3" style={{ color: palette.brandText }}>
                    Explore {label.toLowerCase()} <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mls-quiet-section" aria-labelledby="mls-services-heading">
        <div className="mx-auto max-w-6xl">
          <div className="mb-9 max-w-3xl">
            <p className="mls-quiet-kicker">Our services</p>
            <h2 id="mls-services-heading" className="mls-quiet-heading mt-3">Access that meets people where they are.</h2>
          </div>
          <div className="grid items-stretch gap-8 lg:grid-cols-[.95fr_1.05fr] lg:gap-14">
            {/* The service directory remains a list of ordinary links. Its companion photograph
                changes on hover or keyboard focus, with no information hidden in the photograph. */}
            <div className="mls-quiet-service-visual relative hidden overflow-hidden lg:block" aria-hidden="true">
              {serviceCards.map(({ image }, index) => (
                <MlsSitePhoto key={image} name={image} alt="" className={`mls-service-plate absolute inset-0 !h-full !rounded-none object-cover ${index === activeService ? "mls-service-plate-active" : ""}`} />
              ))}
            </div>
            <div className="min-w-0">
              <ul className="mls-quiet-service-list">
                {serviceCards.map(({ title, path, copy, image }, index) => (
                  <li key={title}>
                    <Link to={path} className="mls-quiet-service-row group"
                      data-selected={index === activeService ? "true" : "false"}
                      onMouseEnter={() => setActiveService(index)}
                      onFocus={() => setActiveService(index)}>
                      <div className="mls-quiet-service-thumb overflow-hidden lg:hidden">
                        <MlsSitePhoto name={image} alt="" className="!h-full !rounded-none object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold leading-tight tracking-tight sm:text-xl">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--mls-muted-text)" }}>{copy}</p>
                      </div>
                      <span className="mls-quiet-arrow shrink-0"><ArrowRight size={20} aria-hidden="true" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <p className="text-sm" style={{ color: "var(--mls-muted-text)" }}>Not sure which service fits your needs?</p>
                <Link to="/services#service-finder" className="mls-quiet-text-link">Find the right service <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mls-home-section mls-process-section" aria-labelledby="mls-process-heading">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl md:mx-auto md:text-center">
            <p className="mls-section-label">How it works</p>
            <h2 id="mls-process-heading" className="mls-editorial-heading mt-3">A clear process from request to confirmation.</h2>
            <p className="mt-4 text-base leading-7" style={{ color: palette.body }}>MLS reviews service type, setting, logistics, preparation needs, and fit before confirming next steps.</p>
          </div>
          <ol className="mls-process-track relative mt-10 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
            {[
              { icon: Send, title: "Request", copy: "Submit the details you have through the contact form." },
              { icon: ClipboardList, title: "Review", copy: "MLS reviews setting, service fit, logistics, and preparation needs." },
              { icon: CalendarCheck2, title: "Confirm", copy: "You receive follow-up with availability, quote details, and next steps." },
            ].map(({ icon: Icon, title, copy }) => (
              <li key={title} className="relative flex items-start gap-5 md:flex-col md:items-center md:gap-4 md:text-center">
                <span className="mls-process-icon"><Icon size={25} aria-hidden="true" /></span>
                <div className="min-w-0 pt-1 md:pt-0">
                  <h3 className="text-xl font-black" style={{ color: palette.charcoal }}>{title}</h3>
                  <p className="mt-2 text-sm leading-7 sm:text-base" style={{ color: palette.body }}>{copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mls-quiet-section" aria-labelledby="mls-reference-heading">
        <div className="mx-auto max-w-6xl">
          <div className="mls-quiet-reference relative grid items-stretch gap-0 lg:grid-cols-[.75fr_1.25fr]">
            <div className="mls-quiet-reference-intro">
              <p className="mls-quiet-kicker">Trust & experience</p>
              <h2 id="mls-reference-heading" className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">The people behind the conversations.</h2>
              <p className="mt-4 text-base leading-7">Professional service with a community-rooted perspective, thoughtful preparation, and ethical practice.</p>
              <Link to="/about" className="mls-quiet-reference-link mt-6">Get to know MLS <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="mls-quiet-reference-quote flex min-w-0 flex-col">
              <div aria-hidden="true" className="mls-quiet-quote-mark">“</div>
              <div className="mls-quiet-quote-content flex-1" aria-live="polite" aria-atomic="true">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.figure key={activeTestimonial} initial={reduceMotion ? false : { opacity: 0.75 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.12 }}>
                    <blockquote className="mls-quiet-quote">{testimonials[activeTestimonial].quote}</blockquote>
                    <figcaption className="mt-5 text-sm font-semibold" style={{ color: "var(--mls-brand-ink)" }}>— {testimonials[activeTestimonial].role}</figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center">
                  {testimonials.map(({ role }, index) => (
                    <button key={role} className="mls-quiet-dot" type="button" aria-label={`Show testimonial ${index + 1}`} aria-pressed={index === activeTestimonial} onClick={() => setActiveTestimonial(index)}>
                      <span aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={goToPreviousTestimonial} aria-label="Previous testimonial" className="mls-quiet-carousel"><ChevronLeft size={20} aria-hidden="true" /></button>
                  <button type="button" onClick={goToNextTestimonial} aria-label="Next testimonial" className="mls-quiet-carousel"><ChevronRight size={20} aria-hidden="true" /></button>
                </div>
              </div>
            </div>
          </div>
          <div className="mls-quiet-standards mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            {["RID credential badge", "FRID affiliation", "Client-focused process", "Ethical practice"].map(item => (
              <span key={item} className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: "var(--mls-muted-text)" }}>
                <CheckCircle2 size={17} className="shrink-0" aria-hidden="true" style={{ color: "var(--mls-accent-ink)" }} />{item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {featuredArticle && (
        <section className="mls-quiet-feature" aria-labelledby="mls-article-heading">
          <div className="mx-auto max-w-6xl">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <h2 id="mls-article-heading" className="mls-quiet-heading">From the MLS blog.</h2>
              <Link to="/blog" className="mls-quiet-text-link">Explore all articles <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <article className="grid items-center gap-6 md:grid-cols-[.9fr_1.1fr] lg:gap-14">
              <Link to={`/blog/${featuredArticle.slug}`} aria-label={`Read ${featuredArticle.title}`} className="mls-quiet-feature-media group relative block aspect-[16/10] overflow-hidden">
                {featuredImage ? (
                  <>
                    <img src={featuredImage.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-xl" />
                    <img src={featuredImage.src} alt={featuredImage.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" />
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center"><FileText size={42} aria-hidden="true" /></div>
                )}
              </Link>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold" style={{ color: "var(--mls-muted-text)" }}>
                  <span className="mls-quiet-kicker !text-[11px]">{featuredArticle.category}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays size={15} aria-hidden="true" />{formatBlogDate(featuredArticle.publishDate)}</span>
                  <span className="inline-flex items-center gap-1"><Clock size={15} aria-hidden="true" />{featuredArticle.readTime}</span>
                </div>
                <h3 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl" style={{ color: "var(--mls-charcoal)" }}>{featuredArticle.title}</h3>
                <p className="mt-4 text-base leading-7" style={{ color: "var(--mls-body)" }}>{featuredArticle.excerpt}</p>
                <Link to={`/blog/${featuredArticle.slug}`} className="mls-quiet-text-link mt-4">Read article <ArrowRight size={17} aria-hidden="true" /></Link>
              </div>
            </article>
          </div>
        </section>
      )}

      <section className="mls-quiet-cta" aria-labelledby="mls-request-heading">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 id="mls-request-heading" className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Let's make communication accessible.</h2>
            <p className="mt-3 text-base leading-7">Clear, professional interpreting that puts the people at the center.</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <Link to="/contact" className="mls-cta-motion mls-quiet-cta-primary">Request an Interpreter <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link to="/services" className="mls-quiet-cta-secondary">Explore services</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
