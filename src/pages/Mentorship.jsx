import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleCheck, Clock, MessageCircle, Play, Sprout, TrendingUp, Video } from "lucide-react";
import profilePic from "../assets/lightX.PNG";
import "./Mentorship.css";

const discoveryUrl = "https://calendar.app.google/ED3oRBrh6dwBoKMj6";
const contactEmail = "m.stubbs@miqueaslanguagesolutions.com";
const tiers = [
  { name: "Access", description: "When the standard rate creates financial hardship." },
  { name: "Standard", description: "Our suggested rate for professional development." },
  { name: "Sustainer", description: "Help sustain accessible mentoring opportunities." },
];
const individual = {
  30: { prices: [45, 60, 70], links: ["https://calendar.app.google/9QCoSgZJqgiECv8b9", "https://calendar.app.google/7f3Kwi1ZBgTXBfNj8", "https://calendar.app.google/6hG11B2Fi9u1R2n77"] },
  60: { prices: [80, 95, 115], links: ["https://calendar.app.google/wL5UrswyDy59jEoZ7", "https://calendar.app.google/8GfJNEBBV551Sq7N8", "https://calendar.app.google/SC5jx3VC1LrgjsLc8"] },
  90: { prices: [110, 135, 165], links: ["https://calendar.app.google/XRGa7Fd95CrHuSAw8", "https://calendar.app.google/3GiRcc4U2nMSkMzA9", "https://calendar.app.google/ggpyv1dxLTuZ4ZoH8"] },
};
const standalone = [
  { id: "individual", icon: MessageCircle, name: "Individual Mentoring", meta: "30, 60 or 90 minutes", from: 45, description: "Work through specific challenges, practice interpreting skills, or get focused feedback in a live, one-on-one session." },
  { id: "analysis", icon: Play, name: "Recorded Performance Analysis", meta: "Up to 10 minutes of footage", from: 80, description: "Receive written, actionable feedback on an authorized interpreting sample within five business days of usable submission." },
  { id: "business", icon: BriefcaseBusiness, name: "Business Development Consultation", meta: "60 minutes", from: 85, description: "Explore freelance rates, business workflows, client communication and sustainable professional practices." },
];
const programs = [
  { name: "MLS Growth", icon: Sprout, copy: "Build a steady rhythm of reflection, skill development and accountability.", prices: [600, 750, 900], sessions: "6 biweekly sessions", support: "10 minutes per two-week cycle", extra: "A steady, guided development pace" },
  { name: "MLS Elevate", icon: TrendingUp, copy: "Deepen your practice with more frequent feedback, guidance and accountability.", prices: [1150, 1475, 1800], sessions: "12 weekly sessions", support: "15 minutes per week", extra: "Priority scheduling, subject to availability" },
];
const commonBenefits = [
  "Individual development plan and SMART goals",
  "Guided practice, feedback and progress tracking",
  "Private Google Classroom and MLS Library resources",
  "Midpoint and final reviews with a written completion summary",
];
const focusAreas = [
  { title: "Interpreting skills", copy: "ASL expressive and receptive skills, English-to-ASL and ASL-to-English interpreting, message equivalence and self-analysis." },
  { title: "Professional judgment", copy: "Ethical decision-making, certification preparation within scope, reflective practice and professional confidence." },
  { title: "Career and business development", copy: "Freelance operations, rates, workflows, goal setting and a sustainable approach to your interpreting career." },
];
const faqs = [
  ["Do I need to apply before booking a session?", "No. Individual mentoring and business consultations can be booked directly. A discovery consultation and eligibility and fit review are required for structured programs. New mentees may request recorded performance analysis separately."],
  ["How does sliding-scale pricing work?", "Choose Access, Standard or Sustainer according to your circumstances. Each tier provides the same service quality and benefits. Income documents are not required for ordinary rate selection; separately awarded need-based scholarships require verification."],
  ["Can I pay for a program in installments?", "Yes. Growth and Elevate offer payment in full before the program starts (5% off), three installments, or per-session payments. All standalone paid services are paid at booking. No additional financing or processing fees are added."],
  ["What if I need to cancel or reschedule?", "Give at least 24 hours’ notice for a no-charge cancellation or reschedule of a live appointment. Late cancellations and no-shows ordinarily forfeit the prepaid fee or use a structured session. Emergency, accessibility and technical exceptions may apply. Structured withdrawals and recorded analysis follow their applicable terms."],
  ["Will sessions be recorded?", "Only with separate voluntary consent. Use simulated or authorized, de-identified materials for practice and analysis. Please do not email confidential or identifiable consumer footage."],
  ["Will mentoring guarantee certification or employment?", "No. MLS Mentoring is developmental guidance, not an official certification assessment, supervision, authorization to practice or a guarantee of test results, employment, assignments or CEUs. Mentoring and MLS hiring decisions are kept separate."],
  ["Is additional financial assistance available?", "Need-based scholarships may offer 25% or 50% off the Access Rate, or full assistance when funded or donated time is available. Awards depend on eligibility, fit and capacity. Contact MLS for the secure application process."],
];
const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value);
const emailLink = (subject, body) => "mailto:" + contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
function ExternalBooking({ href, children, className = "mls-premium-button" }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowRight size={17} aria-hidden="true" /></a>;
}
function TierOptions({ selected, onChange, name }) {
  return <fieldset className="mlsm-tier-field">
    <legend>Choose a pricing tier</legend>
    <div className="mlsm-tier-options">
      {tiers.map((tier, index) => <label key={tier.name} className="mlsm-tier" data-selected={index === selected}>
        <input type="radio" name={name} checked={index === selected} onChange={() => onChange(index)} />
        <span><strong>{tier.name}</strong><small>{tier.description}</small></span>
      </label>)}
    </div>
  </fieldset>;
}
export default function Mentorship() {
  const [service, setService] = useState("individual");
  const [duration, setDuration] = useState(60);
  const [tier, setTier] = useState(1);
  const [programTier, setProgramTier] = useState(1);
  const [payment, setPayment] = useState("regular");
  const active = standalone.find(item => item.id === service);
  const rates = service === "individual" ? individual[duration] : service === "business" ? {
    prices: [85, 105, 125], links: ["https://calendar.app.google/ZF8cMDhL596iL4Z77", "https://calendar.app.google/7bHfMFKX74mfX3pd7", "https://calendar.app.google/LZbRnMeCAZsM9mK6"],
  } : { prices: [80, 95, 115] };
  const analysisRequest = emailLink("MLS Mentoring – Recorded Performance Analysis", "Hello MLS,\n\nI would like to request recorded performance analysis at the " + tiers[tier].name + " rate (" + money(rates.prices[tier]) + "). Please send the secure submission and payment instructions.\n\nThank you.");
  return (
    <div className="mls-public-site mls-editorial-page mls-mentorship-page mlsm-page">
      <section className="mls-mentorship-hero mlsm-hero" aria-labelledby="mentorship-heading">
        <div className="mls-mentorship-frame mlsm-hero-grid">
          <div className="mlsm-hero-copy">
            <p className="mlsm-kicker">MLS MENTORING</p>
            <h1 id="mentorship-heading">Grow with<br />intention<span>.</span></h1>
            <p className="mlsm-hero-description">Personalized professional development for aspiring and practicing ASL/English interpreters. Build your skills, strengthen your judgment, and move forward with a plan that fits your goals.</p>
            <div className="mlsm-hero-actions">
              <ExternalBooking href={discoveryUrl} className="mlsm-hero-button">Book a free consultation</ExternalBooking>
              <a className="mlsm-hero-secondary" href="#services">Explore services <ChevronDown size={17} aria-hidden="true" /></a>
            </div>
            <div className="mlsm-hero-meta"><span><Video size={17} aria-hidden="true" /> Virtual, one-on-one</span><span><CalendarDays size={17} aria-hidden="true" /> Launches January 1, 2027</span></div>
          </div>
          <Link className="mlsm-hero-profile" to="/mentorship/mentor-profile">
            <div className="mlsm-portrait"><img src={profilePic} alt="Micah Stubbs, ASL/English interpreter and mentor" fetchPriority="high" decoding="async" /></div>
            <div className="mlsm-profile-caption"><div><strong>Micah Stubbs</strong><span>ASL/English Interpreter &amp; Mentor</span></div><span className="mlsm-profile-arrow" aria-hidden="true"><ArrowRight size={20} /></span></div>
          </Link>
        </div>
      </section>
      <section className="mlsm-paths" aria-label="Choose a mentoring pathway">
        <div className="mls-mentorship-frame mlsm-path-grid">
          <a href="#services"><MessageCircle size={25} aria-hidden="true" /><span><strong>Flexible sessions</strong><small>Focused support when you need it</small></span><ArrowRight size={18} aria-hidden="true" /></a>
          <a href="#programs"><Sprout size={25} aria-hidden="true" /><span><strong>Structured programs</strong><small>12 weeks of intentional growth</small></span><ArrowRight size={18} aria-hidden="true" /></a>
          <a href="#pricing"><BookOpen size={25} aria-hidden="true" /><span><strong>Accessible pricing</strong><small>Three rates, the same quality</small></span><ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </section>
      <section id="services" className="mlsm-section" aria-labelledby="services-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><p className="mls-premium-kicker">Flexible mentoring</p><h2 id="services-heading" className="mls-premium-heading">Support on your terms.</h2></div><p>Choose a focused service for a specific goal, question or challenge. No ongoing commitment required.</p></div>
          <div className="mlsm-discovery">
            <div className="mlsm-service-icon"><CalendarDays size={23} aria-hidden="true" /></div>
            <div><h3>Discovery Consultation</h3><p>Discuss your goals, experience and fit. This is an introductory conversation, not a full mentoring session.</p></div>
            <div className="mlsm-discovery-action"><span><strong>Free</strong> · 20 minutes</span><ExternalBooking href={discoveryUrl} className="mls-premium-secondary">Book discovery</ExternalBooking></div>
          </div>
          <div className="mlsm-service-grid">
            {standalone.map(({ id, icon: Icon, name, meta, from, description }) => <article className="mlsm-service-card" key={id}>
              <div className="mlsm-service-icon"><Icon size={25} aria-hidden="true" /></div>
              <p className="mlsm-service-meta">{meta}</p><h3>{name}</h3><p className="mlsm-service-copy">{description}</p>
              <div className="mlsm-service-bottom"><span><small>From</small> <strong>{money(from)}</strong></span><a className="mls-premium-secondary" href="#pricing" onClick={() => setService(id)}>{id === "analysis" ? "Request" : "Choose & book"} <ArrowRight size={16} aria-hidden="true" /></a></div>
            </article>)}
          </div>
          <div id="pricing" className="mlsm-pricing">
            <div className="mlsm-pricing-intro"><p className="mls-premium-kicker">Transparent pricing</p><h2 className="mls-premium-heading">Choose what works for you.</h2><p>All three sliding-scale rates include the same service quality. Select a rate on the honor system; routine income verification is not required.</p><p className="mlsm-small">All prices in USD. Standalone paid services are paid in full at booking. Applicable terms and any taxes are disclosed before payment.</p><a className="mls-premium-secondary" href="#accessibility">Financial assistance <ArrowRight size={16} aria-hidden="true" /></a></div>
            <div className="mlsm-selector">
              <label className="mlsm-field-label" htmlFor="mlsm-service-choice">Service</label>
              <select id="mlsm-service-choice" value={service} onChange={e => setService(e.target.value)}>{standalone.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select>
              {service === "individual" ? <fieldset className="mlsm-duration"><legend>Session length</legend><div>{[30, 60, 90].map(value => <label key={value} data-selected={value === duration}><input type="radio" name="session-duration" checked={duration === value} onChange={() => setDuration(value)} /><span>{value} min</span></label>)}</div></fieldset> : <p className="mlsm-duration-note"><Clock size={17} aria-hidden="true" />{active.meta}</p>}
              <TierOptions selected={tier} onChange={setTier} name="standalone-tier" />
              <div className="mlsm-selector-total" aria-live="polite"><span>{tiers[tier].name} rate<small>{service === "individual" ? duration + "-minute session" : active.name}</small></span><strong>{money(rates.prices[tier])}</strong></div>
              {service === "analysis" ? <a className="mls-premium-button mlsm-wide-button" href={analysisRequest}>Request analysis <ArrowRight size={17} aria-hidden="true" /></a> : <ExternalBooking href={rates.links[tier]} className="mls-premium-button mlsm-wide-button">Book session &amp; pay</ExternalBooking>}
              <p className="mlsm-small mlsm-selector-note">{service === "analysis" ? "MLS will provide secure upload and payment instructions. Do not send footage by email." : "Continue to Google Calendar to select your time and complete payment."}</p>
            </div>
          </div>
        </div>
      </section>
      <section id="programs" className="mlsm-section mlsm-soft" aria-labelledby="programs-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><p className="mls-premium-kicker">Structured mentoring</p><h2 id="programs-heading" className="mls-premium-heading">Make growth a practice.</h2></div><p>Two 12-week pathways, designed to help you turn reflection into consistent progress with a defined plan and personalized support.</p></div>
          <div className="mlsm-program-controls">
            <label>Pricing tier<select value={programTier} onChange={e => setProgramTier(Number(e.target.value))}>{tiers.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}</select></label>
            <label>Payment option<select value={payment} onChange={e => setPayment(e.target.value)}><option value="regular">Regular program total</option><option value="full">Pay in full · 5% off</option><option value="installments">Three installments</option><option value="session">Per session</option></select></label>
          </div>
          <div className="mlsm-program-grid">
            {programs.map(({ name, icon: Icon, copy, prices, sessions, support, extra }, index) => {
              const full = prices[programTier];
              const amount = payment === "full" ? full * .95 : payment === "installments" ? Math.round(full / 3 * 100) / 100 : payment === "session" ? Math.round(full / (index ? 12 : 6) * 100) / 100 : full;
              const suffix = payment === "installments" ? "/ installment" : payment === "session" ? "/ session" : "/ program";
              return <article className="mlsm-program" key={name} data-program={index ? "elevate" : "growth"}>
                <div className="mlsm-program-top"><Icon size={27} aria-hidden="true" /><span>12 weeks</span></div>
                <h3>{name}</h3><p className="mlsm-program-copy">{copy}</p>
                <div className="mlsm-program-price" aria-live="polite"><strong>{money(amount)}</strong><span>{suffix}</span>{payment === "full" && <del>{money(full)}</del>}</div>
                <p className="mlsm-program-rate">{tiers[programTier].name} rate{payment === "installments" || payment === "session" ? " · final payment adjusted for rounding" : ""}</p>
                <ul className="mlsm-checklist"><li><Check size={18} aria-hidden="true" />{sessions}, 60 minutes each</li><li><Check size={18} aria-hidden="true" />Between-session support: {support}</li><li><Check size={18} aria-hidden="true" />{extra}</li></ul>
                <a className={index ? "mls-premium-button mlsm-wide-button" : "mlsm-outline-button"} href="#interest-form">Explore enrollment <ArrowRight size={17} aria-hidden="true" /></a>
              </article>;
            })}
          </div>
          <div className="mlsm-included"><div><h3>Included in both programs</h3><p>Developmental guidance with practical next steps and clear boundaries.</p></div><ul className="mlsm-checklist">{commonBenefits.map(benefit => <li key={benefit}><Check size={18} aria-hidden="true" />{benefit}</li>)}</ul></div>
          <p className="mlsm-small mlsm-program-note">Enrollment is subject to eligibility, fit and availability. Program savings apply to eligible payment arrangements agreed before the program begins.</p>
        </div>
      </section>
      <section className="mlsm-section" aria-labelledby="focus-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><p className="mls-premium-kicker">Areas of development</p><h2 className="mls-premium-heading" id="focus-heading">Your goals shape the work.</h2></div><p>We'll identify meaningful next steps together, drawing on reflection, feedback and practical experience.</p></div>
          <div className="mlsm-focus-grid">{focusAreas.map(item => <article key={item.title}><CircleCheck size={23} aria-hidden="true" /><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
          <div className="mlsm-who"><h3>Who we work with</h3><ul>{["Interpreting students", "Recent ITP/IPP graduates", "Practicing interpreters", "Interpreters returning to the profession"].map(item => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul></div>
        </div>
      </section>
      <section id="accessibility" className="mlsm-section mlsm-soft" aria-labelledby="access-heading">
        <div className="mls-mentorship-frame mlsm-access-grid">
          <div><p className="mls-premium-kicker">Access and affordability</p><h2 id="access-heading" className="mls-premium-heading">Invest in your development, at a rate that fits.</h2><p>Professional development should be accessible. Sliding-scale pricing is available across all paid services, and structured programs offer flexible payment arrangements.</p><a className="mls-premium-secondary" href={emailLink("MLS Mentoring – Financial assistance", "Hello MLS,\n\nI would like information about need-based financial assistance and the secure application process.\n\nThank you.")}>Ask about scholarships <ArrowRight size={16} aria-hidden="true" /></a></div>
          <div className="mlsm-access-cards"><article><h3>Scholarships &amp; pro bono</h3><p>Need-based assistance may be available when the Access Rate is unaffordable. Scholarships require a separate application and financial verification; awards are limited by funding and capacity.</p></article><article><h3>MLS Referral Rewards</h3><p>Eligible new mentees can save $5 on a standalone service, $10 on Growth or $20 on Elevate. Current and former mentees may earn credits after a qualifying paid referral. Referral terms apply.</p></article></div>
        </div>
      </section>
      <section className="mlsm-section" aria-labelledby="faq-heading">
        <div className="mls-mentorship-frame mlsm-faq-grid">
          <div><p className="mls-premium-kicker">Before you book</p><h2 id="faq-heading" className="mls-premium-heading">Your questions, answered.</h2><p className="mlsm-faq-intro">More questions? <a href={emailLink("MLS Mentoring – Question", "Hello MLS,\n\n")}>Contact MLS.</a></p></div>
          <div className="mlsm-faq">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
        </div>
      </section>
      <section id="interest-form" className="mlsm-enrollment" aria-labelledby="enrollment-heading">
        <div className="mls-mentorship-frame mlsm-enrollment-grid">
          <div><p className="mlsm-kicker">Get started</p><h2 id="enrollment-heading">Let's find the right path for you.</h2><p>Not sure which service is right for you? Start with a free 20-minute discovery consultation. For Growth or Elevate, we'll explore fit, goals, availability and next steps before you enroll or pay.</p><ExternalBooking href={discoveryUrl} className="mlsm-hero-button">Book a free consultation</ExternalBooking><Link className="mlsm-hero-secondary mlsm-meet-link" to="/mentorship/mentor-profile">Meet your mentor <ArrowRight size={16} aria-hidden="true" /></Link></div>
          <div className="mlsm-enrollment-steps"><h3>Structured enrollment</h3><ol><li>Discuss your goals in discovery.</li><li>Complete the eligibility and fit review.</li><li>Receive your enrollment agreement, payment options and onboarding instructions if accepted.</li></ol></div>
        </div>
      </section>
    </div>
  );
}
