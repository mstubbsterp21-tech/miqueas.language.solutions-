import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CircleCheck } from "lucide-react";
import profilePic from "../assets/lightX.PNG";
import { MENTEE_APPLICATIONS_OPEN } from "../../config/mentee-intake.js";

const settings = ["K–12 Education", "Post-Secondary Education", "Medical", "Community", "Video Remote Interpreting", "Cruise"];
const expectations = ["Be open to reflection and feedback.", "Bring questions, goals, or work you want to examine.", "Participate actively in identifying next steps.", "Practice between sessions when it supports the goal."];

export default function MentorProfile() {
  return (
    <div className="mls-public-site mls-editorial-page mls-mentorship-page">
      <section className="mls-mentorship-hero" aria-labelledby="mentor-profile-heading">
        <div className="mls-mentorship-frame">
          <Link className="mls-premium-secondary mls-mentor-back" to="/mentorship"><ArrowLeft size={16} aria-hidden="true" /> Mentorship Program</Link>
          <div className="mls-mentorship-hero-grid mt-5">
            <div>
              <p className="mls-premium-kicker">Meet your mentor</p>
              <h1 id="mentor-profile-heading" className="mt-4">Micah Stubbs</h1>
              <p className="mt-3 text-lg font-semibold" style={{ color: "var(--mls-brand-ink)" }}>ASL/English Interpreter &amp; Mentor</p>
              <p className="mls-premium-copy mt-5">I approach mentorship as a collaborative, reflective process that helps interpreters understand their work, identify patterns, and turn feedback into practical next steps for growth.</p>
              <div className="mls-mentorship-meta mt-6">Virtual <span aria-hidden="true">·</span> Primarily one-on-one <span aria-hidden="true">·</span> Approx. 60 minutes</div>
              <Link className="mls-premium-button mt-7" to="/mentorship#interest-form">{MENTEE_APPLICATIONS_OPEN ? "Apply for mentorship" : "View application status"} <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <figure className="mls-mentor-portrait mls-mentor-profile-portrait"><img src={profilePic} alt="Micah Stubbs, ASL/English interpreter and mentor" fetchPriority="high" decoding="async" /></figure>
          </div>
        </div>
      </section>
      <section aria-labelledby="mentor-about-heading">
        <div className="mls-mentorship-frame mls-mentorship-info-grid">
          <div className="mls-mentor-prose">
            <h2 id="mentor-about-heading" className="mls-premium-heading">About me</h2>
            <p>I was born and raised in Central Florida, and my journey into American Sign Language began at the grassroots level. I learned ASL directly from Deaf people, through real conversations, relationships, and involvement in the Deaf community. That foundation gave me an appreciation for the language and culture long before interpreting became my profession.</p>
            <p>Since 2019, I’ve worked as an ASL/English interpreter in educational, medical, community, and video remote settings. My path has combined hands-on experience with formal interpreter education at the Community College of Baltimore County, independent study, and continued professional development. Along the way, I earned a 3.9 on the EIPA performance assessment and passed the CASLI Generalist Knowledge Exam.</p>
            <p>Today, I’m also the founder of Miqueas Language Solutions, where I work to connect people through accessible communication. My background has taught me to value both the practical demands of interpreting and the people whose communication we support. I bring that perspective to every professional relationship, including mentorship.</p>
          </div>
          <aside>
            <h2 className="mls-premium-heading">Experience &amp; assessment</h2>
            <dl className="mls-mentor-credentials">
              <div><dt>EIPA</dt><dd>Performance assessment score: 3.9</dd></div>
              <div><dt>CASLI</dt><dd>Generalist Knowledge Exam passed</dd></div>
              <div><dt>RID</dt><dd>Associate Membership</dd></div>
              <div><dt>FRID</dt><dd>Organizational Membership</dd></div>
            </dl>
            <h3 className="mt-6 font-semibold">Interpreting experience</h3>
            <ul className="mls-mentor-settings">{settings.map(setting => <li key={setting}>{setting}</li>)}</ul>
            <h3 className="mt-6 font-semibold">Interpreter education</h3>
            <p className="mls-premium-copy mt-2">Attended the Interpreter Training Program at Community College of Baltimore County (CCBC). Continued professional development through field experience, mentorship, and the Alternative Pathway to Eligibility while pursuing NIC certification.</p>
          </aside>
        </div>
      </section>
      <section className="mls-mentorship-soft" aria-labelledby="mentor-why-heading">
        <div className="mls-mentorship-frame mls-mentorship-info-grid">
          <div className="mls-mentor-prose">
            <h2 id="mentor-why-heading" className="mls-premium-heading">Why I mentor</h2>
            <p><strong>Professional growth shouldn’t depend on knowing where to look for help.</strong></p>
            <p>Throughout my interpreting career, I’ve noticed that many interpreters want to improve but aren’t always sure where to find reliable resources or how to turn them into a realistic professional development plan. I mentor because I want to help bridge that gap.</p>
            <p>Mentoring with me means having access to a resource library as well as someone who can help you identify your goals, choose useful tools, reflect on your work, and follow through on practical next steps. I’ll encourage you and recognize your strengths, while also challenging you to build the skills and judgment your work requires.</p>
            <p>Certification is a worthwhile goal, and I encourage interpreters to pursue it. But my focus goes beyond exam preparation. I want mentees to develop the competence and confidence to work effectively in settings they’re qualified to accept, whether they’re certified yet or not.</p>
          </div>
          <div>
            <h2 className="mls-premium-heading">What I ask of mentees</h2>
            <ul className="mls-mentorship-list">{expectations.map(item => <li key={item}><CircleCheck size={19} aria-hidden="true" />{item}</li>)}</ul>
            <h3 className="mt-8 text-xl font-bold">Community involvement</h3>
            <p className="mls-premium-copy mt-3">I participate in a worldwide Bible education work focused on making Bible education accessible in ASL for the Deaf community. As part of that work, I offer free Bible lessons in ASL.</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="mentor-connect-heading">
        <div className="mls-mentorship-frame mls-mentorship-info-grid items-center">
          <div className="mls-mentor-prose">
            <h2 id="mentor-connect-heading" className="mls-premium-heading">Interested in mentorship?</h2>
            <p>We begin by discussing your experience and goals. Sessions typically last about 60 minutes and may include interpreting samples, self-analysis, discussion, exercises or goal review. Mentorship can be short-term or ongoing.</p>
            <p>Learn about eligibility, the current free virtual practicum, recording requirements and availability on the Mentorship Program page.</p>
            <Link className="mls-premium-button mt-4" to="/mentorship#interest-form">{MENTEE_APPLICATIONS_OPEN ? "Apply for mentorship" : "View application status"} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <img className="mls-mentor-business-card" src="/Business%20Card%20.png" alt="Miqueas Language Solutions business card for Micah Stubbs" loading="lazy" decoding="async" />
        </div>
      </section>
    </div>
  );
}
