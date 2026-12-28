import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, BookOpen, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleCheck, Clock, MessageCircle, Play, Sprout, TrendingUp, Video } from "lucide-react";
import mentoringMeeting from "../assets/mentoring-virtual-meeting.webp";
import profilePic from "../assets/lightX.PNG";
import "./Mentorship.css";

const discoveryUrl = "https://calendar.app.google/ED3oRBrh6dwBoKMj6";
const contactEmail = "m.stubbs@miqueaslanguagesolutions.com";
const showLaunchDate = Date.now() < Date.parse("2027-01-01T04:00:00Z");
const tiers = [
  { name: "Access", description: "When the standard rate creates financial hardship." },
  { name: "Standard", description: "Our suggested rate for professional development." },
  { name: "Sustainer", description: "Help sustain accessible mentoring opportunities." },
];
const individual = {
  30: { prices: [40, 50, 60], links: ["https://calendar.app.google/9QCoSgZJqgiECv8b9", "https://calendar.app.google/7f3Kwi1ZBgTXBfNj8", "https://calendar.app.google/6hG11B2Fi9u1R2n77"] },
  60: { prices: [75, 85, 95], links: ["https://calendar.app.google/wL5UrswyDy59jEoZ7", "https://calendar.app.google/8GfJNEBBV551Sq7N8", "https://calendar.app.google/SC5jx3VC1LrgjsLc8"] },
  90: { prices: [105, 120, 135], links: ["https://calendar.app.google/XRGa7Fd95CrHuSAw8", "https://calendar.app.google/3GiRcc4U2nMSkMzA9", "https://calendar.app.google/ggpyv1dxLTuZ4ZoH8"] },
};
const standalone = [
  { id: "individual", icon: MessageCircle, name: "Individual Mentoring", meta: "30, 60 or 90 minutes", from: 40, photo: "/resource-stories/interpreter-workstation.webp", description: "Live one-on-one practice and focused feedback on your interpreting goals." },
  { id: "analysis", icon: Play, name: "Recorded Performance Analysis", meta: "Up to 10 minutes of footage", from: 75, photo: "/resource-stories/feedback-note.webp", description: "Written, actionable feedback on authorized footage within five business days of usable submission." },
  { id: "business", icon: BriefcaseBusiness, name: "Business Development Consultation", meta: "60 minutes", from: 80, photo: "/resource-stories/billing-desk.webp", description: "Freelance rates, workflows, client communication and sustainable business practices." },
];
const programs = [
  { name: "MLS Growth", icon: Sprout, copy: "Build skills and accountability at a steady pace.", prices: [590, 650, 710], sessions: "6 biweekly sessions", support: "10 minutes per two-week cycle", extra: "A steady, guided development pace" },
  { name: "MLS Elevate", icon: TrendingUp, copy: "Deepen your practice with more frequent feedback and guidance.", prices: [1180, 1300, 1420], sessions: "12 weekly sessions", support: "15 minutes per week", extra: "Priority scheduling, subject to availability" },
];
const commonBenefits = [
  "Individual development plan and SMART goals",
  "Guided practice, feedback and progress tracking",
  "Private Google Classroom and MLS Library resources",
  "Midpoint and final reviews with a written completion summary",
];
const mentors = [
  { name: "Micah Stubbs", initials: "MS", photo: profilePic, role: "ASL/English Interpreter & Mentor", summary: "Founder of Miqueas Language Solutions. Interpreting professionally since 2019, with a focus on reflective practice, skills development and career growth.", profile: "/mentorship/mentor-profile" },
];
const focusAreas = [
  { title: "Interpreting skills", points: ["ASL expressive and receptive skills", "English-to-ASL and ASL-to-English", "Message equivalence and self-analysis"] },
  { title: "Professional judgment", points: ["Ethical decision-making", "Certification preparation within scope", "Reflective practice and confidence"] },
  { title: "Career and business development", points: ["Freelance operations and rates", "Workflows and goal setting", "Sustainable career development"] },
];
const faqs = [
  ["Do I need to apply before booking a session?", "No. Individual mentoring and business consultations can be booked directly. For structured programs, submit the interest form and complete a discovery consultation and eligibility and fit review. New mentees may request recorded performance analysis separately."],
  ["How does sliding-scale pricing work?", "Choose Access, Standard or Sustainer according to your circumstances. Each tier provides the same service quality and benefits. Income documents are not required for ordinary rate selection; separately awarded need-based scholarships require verification."],
  ["Can I pay for a program in installments?", "Yes. Growth and Elevate offer payment in full before the program starts (10% off), three installments (5% off), or per-session payments at the regular program rate. All standalone paid services are paid at booking. No additional financing or processing fees are added."],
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
function TierOptions({ selected, onChange, name, prices }) {
  return <fieldset className="mlsm-tier-field">
    <legend className="sr-only">Choose a pricing tier</legend>
    <div className="mlsm-tier-options">
      {tiers.map((tier, index) => <label key={tier.name} className="mlsm-tier" data-selected={index === selected}>
        <input type="radio" name={name} checked={index === selected} onChange={() => onChange(index)} />
        <span className="mlsm-tier-description"><strong>{tier.name}</strong><small>{tier.description}</small></span><strong className="mlsm-tier-price">{money(prices[index])}</strong>
      </label>)}
    </div>
  </fieldset>;
}
function ProgramCadence({ weekly }) {
  return <div className="mlsm-cadence" role="img" aria-label={weekly ? "Twelve weekly sessions across twelve weeks" : "Six biweekly sessions across twelve weeks"}>
    <div className="mlsm-cadence-head"><span>{weekly ? "12 weekly sessions" : "6 biweekly sessions"}</span><span>12 weeks</span></div>
    <div className="mlsm-week-track" aria-hidden="true">{Array.from({ length: 12 }, (_, week) => <span key={week} className={weekly || week % 2 === 0 ? "mlsm-week-active" : "mlsm-week-rest"} />)}</div>
    <div className="mlsm-cadence-footer" aria-hidden="true"><span>Week 1</span><span className="mlsm-cadence-legend"><i /> Live session</span><span>Week 12</span></div>
  </div>;
}
export default function Mentorship() {
  const [service, setService] = useState("individual");
  const [duration, setDuration] = useState(60);
  const [tier, setTier] = useState(1);
  const [programTier, setProgramTier] = useState(1);
  const [payment, setPayment] = useState("regular");
  const location = useLocation();
  const interestPath = (program) => {
    const params = new URLSearchParams({ tier: tiers[programTier].name.toLowerCase(), payment });
    if (program) params.set("program", program === "MLS Elevate" ? "elevate" : "growth");
    return "/mentorship/interest-form?" + params.toString();
  };
  const active = standalone.find(item => item.id === service);
  const rates = service === "individual" ? individual[duration] : service === "business" ? {
    prices: [80, 90, 100], links: ["https://calendar.app.google/ZF8cMDhL596iL4Z77", "https://calendar.app.google/7bHfMFKX74mfX3pd7", "https://calendar.app.google/LZbRnMeCAZsM9mK6"],
  } : { prices: [75, 85, 95] };
  const analysisRequest = emailLink("MLS Mentoring – Recorded Performance Analysis", "Hello MLS,\n\nI would like to request recorded performance analysis at the " + tiers[tier].name + " rate (" + money(rates.prices[tier]) + "). Please send the secure submission and payment instructions.\n\nThank you.");
  if (location.hash === "#interest-form") return <Navigate to="/mentorship/interest-form" replace />;
  return (
    <div className="mls-public-site mls-editorial-page mls-mentorship-page mlsm-page mlsm-refresh">
      <section className="mls-mentorship-hero mlsm-hero mlsm-full-hero" aria-labelledby="mentorship-heading">
        <div className="mlsm-hero-media" aria-hidden="true"><img src={mentoringMeeting} width={1200} height={900} alt="" fetchPriority="high" decoding="async" /></div>
        <div className="mls-mentorship-frame mlsm-full-hero-inner">
          <div className="mlsm-hero-copy">
            <p className="mlsm-kicker">MLS Mentoring</p>
            <h1 id="mentorship-heading">Grow with<br />intention<span>.</span></h1>
            <p className="mlsm-hero-description">Personalized mentoring for aspiring and practicing ASL/English interpreters. Build skills, strengthen judgment, and grow with a plan.</p>
            <div className="mlsm-hero-actions">
              <ExternalBooking href={discoveryUrl} className="mlsm-hero-button">Book a free consultation</ExternalBooking>
              <Link className="mlsm-hero-secondary" to="#services">Explore services <ChevronDown size={17} aria-hidden="true" /></Link>
            </div>
            <div className="mlsm-hero-meta"><span><Video size={17} aria-hidden="true" /> Virtual, one-on-one</span>{showLaunchDate && <span><CalendarDays size={17} aria-hidden="true" /> Launches January 1, 2027</span>}</div>
          </div>
        </div>
      </section>
      <section className="mlsm-paths" aria-label="Choose a mentoring pathway">
        <div className="mls-mentorship-frame mlsm-path-grid">
          <Link to="#services"><MessageCircle size={23} aria-hidden="true" /><strong>Flexible Sessions</strong><ArrowRight size={17} aria-hidden="true" /></Link>
          <Link to="#programs"><Sprout size={23} aria-hidden="true" /><strong>Structured Programs</strong><ArrowRight size={17} aria-hidden="true" /></Link>
          <Link to="#mentors"><Video size={23} aria-hidden="true" /><strong>Meet Your Mentor</strong><ArrowRight size={17} aria-hidden="true" /></Link>
          <Link to="#accessibility"><BookOpen size={23} aria-hidden="true" /><strong>Financial Assistance</strong><ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
      <section id="focus" className="mlsm-section" aria-labelledby="focus-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><h2 className="mls-premium-heading" id="focus-heading">Areas of development</h2></div><p>Build a plan around the areas that matter most to you.</p></div>
          <div className="mlsm-focus-grid">{focusAreas.map((item, index) => { const Icon = [Video, CircleCheck, BriefcaseBusiness][index]; return <article key={item.title}><div className="mlsm-focus-icon"><Icon size={27} aria-hidden="true" /></div><h3>{item.title}</h3><ul className="mlsm-focus-points">{item.points.map(point => <li key={point}><Check size={16} aria-hidden="true" />{point}</li>)}</ul></article>; })}</div>
          <div className="mlsm-who"><h3>Who we work with</h3><ul>{["Interpreting students", "Recent ITP/IPP graduates", "Practicing interpreters", "Interpreters returning to the profession"].map(item => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul></div>
        </div>
      </section>
      <section id="services" className="mlsm-section" aria-labelledby="services-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><h2 id="services-heading" className="mls-premium-heading">Flexible mentoring services</h2></div><p>Focused support for a specific goal or challenge. No ongoing commitment.</p></div>
          <div className="mlsm-discovery">
            <div className="mlsm-service-icon"><CalendarDays size={23} aria-hidden="true" /></div>
            <div><h3>Discovery Consultation</h3><p>An introductory conversation about your goals and fit, not a full mentoring session.</p></div>
            <div className="mlsm-discovery-action"><span><strong>Free</strong> · 20 minutes</span><ExternalBooking href={discoveryUrl} className="mls-premium-secondary">Book discovery</ExternalBooking></div>
          </div>
          <div className="mlsm-service-grid">
            {standalone.map(({ id, icon: Icon, name, meta, from, photo, description }) => <article className="mlsm-service-card" key={id}>
              <div className="mlsm-service-visual" data-service={id}><img src={photo} alt="" loading="lazy" decoding="async" /><span className="mlsm-service-icon"><Icon size={24} aria-hidden="true" /></span></div>
              <p className="mlsm-service-meta">{id === "analysis" ? "Asynchronous · " : "Live virtual · "}{meta}</p><h3>{name}</h3><p className="mlsm-service-copy">{description}</p>
              <div className="mlsm-service-bottom"><span><small>From</small> <strong>{money(from)}</strong></span><Link className="mls-premium-secondary" to="#pricing" onClick={() => setService(id)}>{id === "analysis" ? "Request" : "Choose & book"} <ArrowRight size={16} aria-hidden="true" /></Link></div>
            </article>)}
          </div>
          <div id="pricing" className="mlsm-pricing">
            <div className="mlsm-pricing-header"><div><h2 className="mls-premium-heading">Book a standalone service</h2></div><p>Three rates, the same service quality. Choose your tier on the honor system.</p></div>
            <div className="mlsm-selector">
              <div className="mlsm-selector-service">
                <div className="mlsm-selector-section-heading"><span className="mlsm-step-icon"><CalendarDays size={21} aria-hidden="true" /></span><h3>Select your service</h3></div>
                <label className="sr-only" htmlFor="mlsm-service-choice">Service</label>
                <select id="mlsm-service-choice" value={service} onChange={e => setService(e.target.value)}>{standalone.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select>
                {service === "individual" ? <fieldset className="mlsm-duration"><legend>Session length</legend><div>{[30, 60, 90].map(value => <label key={value} data-selected={value === duration}><input type="radio" name="session-duration" checked={duration === value} onChange={() => setDuration(value)} /><span>{value} min</span></label>)}</div></fieldset> : <p className="mlsm-duration-note"><Clock size={17} aria-hidden="true" />{active.meta}</p>}
                <div className="mlsm-service-summary"><div className="mlsm-service-summary-icon"><active.icon size={24} aria-hidden="true" /></div><p>{active.description}</p></div>
                <p className="mlsm-small">All prices are in USD. Paid standalone services are paid in full at booking. Applicable terms and taxes are disclosed before payment.</p>
                <Link className="mls-premium-secondary" to="#accessibility">Need financial assistance? <ArrowRight size={15} aria-hidden="true" /></Link>
              </div>
              <div className="mlsm-selector-pay">
                <div className="mlsm-selector-section-heading"><span className="mlsm-step-icon"><Check size={21} aria-hidden="true" /></span><h3>Choose your rate</h3></div>
                <TierOptions selected={tier} onChange={setTier} name="standalone-tier" prices={rates.prices} />
                <div className="mlsm-selector-total" aria-live="polite"><span>{tiers[tier].name} rate<small>{service === "individual" ? duration + "-minute session" : active.name}</small></span><strong>{money(rates.prices[tier])}</strong></div>
                {service === "analysis" ? <a className="mls-premium-button mlsm-wide-button" href={analysisRequest}>Request analysis <ArrowRight size={17} aria-hidden="true" /></a> : <ExternalBooking href={rates.links[tier]} className="mls-premium-button mlsm-wide-button">Book session &amp; pay</ExternalBooking>}
                <p className="mlsm-small mlsm-selector-note">{service === "analysis" ? "MLS will provide secure upload and payment instructions. Do not send footage by email." : "Continue to Google Calendar to select your time and complete payment."}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="programs" className="mlsm-section mlsm-soft" aria-labelledby="programs-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><h2 id="programs-heading" className="mls-premium-heading">Compare structured programs</h2></div><p>Two 12-week pathways with a personalized plan and consistent support.</p></div>
          <div className="mlsm-program-controls">
            <label>Pricing tier<select value={programTier} onChange={e => setProgramTier(Number(e.target.value))}>{tiers.map((item, index) => <option key={item.name} value={index}>{item.name}</option>)}</select></label>
            <label>Payment option<select value={payment} onChange={e => setPayment(e.target.value)}><option value="regular">Regular program total</option><option value="full">Pay in full · 10% off</option><option value="installments">Three installments · 5% off</option><option value="session">Per session · regular rate</option></select></label>
          </div>
          <div className="mlsm-program-grid">
            {programs.map(({ name, icon: Icon, copy, prices, support, extra }, index) => {
              const full = prices[programTier];
              const totalCents = Math.round(full * 100 * (payment === "full" ? .90 : payment === "installments" ? .95 : 1));
              const paymentCount = payment === "installments" ? 3 : payment === "session" ? (index ? 12 : 6) : 1;
              const amount = Math.round(totalCents / paymentCount) / 100;
              const total = totalCents / 100;
              const suffix = payment === "installments" ? "/ installment" : payment === "session" ? "/ session" : "/ program";
              return <article className="mlsm-program" key={name} data-program={index ? "elevate" : "growth"}>
                <div className="mlsm-program-heading"><div className="mlsm-program-top"><Icon size={27} aria-hidden="true" /></div><div><h3>{name}</h3><p className="mlsm-program-copy">{copy}</p></div></div>
                <ProgramCadence weekly={Boolean(index)} />
                <div className="mlsm-program-price" aria-live="polite"><strong>{money(amount)}</strong><span>{suffix}</span>{payment === "full" && <del>{money(full)}</del>}</div>
                <p className="mlsm-program-rate">{tiers[programTier].name} rate{payment === "full" ? " · 10% savings" : payment === "installments" ? ` · 5% savings · ${money(total)} total` : payment === "session" ? ` · ${money(total)} total` : ""}{paymentCount > 1 && " · final payment adjusted for rounding"}</p>
                <ul className="mlsm-checklist"><li><Check size={18} aria-hidden="true" />60-minute live sessions</li><li><Check size={18} aria-hidden="true" />Between-session support: {support}</li><li><Check size={18} aria-hidden="true" />{extra}</li></ul>
                <Link className={index ? "mls-premium-button mlsm-wide-button" : "mlsm-outline-button"} to={interestPath(name)} aria-label={"Express interest in " + name}>Express Interest <ArrowRight size={17} aria-hidden="true" /></Link>
              </article>;
            })}
          </div>
          <div className="mlsm-included"><h3>Included in Both Programs</h3><ul className="mlsm-checklist">{commonBenefits.map((benefit, index) => { const Icon = [CalendarDays, MessageCircle, BookOpen, CircleCheck][index]; return <li key={benefit}><span className="mlsm-benefit-icon"><Icon size={25} aria-hidden="true" /></span>{benefit}</li>; })}</ul></div>
          <p className="mlsm-small mlsm-program-note">Enrollment is subject to eligibility, fit and availability. Program savings apply to eligible payment arrangements agreed before the program begins.</p>
        </div>
      </section>
      <section className="mlsm-section mlsm-steps-section" id="how-it-works" aria-labelledby="how-heading">
        <div className="mls-mentorship-frame">
          <div className="mlsm-intro"><div><h2 className="mls-premium-heading" id="how-heading">How mentoring works</h2></div><p>Choose your path and see what happens next.</p></div>
          <div className="mlsm-workflow-grid">
            <article className="mlsm-workflow">
              <div className="mlsm-workflow-heading"><MessageCircle size={23} aria-hidden="true" /><h3>Standalone live sessions</h3></div>
              <ol className="mlsm-flow-list">
                <li><div className="mlsm-flow-icon"><BookOpen size={21} aria-hidden="true" /></div><div><strong>Choose your service</strong><p>Select the session length and rate.</p></div></li>
                <li><div className="mlsm-flow-icon"><CalendarDays size={21} aria-hidden="true" /></div><div><strong>Book and pay</strong><p>Pick your time on Google Calendar.</p></div></li>
                <li><div className="mlsm-flow-icon"><Video size={21} aria-hidden="true" /></div><div><strong>Meet virtually</strong><p>Receive a confirmation and meeting link.</p></div></li>
              </ol>
              <Link className="mls-premium-secondary" to="#pricing">Choose a session <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
            <article className="mlsm-workflow mlsm-workflow-structured">
              <div className="mlsm-workflow-heading"><Sprout size={23} aria-hidden="true" /><h3>Growth &amp; Elevate</h3></div>
              <ol className="mlsm-flow-list">
                <li><div className="mlsm-flow-icon"><MessageCircle size={21} aria-hidden="true" /></div><div><strong>Submit your interest form</strong><p>Tell us about your goals and preferred program.</p></div></li>
                <li><div className="mlsm-flow-icon"><CircleCheck size={21} aria-hidden="true" /></div><div><strong>Discovery &amp; fit review</strong><p>Meet for a free consultation to discuss your goals and availability.</p></div></li>
                <li><div className="mlsm-flow-icon"><TrendingUp size={21} aria-hidden="true" /></div><div><strong>Enroll and get started</strong><p>Complete your agreement and onboarding if accepted.</p></div></li>
              </ol>
              <Link to={interestPath()} className="mls-premium-secondary">Submit interest <ArrowRight size={16} aria-hidden="true" /></Link>
            </article>
          </div>
        </div>
      </section>
      <section id="mentors" className="mlsm-section mlsm-mentor-section" aria-labelledby="mentors-heading">
        <div className="mls-mentorship-frame mlsm-mentors-layout">
          <div className="mlsm-mentor-grid">
            {mentors.map(mentor => <article className="mlsm-mentor-card" key={mentor.profile}>
              <div className="mlsm-portrait-wrap"><span className="mlsm-mentor-initials" aria-hidden="true">{mentor.photo ? <img src={mentor.photo} alt="" loading="lazy" decoding="async" /> : mentor.initials}</span></div>
              <div className="mlsm-mentor-content"><h2 id="mentors-heading" className="mls-premium-heading">Meet Your Mentor</h2><h3>{mentor.name}</h3><p className="mlsm-mentor-role">{mentor.role}</p>
              <p className="mlsm-mentor-summary">{mentor.summary}</p>
              <Link to={mentor.profile} className="mls-premium-secondary">View mentor profile <ArrowRight size={17} aria-hidden="true" /></Link></div>
            </article>)}
          </div>
        </div>
      </section>
      <section id="accessibility" className="mlsm-section mlsm-soft" aria-labelledby="access-heading">
        <div className="mls-mentorship-frame mlsm-access-grid">
          <div><h2 id="access-heading" className="mls-premium-heading">Financial accessibility</h2><p>Sliding-scale rates across paid services. Flexible payment options for both structured programs.</p><a className="mls-premium-secondary" href={emailLink("MLS Mentoring – Financial assistance", "Hello MLS,\n\nI would like information about need-based financial assistance and the secure application process.\n\nThank you.")}>Ask about scholarships <ArrowRight size={16} aria-hidden="true" /></a></div>
          <div className="mlsm-access-cards"><article><div className="mlsm-access-icon"><BookOpen size={25} aria-hidden="true" /></div><h3>Scholarships &amp; pro bono</h3><div className="mlsm-access-stats"><span><strong>25%</strong><small>off Access</small></span><span><strong>50%</strong><small>off Access</small></span><span><strong>Full</strong><small>when available</small></span></div><p>Need-based support when the Access Rate is unaffordable. Separate application and financial verification required; awards depend on funding and capacity.</p></article><article><div className="mlsm-access-icon"><MessageCircle size={25} aria-hidden="true" /></div><h3>MLS Referral Rewards</h3><div className="mlsm-access-stats"><span><strong>$5</strong><small>Standalone</small></span><span><strong>$10</strong><small>Growth</small></span><span><strong>$20</strong><small>Elevate</small></span></div><p>Eligible new mentees save. Current and former mentees may earn credits after a qualifying paid referral. Referral terms and discount-combination limits apply.</p></article></div>
        </div>
      </section>
      <section className="mlsm-section" aria-labelledby="faq-heading">
        <div className="mls-mentorship-frame mlsm-faq-grid">
          <div><h2 id="faq-heading" className="mls-premium-heading">Frequently asked questions</h2><p className="mlsm-faq-intro">More questions? <a href={emailLink("MLS Mentoring – Question", "Hello MLS,\n\n")}>Contact MLS.</a></p></div>
          <div className="mlsm-faq">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
        </div>
      </section>
      <section id="get-started" className="mlsm-enrollment" aria-labelledby="enrollment-heading">
        <div className="mls-mentorship-frame mlsm-enrollment-grid">
          <div><h2 id="enrollment-heading">Let's find the right path for you.</h2><p>Start with a free 20-minute consultation. For Growth or Elevate, we’ll discuss goals, fit and availability before enrollment or payment.</p><ExternalBooking href={discoveryUrl} className="mlsm-hero-button">Book a free consultation</ExternalBooking></div>
          <div className="mlsm-enrollment-steps"><h3>Already know what you need?</h3><p>Book a live session directly or request secure recorded analysis.</p><Link className="mlsm-hero-secondary" to="#pricing">Explore standalone services <ArrowRight size={16} aria-hidden="true" /></Link></div>
        </div>
      </section>
    </div>
  );
}
