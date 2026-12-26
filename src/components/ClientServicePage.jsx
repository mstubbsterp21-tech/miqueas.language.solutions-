import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, CheckCircle2,
  ChevronDown, ClipboardList, Eye, FileText, Globe, GraduationCap, HeartHandshake,
  Landmark, MessageSquareText, Mic, Monitor, Presentation, ShieldCheck, Stethoscope, Users, Video, Wifi
} from "lucide-react";
import "../pages/ClientServicePage.css";
import { getPublishedBlogPostBySlug } from "../content/blogPostsLive";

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
      <div className="mls-story-mode-layout">
        <div className="mls-story-mode-options">
          <article className="mls-story-mode-option">
            <span className="mls-story-mode-icon"><Users size={29} strokeWidth={1.7} aria-hidden="true" /></span>
            <div><h3>In-person interpreting</h3><p>{mode.onSite}</p>
              <Link className="mls-story-textlink" to="/services/in-person-interpreting">Explore in-person interpreting <ArrowRight size={17} aria-hidden="true" /></Link></div>
          </article>
          <article className="mls-story-mode-option">
            <span className="mls-story-mode-icon"><Video size={29} strokeWidth={1.7} aria-hidden="true" /></span>
            <div><h3>Video remote interpreting</h3><p>{mode.vri}</p>
              <Link className="mls-story-textlink" to="/services/video-remote-interpreting">Explore remote interpreting <ArrowRight size={17} aria-hidden="true" /></Link></div>
          </article>
        </div>
        <figure className="mls-story-mode-photo">
          <img src={mode.photo} alt={mode.alt} width="1500" height="1000" loading="lazy" />
          <figcaption>{mode.caption}</figcaption>
        </figure>
      </div>
      <p className="mls-story-note"><ShieldCheck size={21} aria-hidden="true" />{mode.caution}</p>
    </section>
  );
}
function RelatedInsights({ slugs }) {
  const posts = (slugs || []).map(getPublishedBlogPostBySlug).filter(Boolean);
  if (!posts.length) return null;
  return (
    <section className="mls-story-section mls-story-wrap mls-story-insights" aria-labelledby="mls-story-insights">
      <div className="mls-story-insights-heading">
        <h2 id="mls-story-insights">From MLS Insights</h2>
        <Link to="/blog" className="mls-story-textlink">Explore all articles <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="mls-story-insights-grid">
        {posts.map(post => (
          <article key={post.slug}>
            <Link className="mls-story-insight-link" to={"/blog/" + post.slug}>
              <span className="mls-story-insights-icon"><BookOpen size={25} strokeWidth={1.7} aria-hidden="true" /></span>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <span className="mls-story-textlink">Read article <ArrowRight size={17} aria-hidden="true" /></span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
const vriChecklist = [
  [Wifi, "Reliable internet", "Use a stable, high-speed connection; wired is preferable when available."],
  [Monitor, "Adequate screen size", "Choose a screen large enough to see the interpreter clearly."],
  [Mic, "Clear audio", "Check that microphones and speakers allow everyone to be heard."],
  [Video, "Camera positioned well", "Position the camera at eye level with good lighting and enough space for signing."],
  [Eye, "Interpreter clearly visible", "Keep the interpreter’s face, upper body and hands visible throughout the call."],
  [ShieldCheck, "Quiet, private space", "Choose a well-lit, distraction-free location that supports privacy."],
  [CheckCircle2, "Test before the appointment", "Check the connection, camera, audio and platform in advance."],
];
function VriGuide() {
  return (
    <section className="mls-story-section mls-story-wrap mls-story-vri-guide" aria-labelledby="mls-story-guide">
      <div className="mls-story-vri-intro">
        <h2 id="mls-story-guide">Set up for communication access.</h2>
        <p>The right technology matters. Before a remote session, check these essentials so the conversation can stay focused on the people—not the platform.</p>
      </div>
      <ul className="mls-story-vri-checklist">
        {vriChecklist.map(([Icon, title, text]) => <li key={title}><Icon size={29} strokeWidth={1.7} aria-hidden="true" /><div><h3>{title}</h3><p>{text}</p></div></li>)}
      </ul>
      <p className="mls-story-note"><ShieldCheck size={21} aria-hidden="true" />Discuss another modality if technology, environment or participant needs prevent effective communication.</p>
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
      {story.guide && <VriGuide />}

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

      {story.insights && <RelatedInsights slugs={story.insights} />}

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
