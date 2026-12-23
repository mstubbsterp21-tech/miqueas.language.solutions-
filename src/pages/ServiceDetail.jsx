import { useParams, Link } from "react-router-dom";
import { serviceFinderRequestPath } from "../lib/serviceFinder";
import MlsSitePhoto from "../components/MlsSitePhoto";
import MlsEditorialImage from "../components/MlsEditorialImage";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Laptop2,
  MapPinned,
  MessagesSquare,
  ShieldCheck,
  Video,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 1, y: 8 },
  show: { opacity: 1, y: 0 },
};

const workflowIconMap = {
  request: ClipboardList,
  review: FileText,
  confirm: CheckCircle2,
  deliver: MessagesSquare,
  closeout: Clock3,
  platform: Laptop2,
  location: MapPinned,
  privacy: ShieldCheck,
  video: Video,
  file: FileText,
};

function WorkflowTimeline({ steps, palette }) {
  const reduceMotion = useReducedMotion();
  return (
    <section className="border-y" style={{ backgroundColor: "var(--mls-muted-surface)", borderColor: palette.border }}>
      <div className="mx-auto max-w-6xl">
        <h2 className="mls-premium-heading">How this service works.</h2>
        <ol className="mls-service-workflow relative mt-8 grid gap-6 lg:grid-cols-5">
          {steps.map((step, index) => {
            const Icon = workflowIconMap[step.icon] ?? ClipboardList;
            return (
              <li key={step.title} className="relative min-w-0">
                <span className="mls-workflow-icon"><Icon size={21} aria-hidden="true" /></span>
                <p className="mt-4 text-xs font-semibold" style={{ color: palette.brandText }}>Step {index + 1}</p>
                <h3 className="mt-1 text-lg font-bold" style={{ color: palette.charcoal }}>{step.title}</h3>
                <p className="mt-2 text-sm leading-6" style={{ color: palette.body }}>{step.text}</p>
              </li>
            );
          })}
          <motion.li role="presentation" aria-hidden="true" className="mls-service-workflow-line" initial={reduceMotion ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.6, ease: "easeOut" }} />
        </ol>
      </div>
    </section>
  );
}

