import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Clipboard, Mail, Search, ShieldCheck, BookOpen, Users, MapPin, Video, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import { directoryResources } from "../content/resourcePages";

const email = "m.stubbs@miqueaslanguagesolutions.com";
const bookingItems = [
  "Date, start and end time, and time zone",
  "Service setting, location or virtual platform",
  "Participant communication preferences and access needs",
  "Number of participants, speakers and concurrent sessions",
  "Agenda, terminology and preparation materials",
  "Specialist, Deaf interpreter or team needs to discuss",
  "On-site contact, arrival instructions or technology setup",
  "Quote, cancellation terms and written confirmation",
];

function CopyButton({ value }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Copy the text manually from the draft below.");
    }
  }
  return <div className="rh-copy-control"><button type="button" className="rh-button rh-secondary" onClick={copy}><Clipboard size={17} aria-hidden="true" /> Copy draft</button><span role="status">{status}</span></div>;
}

function BookingChecklist() {
  const [checked, setChecked] = useState([]);
  return <>
    <h2>Assignment preparation checklist</h2>
    <p>Check off what you have. You can still start a request before all the details are available.</p>
    <div className="rh-booking-workspace"><div className="rh-booking-progress"><div className="rh-progress-ring" style={{"--rh-progress": (checked.length / bookingItems.length * 100) + "%"}} aria-hidden="true"><div><strong>{checked.length}/{bookingItems.length}</strong><span>ready</span></div></div><div className="rh-progress-label"><strong>{checked.length} of {bookingItems.length} ready</strong><button type="button" className="rh-text-button" onClick={() => setChecked([])}>Reset</button></div><progress value={checked.length} max={bookingItems.length} aria-label="Checklist completion" /></div>
    <div className="rh-checklist">{bookingItems.map((text, index) => <label key={text} className="rh-check-item"><input type="checkbox" checked={checked.includes(index)} onChange={event => setChecked(prev => event.target.checked ? [...prev, index] : prev.filter(n => n !== index))} /><span>{text}</span></label>)}</div></div>
    <Link className="rh-button rh-primary" to="/contact#request-form">Request services <ArrowRight size={17} aria-hidden="true" /></Link>
    <p className="rh-note">Your checklist stays on this page and is not submitted to MLS.</p>
  </>;
}

const settings = ["Healthcare appointment", "Workplace meeting", "Job interview", "School or educational meeting", "Public event or program", "Other appointment or interaction"];
const options = ["In-person ASL interpreting", "Video remote ASL interpreting, if effective", "A Deaf interpreter / Deaf–hearing interpreting team", "Tactile interpreting", "Close-vision interpreting", "Live captioning (CART)", "Assistive listening support", "Written communication for brief exchanges", "Discuss my communication preferences before deciding"];
function OptionSelect({ label, options: choices, value, onChange }) {
  return <label className="rh-field"><span>{label}</span><select value={value} onChange={e => onChange(e.target.value)}>{choices.map(choice => <option key={choice}>{choice}</option>)}</select></label>;
}
function Draft({ title, value, children }) {
  return <div className="rh-draft"><label className="rh-field"><span>{title}</span><textarea readOnly rows={9} value={value} /></label><div className="rh-actions"><CopyButton value={value} />{children}</div></div>;
}
function AccessBuilder() {
  const [setting, setSetting] = useState(settings[0]);
  const [preference, setPreference] = useState(options[0]);
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const dateText = date ? " on " + date : "";
  const draft = `Hello,\n\nI'm writing to request communication access for my upcoming ${setting.toLowerCase()}${dateText}. The communication support I would prefer is: ${preference}.\n${notes.trim() ? "\nAdditional access details: " + notes.trim() + "\n" : ""}\nPlease let me know how you can arrange effective communication access and confirm the arrangements before the appointment or event. If you need to discuss alternatives, please contact me directly in an accessible format.\n\nThank you.`;
  return <>
    <h2>Create your accommodation request</h2><p>Choose your situation and preferences, then copy the draft into a message to the organization arranging the service.</p>
    <div className="rh-builder-grid"><div className="rh-fields"><OptionSelect label="Situation" options={settings} value={setting} onChange={setSetting} /><OptionSelect label="Preferred communication support" options={options} value={preference} onChange={setPreference} /><label className="rh-field"><span>Date (optional)</span><input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><label className="rh-field"><span>Additional access details (optional)</span><textarea rows={2} maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} placeholder="For example, seating, sightlines or preferred contact method" /></label></div>
    <Draft title="Your message" value={draft} /></div>
    <p className="rh-note">This tool does not send or store your information. Avoid including confidential records or medical details.</p>
  </>;
}

