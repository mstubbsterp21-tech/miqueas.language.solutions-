import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardList, Eye, FileText, Globe, GraduationCap, HeartHandshake,
  Landmark, MessageSquareText, Presentation, ShieldCheck, Stethoscope, Users, Video
} from "lucide-react";
import "../pages/ClientServicePage.css";

const icons = {
  people: Users, users: Users, eye: Eye, message: MessageSquareText,
  messages: MessageSquareText, file: FileText, video: Video, medical: Stethoscope,
  education: GraduationCap, briefcase: BriefcaseBusiness, heart: HeartHandshake,
  community: Users, calendar: CalendarDays, clipboard: ClipboardList, check: CheckCircle2,
  globe: Globe, book: BookOpen, presentation: Presentation, landmark: Landmark, shield: ShieldCheck,
};
function StoryIcon({ name, size = 24 }) {
  const Icon = icons[name] || MessageSquareText;
  return <Icon size={size} strokeWidth={1.7} aria-hidden="true" />;
}
function RequestButton({ to, children, light = false }) {
  return <Link className={light ? "mls-story-button mls-story-button-light" : "mls-story-button"} to={to}>{children}<ArrowRight size={19} aria-hidden="true" /></Link>;
}
function Journey({ steps }) {
  return (
    <ol className="mls-story-journey">
      {steps.map((step) => (
        <li key={step.title}>
          <span className="mls-story-orb"><StoryIcon name={step.icon} size={29} /></span>
          <div><h3>{step.title}</h3><p>{step.text}</p></div>
        </li>
      ))}
    </ol>
  );
}
function Modality({ mode }) {
  if (!mode) return null;
  return (
    <section className="mls-story-section mls-story-wrap" aria-labelledby="mls-story-modality">
      <h2 id="mls-story-modality">The right format depends on the conversation.</h2>
      <div className="mls-story-compare">
        <article>
          <Link to="/services/in-person-interpreting" tabIndex={-1} aria-hidden="true">
            <img className="mls-story-compare-photo" src="/service-stories/in-person.webp" loading="lazy" width="1500" height="1000" alt="" />
          </Link>
          <h3>In-person interpreting</h3>
          <p>{mode.onSite}</p>
          <Link className="mls-story-textlink" to="/services/in-person-interpreting">Explore in-person interpreting <ArrowRight size={17} aria-hidden="true" /></Link>
        </article>
        <article>
          <Link to="/services/video-remote-interpreting" tabIndex={-1} aria-hidden="true">
            <img className="mls-story-compare-photo" src="/service-stories/vri.webp" loading="lazy" width="1500" height="1000" alt="" />
          </Link>
          <h3>Video remote interpreting</h3>
          <p>{mode.vri}</p>
          <Link className="mls-story-textlink" to="/services/video-remote-interpreting">Explore remote interpreting <ArrowRight size={17} aria-hidden="true" /></Link>
        </article>
      </div>
      <p className="mls-story-note"><ShieldCheck size={21} aria-hidden="true" />{mode.caution}</p>
    </section>
  );
}
export default function ClientServicePage({ story, requestPath }) {
  return (
    <div className="mls-client-service">
      <div className="mls-story-hero-wrap">
        <section className="mls-story-hero" aria-labelledby="mls-story-title">
          <div className="mls-story-hero-copy">
            <nav aria-label="Service navigation" className="mls-story-breadcrumb"><Link to="/services"><ArrowLeft size={16} aria-hidden="true" /> Services</Link><span aria-hidden="true">/</span><span aria-current="page">{story.name}</span></nav>
            <h1 id="mls-story-title">{story.headline}</h1>
            <p>{story.subtitle}</p>
            <div className="mls-story-actions"><RequestButton to={requestPath} light>{story.cta}</RequestButton><a href="#mls-story-impact" className="mls-story-hero-more">See how it works <ChevronDown size={17} aria-hidden="true" /></a></div>
          </div>
          <figure className="mls-story-photo"><img width="1500" height="1000" src={story.hero} alt={story.heroAlt} fetchPriority="high" /></figure>
        </section>
      </div>

      <section className="mls-story-section mls-story-wrap mls-story-impact" id="mls-story-impact" aria-labelledby="mls-story-impact-heading">
        <div>
          <h2 id="mls-story-impact-heading">{story.situation}</h2>
          <p className="mls-story-narrative">{story.story}</p>
          <div className="mls-story-payoff"><span aria-hidden="true" /> <p>{story.payoff}</p></div>
        </div>
        <Journey steps={story.journey} />
      </section>

      <section className="mls-story-band" aria-labelledby="mls-story-moments">
        <div className="mls-story-section mls-story-wrap">
          <h2 id="mls-story-moments">{story.momentsTitle}</h2>
          <div className="mls-story-moments">
            {story.moments.map((moment) => <article key={moment.title}><span className="mls-story-moment-icon"><StoryIcon name={moment.icon} size={28} /></span><div><h3>{moment.title}</h3><p>{moment.text}</p></div></article>)}
          </div>
        </div>
      </section>

      {story.modality && <Modality mode={story.modality} />}
      {story.guide && <section className="mls-story-section mls-story-wrap mls-story-guide" aria-labelledby="mls-story-guide">
        <div><h2 id="mls-story-guide">Set up for communication access.</h2><p>Check the viewing environment, connection, audio, camera, screen visibility, and placement before the session. Discuss another modality if the setup cannot support effective participation.</p><a className="mls-story-textlink" href="/client_vri_accessibility_guide.webp" target="_blank" rel="noopener noreferrer">Open the accessibility guide <ArrowRight size={17} aria-hidden="true" /></a></div>
        <a href="/client_vri_accessibility_guide.webp" target="_blank" rel="noopener noreferrer"><img src="/client_vri_accessibility_guide.webp" alt="MLS client VRI accessibility guide covering camera, screen, internet, audio and environment considerations." loading="lazy" /></a>
      </section>}

      <section className="mls-story-section mls-story-wrap mls-story-process" aria-labelledby="mls-story-process">
        <h2 id="mls-story-process">{story.processTitle}</h2>
        <ol>{story.process.map((step) => <li key={step.title}><span className="mls-story-process-icon"><StoryIcon name={step.icon} size={26} /></span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <RequestButton to={requestPath}>{story.cta}</RequestButton>
      </section>

      <section className="mls-story-band" aria-labelledby="mls-story-faq">
        <div className="mls-story-section mls-story-wrap mls-story-faq">
          <h2 id="mls-story-faq">Good to know.</h2>
          <div>{story.faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<ChevronDown size={20} aria-hidden="true" /></summary><p>{faq.answer}</p></details>)}</div>
        </div>
      </section>

      <section className="mls-story-section mls-story-wrap mls-story-related" aria-labelledby="mls-story-related">
        <h2 id="mls-story-related">Keep exploring.</h2>
        <div>{story.related.map((related) => <Link key={related.href} to={related.href}><span><strong>{related.title}</strong><small>{related.copy}</small></span><ArrowRight size={20} aria-hidden="true" /></Link>)}</div>
      </section>

      <section className="mls-story-final-wrap">
        <div className="mls-story-final">
          <img src="/bridge.png" alt="" aria-hidden="true" loading="lazy" />
          <div><h2>{story.finalHeadline}</h2><p>Share the details with MLS. We'll review your communication needs, assignment fit and availability before confirming services.</p></div>
          <RequestButton to={requestPath} light>{story.cta}</RequestButton>
        </div>
      </section>
      <p className="mls-story-disclaimer">Photography is AI-generated for illustration; it does not depict actual MLS clients or staff.</p>
    </div>
  );
}
