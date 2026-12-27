import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, CalendarCheck, CheckCircle2, ClipboardCheck, FileCheck2, Handshake, Lightbulb, Lock, Monitor, ScanLine, ShieldCheck, Wifi, Headphones, ChevronDown, RotateCcw } from "lucide-react";
import { interpreterHub as hub } from "../content/interpreterResources.js";
import "./InterpreterResources.css";

const stepIcons = [ClipboardCheck, BadgeCheck, CalendarCheck];
const standardIcons = [ShieldCheck, BookOpen, Handshake, CheckCircle2];
const pathIcons = { policies: ShieldCheck, mentor: Lightbulb, community: Handshake };
const remoteIcons = [ScanLine, Wifi, Headphones, Lock];

function ReadinessChecklist() {
  const [checked, setChecked] = useState([]);
  function toggle(index) {
    setChecked(current => current.includes(index) ? current.filter(item => item !== index) : [...current, index]);
  }
  return <section className="ir-tool" id="readiness">
    <div className="ir-tool-heading">
      <ClipboardCheck size={34} strokeWidth={1.5} aria-hidden="true" className="ir-tool-icon"/>
      <h2>Before you say yes.</h2>
      <p>Take a moment to assess the assignment, not just your calendar.</p>
      <div className="ir-progress-copy"><strong>{checked.length} of {hub.readiness.length}</strong><span>reviewed</span></div>
      <progress max={hub.readiness.length} value={checked.length} aria-label="Assignment readiness checklist progress" />
      <p className="ir-note">For your own preparation only. Nothing is submitted, saved or treated as MLS approval.</p>
    </div>
    <div className="ir-checks">
      <fieldset><legend className="sr-only">Assignment readiness self-check</legend>{hub.readiness.map((item,index)=><label key={item}><input type="checkbox" checked={checked.includes(index)} onChange={()=>toggle(index)} /><span>{item}</span></label>)}</fieldset>
      <button type="button" className="ir-reset" onClick={()=>setChecked([])} disabled={!checked.length}><RotateCcw size={16} aria-hidden="true" /> Reset checklist</button>
    </div>
  </section>;
}

export default function ResourcesInterpreters() {
  return (
    <div className="mls-interpreter-resources" data-testid="interpreter-resources">
      <section className="ir-hero">
        <div className="ir-frame ir-hero-grid">
          <div className="ir-hero-copy">
            <p className="ir-kicker">Interpreter Resources</p>
            <h1>{hub.headline}</h1>
            <p>{hub.intro}</p>
            <div className="ir-actions">
              <Link className="ir-button ir-primary" to="/join-our-team">Join Our Network <ArrowRight size={18} aria-hidden="true"/></Link>
              <Link className="ir-button ir-secondary" to="/login">Interpreter Login <ArrowRight size={17} aria-hidden="true"/></Link>
            </div>
            <p className="ir-invite-note">Portal access is for invited and returning interpreters.</p>
          </div>
          <figure className="ir-hero-photo"><img src="/interpreter-resources-hero.webp" width="1440" height="960" alt="An independent interpreter reviewing preparation materials at a home workspace with professional video equipment." fetchPriority="high" decoding="async"/><figcaption>Illustrative photography</figcaption></figure>
        </div>
      </section>

      <div className="ir-frame ir-main">
        <section className="ir-hub" aria-label="Explore interpreter resources">
          {hub.pathways.map(path=>{const Icon=pathIcons[path.icon];return <Link key={path.to} to={path.to} className="ir-hub-link"><Icon size={28} strokeWidth={1.65} className="ir-standard-icon" aria-hidden="true"/><div><h2>{path.title}</h2><p>{path.text}</p></div><ArrowRight size={20} aria-hidden="true"/></Link>})}
        </section>

        <section className="ir-network" id="network">
          <header><h2>From application to assignment.</h2><p>MLS reviews your professional fit, not just availability.</p></header>
          <ol className="ir-steps">{hub.steps.map((step,i)=>{const Icon=stepIcons[i];return <li key={step.title}><div className="ir-step-icon"><Icon size={31} strokeWidth={1.55} aria-hidden="true"/></div><h3>{step.title}</h3><p>{step.text}</p></li>})}</ol>
          <Link className="ir-text-link" to="/join-our-team">Start an application <ArrowRight size={17} aria-hidden="true"/></Link>
        </section>

        <section className="ir-standards">
          <div className="ir-standards-heading"><h2>What we value in practice.</h2><p>Every assignment is an opportunity to protect communication access and build trust.</p><Link className="ir-text-link" to="/policies/interpreters">Review interpreter policies <ArrowRight size={17} aria-hidden="true"/></Link></div>
          <div className="ir-standards-grid">{hub.standards.map((standard,i)=>{const Icon=standardIcons[i];return <article key={standard.title}><Icon size={26} strokeWidth={1.6} className="ir-standard-icon" aria-hidden="true"/><h3>{standard.title}</h3><p>{standard.text}</p></article>})}</div>
        </section>

        <ReadinessChecklist/>

        <section className="ir-remote">
          <header><h2>Set up for effective VRI.</h2><p>Test the environment before the first call. The quality of access depends on more than a working connection.</p><a className="ir-text-link" href="/interpreter_vri_technical_requirements.webp" target="_blank" rel="noopener noreferrer">Open the full VRI technical guide <ArrowUpRight size={17} aria-label="Opens in a new tab"/></a></header>
          <div className="ir-remote-visual">
            <div className="ir-monitor" aria-hidden="true"><Monitor size={48} strokeWidth={1.3}/><span/></div>
            {hub.remote.map((item,i)=>{const Icon=remoteIcons[i];return <article key={item.title}><span className="ir-remote-icon ir-tool-icon"><Icon size={26} strokeWidth={1.6} aria-hidden="true"/></span><div><h3>{item.title}</h3><p>{item.text}</p></div></article>})}
          </div>
        </section>

        <section className="ir-professional" id="professional-resources">
          <header><h2>Keep learning from trusted sources.</h2><p>Go directly to the organizations shaping professional practice, education and Deaf-led advocacy.</p></header>
          <div className="ir-source-list">{hub.sources.map(source=><a key={source.title} href={source.href} target="_blank" rel="noopener noreferrer"><BookOpen size={21} strokeWidth={1.65} aria-hidden="true"/><div><h3>{source.title}</h3><p>{source.description}</p></div><ArrowUpRight size={18} aria-label="Opens in a new tab"/></a>)}</div>
        </section>

        <section className="ir-faq"><h2>Good to know.</h2><div>{hub.faqs.map(faq=><details key={faq.question}><summary>{faq.question}<ChevronDown size={19} aria-hidden="true"/></summary><p>{faq.answer}</p></details>)}</div></section>

        <section className="ir-return">
          <div><h2>Already part of MLS?</h2><p>Keep your availability, rates, credentials and service preferences current. Check outstanding onboarding items and assignment documentation in the portal.</p></div>
          <Link className="ir-button ir-primary" to="/login"><FileCheck2 size={18} aria-hidden="true"/> Interpreter Login <ArrowRight size={17} aria-hidden="true"/></Link>
        </section>
      </div>
    </div>
  );
}