function ResourceDirectory() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All resources");
  const categories = ["All resources", ...new Set(directoryResources.map(r => r.category))];
  const results = directoryResources.filter(r => (category === categories[0] || r.category === category) && [r.title,r.description,r.category].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    <h2>Explore the resource directory</h2><p>Find information directly from public agencies, professional associations and community organizations.</p>
    <div className="rh-fields"><label className="rh-field"><span>Search resources</span><div className="rh-search"><Search size={18} aria-hidden="true" /><input type="search" placeholder="Topic or organization" value={search} onChange={e => setSearch(e.target.value)} /></div></label><OptionSelect label="Category" options={categories} value={category} onChange={setCategory} /></div>
    <div className="rh-directory-categories" aria-label="Browse resource topics">{categories.slice(1).map((name,index)=>{const Icon=[ShieldCheck,BookOpen,Users,MapPin][index]||BookOpen;return <button type="button" key={name} aria-pressed={category === name} onClick={()=>setCategory(category===name?categories[0]:name)}><Icon size={22} strokeWidth={1.6} aria-hidden="true"/><span>{name}</span><strong>{directoryResources.filter(r=>r.category===name).length}</strong></button>})}</div>
    <p role="status" className="rh-note">{results.length} {results.length === 1 ? "resource" : "resources"}</p>
    <div className="rh-directory-groups">{categories.slice(1).filter(name=>results.some(r=>r.category===name)).map(name=><section key={name}><h3>{name}</h3><div className="rh-directory">{results.filter(r=>r.category===name).map(r => <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer" className="rh-directory-link"><div><strong>{r.title}</strong><p>{r.description}</p></div><ArrowUpRight size={20} aria-label="Opens in a new tab" /></a>)}</div></section>)}</div>
    {!results.length && <p>No matching resources. <button type="button" className="rh-text-button" onClick={() => { setSearch(""); setCategory(categories[0]); }}>Clear filters</button></p>}
  </>;
}

const feedbackTypes = ["Positive feedback", "Communication access concern", "Interpreter preference", "Service or scheduling concern", "Formal complaint", "Other feedback"];
function FeedbackBuilder() {
  const [type, setType] = useState(feedbackTypes[0]);
  const [format, setFormat] = useState("Written English");
  const [details, setDetails] = useState("");
  const [date, setDate] = useState("");
  const draft = `Hello MLS,\n\nI'd like to share feedback about: ${type.toLowerCase()}.${date ? "\nAssignment date: " + date : ""}\n\n${format === "Written English" ? details.trim() || "[Add any details you would like MLS to know.]" : "Please contact me to arrange an accessible, secure way to share my feedback in my preferred format: " + format + "." + (details.trim() ? "\n" + details.trim() : "")}\n\nThank you.`;
  return <>
    <h2>Prepare your feedback</h2><p>Review your message before you open your email application. For an ASL video or another accessible format, ask MLS to arrange a secure way to share it.</p>
    <div className="rh-builder-grid"><div className="rh-fields"><OptionSelect label="What would you like to share?" options={feedbackTypes} value={type} onChange={setType} /><fieldset className="rh-field"><legend>Preferred feedback format</legend>{["Written English", "ASL video", "Another accessible format"].map(choice => <label className="rh-radio" key={choice}><input type="radio" name="feedback-format" checked={format === choice} onChange={() => setFormat(choice)} />{choice}</label>)}</fieldset><label className="rh-field"><span>Assignment date (optional)</span><input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><label className="rh-field"><span>Brief details (optional)</span><textarea rows={3} maxLength={1000} value={details} onChange={e => setDetails(e.target.value)} placeholder="Share only what is necessary." /></label></div>
    <Draft title="Your feedback email" value={draft}><a className="rh-button rh-primary" href={`mailto:${email}?subject=${encodeURIComponent("MLS feedback: " + type)}&body=${encodeURIComponent(draft)}`}><Mail size={17} aria-hidden="true" /> Open email draft</a></Draft></div>
    <p className="rh-note">Nothing is sent automatically. Send the email yourself, or contact <a href={"mailto:" + email}>MLS directly</a>. For an active assignment, call <a href="tel:+13213798010">(321) 379-8010</a>.</p>
  </>;
}
const tools = { booking: BookingChecklist, access: AccessBuilder, directory: ResourceDirectory, feedback: FeedbackBuilder };
export function ResourceTool({ type }) {
  const Tool = tools[type];
  return Tool ? <section id="resource-tool" className="rh-tool"><Tool /></section> : null;
}
export function PricingOverview() {
  const minimums=[["In-person","2",Briefcase],["Remote option","1",Video]];
  const cancellations=[["More than 72 hours","0%","0"],["24–72 hours","50%","50"],["Less than 24 hours or no-show","100%","100"]];
  return <section className="rh-pricing rh-pricing-dashboard" aria-label="MLS booking and cancellation charges">
    <div className="rh-minimum-panel"><h2>Minimum booking periods</h2><div className="rh-minimums">{minimums.map(([name,hours,Icon]) => <div key={name}><Icon size={24} strokeWidth={1.65} aria-hidden="true"/><span>{name}</span><strong>{hours}<small> {hours === "1" ? "hour" : "hours"}</small></strong><div className="rh-minimum-bar" aria-hidden="true"><span style={{width: Number(hours)/2*100+"%"}}/></div></div>)}</div><p className="rh-note">Standard minimums per interpreter. MLS confirms the reserved duration and applicable minimum in writing.</p></div>
    <div className="rh-cancellation-panel"><h2>When plans change.</h2><p>Standard cancellation charges by notice before the scheduled start time.</p><div className="rh-cancel">{cancellations.map(([label,amount,fill]) => <div key={label}><div className="rh-cancel-label"><span>{label}</span><strong>{amount}</strong></div><div className="rh-meter" aria-hidden="true"><span style={{width: fill+"%"}} /></div></div>)}</div></div>
    <p className="rh-note rh-pricing-terms"><Check size={16} aria-hidden="true" /> Agreement minimum-charge and deposit terms still apply. Review the confirmed terms and <Link to="/policies/clients">client policies</Link> for exceptions and additional charges.</p>
  </section>;
}