function InfoList({ title, items, palette, dark = false }) {
  const isDarkTheme = palette.white !== "#ffffff";
  const panelBackground = dark ? "#202020" : palette.white;
  const panelBorder = dark ? (isDarkTheme ? "rgba(221,125,0,0.24)" : "rgba(255,255,255,0.14)") : palette.border;
  const titleColor = dark ? "#fff8f0" : palette.charcoal;
  const itemBackground = dark ? "rgba(255,255,255,0.07)" : isDarkTheme ? "rgba(255,248,240,0.06)" : "#f7f3ef";
  const itemBorder = dark ? "1px solid rgba(255,255,255,0.12)" : `1px solid ${palette.border}`;
  const itemTextColor = dark ? "rgba(255,248,240,0.9)" : palette.body;

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      variants={fadeUp}
      transition={{ duration: 0.26 }}
      className="mls-editorial-panel h-full border p-6 md:p-8"
      style={{ borderColor: panelBorder, backgroundColor: panelBackground }}
    >
      <h2 className="text-2xl font-bold" style={{ color: titleColor }}>{title}</h2>
      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div key={item} className="flex items-start gap-3 rounded-2xl p-4" style={{ backgroundColor: itemBackground, border: itemBorder }}>
            <CheckCircle2 size={18} style={{ color: palette.goldText, marginTop: 2, flexShrink: 0 }} />
            <span className="text-sm leading-6" style={{ color: itemTextColor }}>{item}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function ServiceDetail({ palette }) {
  const { serviceId } = useParams();

  const services = {
    "in-person-interpreting": {
      eyebrow: "On-site access",
      title: "In-Person ASL Interpreting",
      subtitle: "For appointments, meetings, events, and live environments where physical presence, visibility, and nuance matter.",
      description:
        "In-person interpreting is the strongest fit for assignments where real-time communication depends on visual access, room dynamics, pacing, and the ability to respond to subtle human interaction. This service is ideal for healthcare appointments, school meetings, legal consultations, workplace conversations, conferences, community events, and other settings where a qualified interpreter’s physical presence supports smoother, more accurate communication.",
      whyItWorks:
        "Clients are not just booking coverage. They are booking preparation, assignment-fit thinking, visibility planning, and a communication partner who can adapt to the pace and complexity of the setting. For longer, more complex, or especially sensitive encounters, staffing recommendations may include teaming or additional supports when appropriate.",
      settings: ["Medical", "Educational", "Legal", "Business", "Community", "Cruise", "Conference", "Live Events"],
      workflow: [
        { icon: "request", title: "Request submitted", text: "You share the date, time, location, setting, participants, and any known communication considerations." },
        { icon: "review", title: "Assignment review", text: "MLS reviews logistics, determines the right service fit, and identifies prep, travel, or teaming needs." },
        { icon: "confirm", title: "Confirmation", text: "Availability, rates, minimums, and assignment details are confirmed before the job is placed on calendar." },
        { icon: "location", title: "On-site delivery", text: "The interpreter arrives prepared, positioned for visibility, and ready to support direct communication access." },
        { icon: "closeout", title: "Closeout", text: "After the assignment, documentation is completed and invoicing follows the agreed terms." },
      ],
      bestFor: ["Medical appointments, exams, and clinical consultations", "IEP meetings, conferences, trainings, and educational support", "Community meetings, events, and service-provider conversations", "Legal or other high-context appointments where nuance matters"],
      prepItems: ["Agenda, appointment type, or meeting purpose", "Names and roles of participants if known", "Specialized vocabulary, handouts, or presentation materials", "Location details, parking/access instructions, and start/end expectations"],
      policyTitle: "Rates and policy highlights",
      policyText: "On-site rates vary by setting and assignment type. A two-hour minimum applies per interpreter. Evening, early-morning, weekend, holiday, rush, travel, and prep charges may apply. Full quotes are confirmed after reviewing assignment details.",
    },
    "video-remote-interpreting": {
      eyebrow: "Remote access",
      title: "Video Remote Interpreting",
      subtitle: "Real-time ASL access for virtual meetings, telehealth, quick-turn requests, and multi-location communication.",
      description:
        "Video Remote Interpreting provides live ASL access through a video platform when the participants are meeting remotely or when on-site coverage is not the best fit. It works especially well for virtual meetings, telehealth, distributed teams, and time-sensitive requests that still require a qualified interpreter and a clear visual connection.",
      whyItWorks:
        "Strong VRI depends on more than simply opening a meeting link. It works best when the platform supports clear audio, high-quality video, appropriate framing, and enough visual space for all key participants.",
      settings: ["Telehealth", "Remote Meetings", "Virtual Intake", "HR Conversations", "Short-Notice Support", "Multi-Site Teams"],
      workflow: [
        { icon: "request", title: "Request or inquiry", text: "You share the platform, date, duration, service context, and whether the session is general or specialized." },
        { icon: "platform", title: "Platform check", text: "MLS confirms that the platform, framing, and audio setup support effective visual communication access." },
        { icon: "confirm", title: "Scheduling", text: "The interpreter is booked, links are exchanged, and expectations are confirmed before the session begins." },
        { icon: "video", title: "Live VRI session", text: "The interpreter joins the call and provides real-time communication access throughout the appointment or meeting." },
        { icon: "closeout", title: "Closeout", text: "Session time is recorded and invoiced according to the agreed structure and applicable terms." },
      ],
      bestFor: ["Telehealth and virtual appointments", "Remote meetings and internal staff conversations", "Shorter assignments or distributed participants in different locations", "Situations where a secure virtual setup is more practical than travel"],
      prepItems: ["Meeting link or platform details", "Names and roles of participants if available", "Any presentation files, agenda, or relevant terminology", "A quick sound/video test for important or high-stakes sessions"],
      policyTitle: "Rates and policy highlights",
      policyText: "Remote assignments use remote hourly rates with applicable minimums and differentials. The client platform must support clear audio, reliable video, and an appropriate visual setup.",
    },
    "english-asl-translation": {
      eyebrow: "Recorded accessibility",
      title: "English → ASL Video Translation",
      subtitle: "Turn written or spoken English content into polished ASL video for stronger, more inclusive communication.",
      description:
        "This service is built for organizations that need information transformed into clear, natural ASL video rather than simply read aloud or mirrored word-for-word from English. It is a strong fit for patient education, onboarding, policy updates, public-facing information, training content, and internal announcements.",
      whyItWorks:
        "Good translation includes source review, terminology alignment, audience awareness, recording decisions, and delivery planning. MLS approaches these projects as communication products, not as a quick add-on.",
      settings: ["Patient Education", "Training Content", "Public Information", "Website Accessibility", "Internal Announcements", "Organizational Messaging"],
      workflow: [
        { icon: "request", title: "Source submitted", text: "You provide the script, document, recording, or source content that needs to become ASL video." },
        { icon: "review", title: "Scope review", text: "MLS reviews language level, terminology, audience needs, revision expectations, and delivery format." },
        { icon: "video", title: "Production", text: "The content is translated for ASL delivery, recorded, and prepared according to the agreed production scope." },
        { icon: "confirm", title: "Refinement", text: "If included in scope, review notes are incorporated so the final message aligns with project goals." },
        { icon: "deliver", title: "Final delivery", text: "You receive the finished ASL video in the agreed format, ready for posting, sharing, or internal use." },
      ],
      bestFor: ["Organizations creating patient or client education videos", "Accessible internal communications and onboarding materials", "Short training clips, notices, and public information messages", "Projects that need communication access beyond captions alone"],
      prepItems: ["Final or near-final source script/content", "Required terminology, names, acronyms, or brand language", "Desired delivery format and posting environment", "Revision expectations and target timeline"],
      policyTitle: "Rates and policy highlights",
      policyText: "English → ASL video translation is quoted per project after source review. Scope depends on source length, terminology, production expectations, revision rounds, delivery format, and turnaround timing.",
    },
    "asl-english-translation": {
      eyebrow: "Documentation and reuse",
      title: "ASL → English Translation",
      subtitle: "Convert ASL video into polished English transcripts, captions, summaries, or documentation-ready text.",
      description:
        "ASL → English translation is ideal when a client has information in ASL and needs it converted into usable English outputs. That may mean transcripts, captions, summaries, polished written translation, or English-facing documentation for internal or public use.",
      whyItWorks:
        "The value here is not just typing out a video. It is careful interpretation of meaning, context, structure, and intended use. MLS helps clients choose the right output format first, then prepares the English deliverable in a way that is useful.",
      settings: ["Transcripts", "Captions", "Documentation", "Archived Content", "Interview Review", "Educational Materials"],
      workflow: [
        { icon: "request", title: "Source received", text: "You submit the ASL source content along with your target format, timeline, and any context." },
        { icon: "review", title: "Output planning", text: "MLS confirms whether you need captions, transcript text, polished translation, summary, or a combination." },
        { icon: "file", title: "Translation drafting", text: "The ASL content is reviewed and converted into the requested English format with attention to meaning." },
        { icon: "privacy", title: "QA and formatting", text: "Files are checked for consistency, readability, and format expectations before final delivery." },
        { icon: "deliver", title: "Final delivery", text: "You receive the completed English output in the agreed file type or publication-ready format." },
      ],
      bestFor: ["ASL video submissions that need English review or documentation", "Recorded interviews, messages, or event content", "Captioning or transcript support for visual-language materials", "Organizations that need English-ready reuse of ASL source content"],
      prepItems: ["Source video file or access link", "Desired final format", "Required names, terms, or contextual notes", "Target timeline and revision expectations"],
      policyTitle: "Rates and policy highlights",
      policyText: "ASL → English projects are quoted after source review because scope depends on video length, content density, terminology, target format, revision needs, and turnaround.",
    },
  };

  const service = services[serviceId];
  const requestPath = service ? serviceFinderRequestPath({ id: serviceId }) : "/contact#request-form";
  const servicePhoto = ["in-person-interpreting", "video-remote-interpreting", "english-asl-translation", "asl-english-translation"].includes(serviceId) ? serviceId : null;
  const goldButton = { backgroundColor: palette.burgundy, color: "#ffffff" };

  if (!service) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8">
        <div className="text-center">
          <h1 style={{ color: palette.charcoal }} className="text-3xl font-black">Service not found</h1>
          <Link to="/services" className="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold shadow-md" style={goldButton}>
            <ArrowLeft size={16} /> Back to Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mls-public-site mls-editorial-page overflow-hidden bg-white">
      <section className="relative px-5 py-14 md:px-8 md:py-20">
        <div className="absolute inset-0 -z-10" style={{ background: "radial-gradient(circle at 12% 15%, rgba(221,125,0,0.18), transparent 28%), radial-gradient(circle at 92% 8%, rgba(114,17,0,0.14), transparent 32%), linear-gradient(180deg, var(--mls-page) 0%, var(--mls-muted-surface) 100%)" }} />
        <div className="mx-auto max-w-6xl">
          <Link to="/services" className="mls-premium-secondary mb-5">
            <ArrowLeft size={16} /> Back to Services
          </Link>
          <motion.div initial="hidden" animate="show" variants={fadeUp} transition={{ duration: 0.28 }} className="grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: palette.goldText }}>{service.eyebrow}</p>
              <h1 className="mt-4 text-4xl font-black leading-[1.03] tracking-tight md:text-6xl" style={{ color: palette.charcoal }}>{service.title}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#555] md:text-xl">{service.subtitle}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={requestPath} className="mls-premium-button">Request a Quote <ArrowRight size={17} /></Link>
                <Link to="/services" className="mls-cta-motion inline-flex items-center justify-center rounded-full border bg-white px-6 py-3 text-sm font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" style={{ borderColor: palette.border, color: palette.charcoal }}>Compare Services</Link>
              </div>
            </div>

            <figure className="min-w-0">
              <div className="mls-editorial-photo relative bg-[#f7f3ef]">
                <MlsSitePhoto name={servicePhoto} alt={`Illustrative ${service.title.toLowerCase()} service scene`} priority className="!rounded-none aspect-[4/3] object-cover" />
              </div>
              <figcaption className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium" style={{ color: palette.body }}>
                {service.settings.slice(0, 3).map((item) => <span key={item} className="border-l pl-3" style={{ borderColor: palette.border }}>{item}</span>)}
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </section>

      <section className="px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} variants={fadeUp} transition={{ duration: 0.26 }} className="mls-editorial-panel border-t pt-6" style={{ borderColor: palette.border }}>
              <h2 className="mls-premium-heading">Service overview</h2>
              <p className="mt-4 text-base leading-8" style={{ color: palette.body }}>{service.description}</p>
              <p className="mt-5 text-base leading-8" style={{ color: palette.body }}>{service.whyItWorks}</p>
            </motion.div>
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} variants={fadeUp} transition={{ duration: 0.26, delay: 0.04 }} className="mls-editorial-panel border bg-[#202020] p-6 md:p-8" style={{ borderColor: palette.border }}>
              
              <h2 className="mt-3 text-3xl font-black leading-tight text-white">{service.policyTitle}</h2>
              <p className="mt-5 text-sm leading-7 text-white/72">{service.policyText}</p>
              <p className="mt-4 text-sm leading-7 text-white/72">Full quotes are confirmed after reviewing assignment details, logistics, and any service-specific needs.</p>
            </motion.div>
          </div>
        </div>
      </section>

      <WorkflowTimeline steps={service.workflow} palette={palette} />

      {serviceId === "video-remote-interpreting" && (
        <section className="px-5 py-12 md:px-8 md:py-16" aria-labelledby="client-vri-access-heading">
          <div className="mx-auto grid max-w-6xl items-center gap-8 rounded-[2rem] border border-[#721100]/10 bg-[#f8f3ed] p-6 md:gap-10 md:p-10 lg:grid-cols-[0.67fr_1.33fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: palette.goldText }}>Before your VRI appointment</p>
              <h2 id="client-vri-access-heading" className="mt-3 text-3xl font-black leading-tight md:text-4xl" style={{ color: palette.charcoal }}>Set up for communication access.</h2>
              <p className="mt-4 text-base leading-8 text-[#5f6368]">
                Check the viewing environment, connection, audio, camera, screen visibility, and placement before the session. Use the illustrated guide to discuss your setup with MLS.
              </p>
              <p className="mt-3 text-sm leading-7 text-[#5f6368]">
                A remote option should support effective participation. Discuss another modality when the setting or technology cannot support communication access.
              </p>
            </div>
            <MlsEditorialImage
              name="client_vri_accessibility_guide"
              alt="MLS client VRI setup and accessibility guide with camera, screen, internet, audio, and environment considerations"
              fit="contain"
              aspect="aspect-[4/3]"
              className="w-full bg-white"
              caption="Select to open the full-size accessibility guide."
              expand
              tilt="right"
            />
          </div>
        </section>
      )}

      <section className="px-5 py-12 md:px-8 md:py-16">
        <div className="mx-auto grid max-w-6xl auto-rows-fr gap-6 lg:grid-cols-2">
          <InfoList title="When this service is the right fit" items={service.bestFor} palette={palette} />
          <InfoList title="What to prepare before booking" items={service.prepItems} palette={palette} dark />
        </div>
      </section>

      <section className="mls-final-cta relative isolate overflow-hidden">
        <img src="/bridge.png" alt="" aria-hidden="true" loading="lazy" className="mls-cta-bridge pointer-events-none absolute inset-y-0 right-0 h-full w-[65%] object-contain object-right-bottom" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div><h2 className="text-3xl font-bold sm:text-4xl">Ready to move forward?</h2><p className="mt-4">Tell us about your assignment. We’ll review the details before confirming services.</p></div>
          <Link to={requestPath} className="mls-cta-light inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold">Request a Quote <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
