import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  MessagesSquare,
  Compass,
  HeartHandshake,
  Languages,
  ShieldCheck,
} from "lucide-react";
import profilePic from "../assets/lightX.PNG";

const bridgeImageUrl = "/bridge.png";

const storyBlocks = [
  {
    eyebrow: "2013",
    icon: MessagesSquare,
    title: "Early Immersion",
    body:
      "I didn’t learn ASL from a textbook first — I learned it through people. Real conversations with Deaf and Hard-of-Hearing individuals taught me that language is not just words or signs. It is connection, clarity, and making sure people actually understand each other.",
  },
  {
    eyebrow: "2019",
    icon: BriefcaseBusiness,
    title: "Professional Responsibility",
    body:
      "When I began interpreting professionally, the work became more than language fluency. People were depending on me in medical appointments, classrooms, meetings, and moments where communication could not afford to break down.",
  },
  {
    eyebrow: "September 2019",
    icon: Award,
    title: "EIPA Credential Earned",
    body:
      "I took the Educational Interpreter Performance Assessment (EIPA) for the first time in September 2019. Receiving that credential was a huge relief because it gave me something formal to back up the skills I had already been developing through real-world experience in the Deaf community.",
  },
  {
    eyebrow: "September 2025",
    icon: ClipboardCheck,
    label: "CASLI Knowledge Exam Passed",
    title: "CASLI Generalist Knowledge Exam Passed",
    body:
      "I passed both portions of the CASLI Generalist Knowledge Exam: Fundamentals of Interpreting and Ethics and Cultural Responsiveness. This was another major step forward in my professional journey and brought me one step closer to becoming a nationally certified interpreter.",
  },
  {
    eyebrow: "Today",
    icon: Building2,
    title: "Miqueas Language Solutions",
    body:
      "MLS exists to provide ASL/English interpreting and ASL video translation with professional standards, human care, and thoughtful preparation for each setting.",
  },
];

const settingCards = [
  { title: "Medical", copy: "Clear access during appointments, care conversations, and health-related interactions." },
  { title: "Educational", copy: "Support for learning environments where accuracy, pacing, and access matter." },
  { title: "Community", copy: "Everyday services, meetings, programs, and public-facing interactions." },
  { title: "Cruise / Travel", copy: "Flexible support for high-movement, travel-based, and guest-experience settings." },
];

const approachItems = [
  {
    icon: Compass,
    title: "Context first",
    copy: "MLS considers the participants, setting and access needs before confirming an assignment.",
  },
  {
    icon: Languages,
    title: "Meaning over mechanics",
    copy: "Good interpreting is not robotic. The goal is to preserve meaning, tone, intent, and the natural flow of the interaction.",
  },
  {
    icon: HeartHandshake,
    title: "People-centered access",
    copy: "The work is professional, but it is still human. Everyone should feel respected, informed, and able to participate.",
  },
  {
    icon: ShieldCheck,
    title: "Prepared and ethical",
    copy: "MLS takes assignment fit, confidentiality, professional boundaries and readiness seriously.",
  },
];

function FounderTimeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const viewportRef = useRef(null);
  const tabRefs = useRef([]);
  const prefersReducedMotion = useReducedMotion();
  const current = storyBlocks[activeIndex];

  const selectMilestone = (index, focus = false) => {
    if (index < 0 || index >= storyBlocks.length) return;
    setActiveIndex(index);
    const viewport = viewportRef.current;
    const tab = tabRefs.current[index];
    if (!viewport || !tab) return;
    if (focus) tab.focus({ preventScroll: true });
    if (viewport.scrollWidth > viewport.clientWidth) {
      const left = viewport.scrollLeft + tab.getBoundingClientRect().left
        - viewport.getBoundingClientRect().left - (viewport.clientWidth - tab.offsetWidth) / 2;
      const reduced = prefersReducedMotion || document.documentElement.dataset.a11yReduceMotion === "true";
      viewport.scrollTo({ left, behavior: reduced ? "instant" : "smooth" });
    }
  };

  const handleKeyDown = (event, index) => {
    let next;
    if (event.key === "ArrowRight") next = (index + 1) % storyBlocks.length;
    else if (event.key === "ArrowLeft") next = (index + storyBlocks.length - 1) % storyBlocks.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = storyBlocks.length - 1;
    else return;
    event.preventDefault();
    selectMilestone(next, true);
  };

  return (
    <section className="mls-founder-timeline" aria-labelledby="mls-founder-journey-heading">
      <div className="mx-auto max-w-6xl">
        <div className="mls-founder-intro">
          <div>
            <p className="mls-premium-kicker">Meet our founder</p>
            <h2 id="mls-founder-journey-heading" className="mls-premium-heading mt-3">From immersion to professional practice.</h2>
          </div>
          <p className="mls-premium-copy">Micah’s experience in the Deaf community and ongoing professional development shape the standards behind MLS.</p>
        </div>
        <p className="mls-founder-hint">Select a milestone to explore the journey.</p>
        <div className="mls-founder-viewport" ref={viewportRef}>
          <div className="mls-founder-track" role="tablist" aria-label="Founder’s professional journey" aria-orientation="horizontal">
            <motion.span className="mls-founder-rail" aria-hidden="true"
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: .4 }}
              transition={{ duration: prefersReducedMotion ? 0 : .85, ease: [0.22, 1, 0.36, 1] }}>
              <span className="mls-founder-progress" style={{ width: `${activeIndex / (storyBlocks.length - 1) * 100}%` }} />
            </motion.span>
            {storyBlocks.map(({ eyebrow, title, label, icon: Icon }, index) => (
              <button
                key={title}
                id={`founder-milestone-${index}`}
                type="button"
                role="tab"
                aria-selected={activeIndex === index}
                aria-controls="founder-milestone-detail"
                tabIndex={activeIndex === index ? 0 : -1}
                data-completed={index < activeIndex}
                className="mls-founder-milestone"
                ref={(node) => { tabRefs.current[index] = node; }}
                onClick={() => selectMilestone(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="mls-founder-date">{eyebrow}</span>
                <span className="mls-founder-node"><Icon size={25} strokeWidth={1.7} aria-hidden="true" /></span>
                <span className="mls-founder-label">{label || title}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mls-founder-detail" id="founder-milestone-detail" role="tabpanel"
          aria-labelledby={`founder-milestone-${activeIndex}`} tabIndex={0}>
          <div aria-live="polite" aria-atomic="true">
          <motion.div key={activeIndex} className="mls-founder-detail-content"
            initial={prefersReducedMotion ? false : { opacity: .75, y: 6 }}
            animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? 0 : .26, ease: "easeOut" }}>
            <div className="mls-founder-detail-heading">
              <p>{current.eyebrow}</p>
              <h3>{current.title}</h3>
            </div>
            <p className="mls-founder-detail-copy">{current.body}</p>
          </motion.div>
          </div>
          <div className="mls-founder-controls">
            <button type="button" onClick={() => selectMilestone(activeIndex - 1)} disabled={activeIndex === 0}
              aria-label="Previous milestone"><ArrowLeft size={17} aria-hidden="true" /> Previous</button>
            <button type="button" onClick={() => selectMilestone(activeIndex + 1)} disabled={activeIndex === storyBlocks.length - 1}
              aria-label="Next milestone">Next <ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function About({ palette }) {
  return (
    <div className="mls-public-site mls-editorial-page bg-white">
      <section aria-labelledby="about-heading">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,.78fr)] lg:gap-16">
          <div>
            <p className="mls-premium-kicker">About MLS</p>
            <h1 id="about-heading" className="mt-4" style={{ color: palette.charcoal }}>Bridging perspectives. Delivering understanding.</h1>
            <p className="mls-premium-copy mt-5 max-w-2xl">Miqueas Language Solutions coordinates professional ASL/English interpreting and ASL video translation with care, preparation and respect for the people at the center of each conversation.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link to="/contact#request-form" className="mls-premium-button">Request Services <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/services" className="mls-premium-secondary">Explore Services</Link>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-[25rem] lg:mx-0 lg:max-w-none">
            <div className="mls-editorial-photo bg-white" style={{ borderColor: palette.border }}>
              <img src={profilePic} alt="Micah Stubbs, founder of Miqueas Language Solutions" className="mx-auto h-[17rem] w-full object-contain sm:h-[21rem] lg:h-[23rem]" fetchPriority="high" decoding="async" />
            </div>
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm" style={{ borderColor: palette.border, color: palette.body }}>
              <strong style={{ color: palette.charcoal }}>Micah Stubbs</strong><span>Founder & ASL/English interpreter</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="border-y" style={{ backgroundColor: "var(--mls-muted-surface)", borderColor: palette.border }}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className="mls-premium-kicker">Our philosophy</p>
            <h2 className="mls-premium-heading mt-3">Interpreting is more than transferring words.</h2>
            <p className="mls-premium-copy mt-5">Communication access is about understanding meaning, participating fully and connecting with people in real time.</p>
            <img src={bridgeImageUrl} alt="Stylized burgundy bridge symbolizing communication access" className="mt-8 w-full object-contain" loading="lazy" decoding="async" />
          </div>
          <div className="divide-y" style={{ borderColor: palette.border }}>
            {approachItems.map(({ icon: Icon, title, copy }) => (
              <article key={title} className="flex gap-4 py-5 first:pt-0 last:pb-0" style={{ borderColor: palette.border }}>
                <Icon size={23} className="shrink-0 mt-1" style={{ color: palette.brandText }} aria-hidden="true"/>
                <div><h3 className="text-lg font-bold" style={{ color: palette.charcoal }}>{title}</h3><p className="mt-2 text-base leading-7" style={{ color: palette.body }}>{copy}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <FounderTimeline />
      <section className="border-t" style={{ borderColor: palette.border }}>
        <div className="mx-auto max-w-6xl">
          <h2 className="mls-premium-heading">Experience across settings.</h2>
          <div className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {settingCards.map(({ title, copy }) => (
              <article key={title} className="border-t pt-4" style={{ borderColor: palette.border }}>
                <h3 className="text-lg font-bold" style={{ color: palette.charcoal }}>{title}</h3>
                <p className="mt-2 text-sm leading-7" style={{ color: palette.body }}>{copy}</p>
              </article>
            ))}
          </div>
          <div className="mt-8"><Link to="/services" className="mls-premium-secondary">Find the right service <ArrowRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </section>
      <section className="mls-final-cta relative isolate overflow-hidden">
        <img src={bridgeImageUrl} alt="" aria-hidden="true" loading="lazy" className="mls-cta-bridge pointer-events-none absolute inset-y-0 right-0 h-full w-[65%] object-contain object-right-bottom" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div><h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Let’s talk about your access needs.</h2><p className="mt-4 text-lg">Our team reviews each request for fit, preparation and availability before confirming next steps.</p></div>
          <Link className="mls-cta-light inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold" to="/contact#request-form">Start a request <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
