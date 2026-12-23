import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CircleCheck, MessageCircle, Video } from "lucide-react";
import MenteeInterestForm from "../components/MenteeInterestForm";
import profilePic from "../assets/lightX.PNG";
import { MENTEE_APPLICATIONS_OPEN } from "../../config/mentee-intake.js";

const areas = [
  { icon: MessageCircle, title: "Interpreting skills", text: "ASL expressive and receptive skills, English-to-ASL and ASL-to-English interpreting, processing and message equivalence." },
  { icon: BookOpen, title: "Professional development", text: "Ethical decision-making, certification preparation, confidence and career development." },
  { icon: CircleCheck, title: "Reflection and feedback", text: "Identify patterns in your work, build on your strengths, and turn feedback into practical next steps." },
];

export default function Mentorship({ palette }) {
  return (
    <div className="mls-public-site mls-editorial-page mls-mentorship-page">
      <section className="mls-mentorship-hero" aria-labelledby="mentorship-heading">
        <div className="mls-mentorship-frame mls-mentorship-hero-grid">
          <div>
            <p className="mls-premium-kicker">MLS Mentorship Program</p>
            <h1 id="mentorship-heading" className="mt-4">Grow with intention.</h1>
            <p className="mls-premium-copy mt-5">Personalized, reflective mentorship for aspiring and practicing ASL/English interpreters who want to strengthen their skills and grow professionally.</p>
            <div className="mls-mentorship-meta mt-6"><Video size={20} aria-hidden="true" /> Live virtual sessions <span aria-hidden="true">·</span> Primarily one-on-one</div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a className="mls-premium-button" href="#interest-form">{MENTEE_APPLICATIONS_OPEN ? "Apply for mentorship" : "Application status"} <ArrowRight size={17} aria-hidden="true" /></a>
              <Link className="mls-premium-secondary" to="/mentorship/mentor-profile">Meet your mentor</Link>
            </div>
          </div>
          <Link className="mls-mentorship-mentor-card" to="/mentorship/mentor-profile" aria-label="Meet Micah Stubbs, ASL/English interpreter and mentor">
            <div className="mls-mentor-portrait"><img src={profilePic} alt="Micah Stubbs" fetchPriority="high" decoding="async" /></div>
            <div className="mls-mentorship-mentor-caption"><div><strong>Micah Stubbs</strong><span>ASL/English Interpreter &amp; Mentor</span></div><ArrowRight size={20} aria-hidden="true" /></div>
          </Link>
        </div>
      </section>
      <section aria-labelledby="mentor-areas-heading">
        <div className="mls-mentorship-frame">
          <div className="mls-mentorship-section-intro">
            <h2 id="mentor-areas-heading" className="mls-premium-heading">What we can work on</h2>
            <p className="mls-premium-copy">Your goals shape the focus of each mentoring session.</p>
          </div>
          <div className="mls-mentorship-columns">
            {areas.map(({ icon: Icon, title, text }) => <article className="mls-mentorship-column" key={title}>
              <Icon size={26} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>)}
          </div>
        </div>
      </section>
      <section className="mls-mentorship-soft" aria-labelledby="mentor-process-heading">
        <div className="mls-mentorship-frame mls-mentorship-info-grid">
          <div>
            <h2 id="mentor-process-heading" className="mls-premium-heading">How mentorship works</h2>
            <ol className="mls-mentorship-steps">
              <li><h3>Initial conversation</h3><p>Discuss your experience, interests, goals and current challenges.</p></li>
              <li><h3>Live mentoring sessions</h3><p>Typically about 60 minutes, with interpreting samples, exercises, self-analysis, discussion or goal review as appropriate.</p></li>
              <li><h3>Practical next steps</h3><p>Reflect on feedback and practice between sessions. Frequency depends on your goals and availability.</p></li>
            </ol>
          </div>
          <div>
            <h2 className="mls-premium-heading">Who can apply?</h2>
            <ul className="mls-mentorship-list">
              {["Interpreting students", "Recent ITP/IPP graduates", "Working interpreters", "Interpreters returning to the profession"].map(item => <li key={item}><CircleCheck size={19} aria-hidden="true" />{item}</li>)}
            </ul>
            <aside className="mls-mentorship-note">
              <h3>About the current practicum</h3>
              <p>The current opportunity is free, live and virtual as part of the <em>So You Want to Be an Interpreter Mentor</em> course. The practicum requires recorded sessions to be shared with fellow participants for mentor observation and feedback. Review the full recording and consent requirements in the interest form when applications are open.</p>
              <p>Placement is subject to availability and practicum fit.</p>
            </aside>
          </div>
        </div>
      </section>
      <section id="interest-form" className="mls-mentorship-form-section" aria-label="Mentorship interest form">
        <div className="mls-mentorship-frame">
          <MenteeInterestForm palette={palette} embedded />
        </div>
      </section>
    </div>
  );
}
