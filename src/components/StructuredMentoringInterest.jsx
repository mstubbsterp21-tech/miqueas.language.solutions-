import PhoneInput from "./PhoneInput";
import { US_TIME_ZONES } from "../portal/timezones";
import { useState } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";

const programs = ["MLS Growth", "MLS Elevate"];
const tiers = ["Access", "Standard", "Sustainer"];
const payments = { regular: "Discuss payment options", full: "Pay in full", installments: "Three installments", session: "Per session" };
const statuses = ["Interpreting student", "Recent ITP/IPP graduate", "Working interpreter", "Returning to the interpreting profession", "Other / Exploring interpreting"];
const areas = ["ASL expressive and receptive skills", "English-to-ASL interpreting", "ASL-to-English interpreting", "Processing and message equivalence", "Ethical decision-making", "Certification preparation", "Professional confidence", "Business and career development", "Other"];
const credentials = ["NIC (RID)", "CDI (RID)", "BEI", "EIPA", "None", "Other"];
const discoveryUrl = "https://calendar.app.google/ED3oRBrh6dwBoKMj6";

export default function StructuredMentoringInterest({ program, setProgram, tier, setTier, payment, setPayment }) {
  const [days, setDays] = useState([]);
  const [times, setTimes] = useState([]);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [selectedCredentials, setSelectedCredentials] = useState([]);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const toggleArea = (item) => setSelectedAreas(prev => prev.includes(item) ? prev.filter(x => x !== item) : prev.length < 3 ? [...prev, item] : prev);
  const toggleCredential = item => setSelectedCredentials(prev => item === "None" ? (prev.includes(item) ? [] : ["None"]) : prev.includes(item) ? prev.filter(x => x !== item) : [...prev.filter(x => x !== "None"), item]);
  async function submit(event) {
    event.preventDefault();
    if (state === "sending" || state === "success") return;
    if (!selectedAreas.length) { setError("Choose at least one development area."); return; }
    if (!selectedCredentials.length) { setError("Select your credentials, or select None."); return; }
    if (!days.length || !times.length) { setError("Choose at least one available day and time."); return; }
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    payload.locationTimeZone = [payload.location, payload.timeZone].filter(Boolean).join(", ");
    delete payload.location; delete payload.timeZone;
    payload.schedulingNotes = ["Days: "+days.join(", "), "Times: "+times.join(", "), payload.schedulingNotes].filter(Boolean).join("; ");
    setState("sending"); setError("");
    try {
      const response = await fetch("/api/operations-v2?action=submitMenteeInterest", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, applicationType: "structured", program, pricingTier: tiers[tier], paymentPreference: payments[payment], certifications: selectedCredentials, developmentAreas: selectedAreas, acknowledgment: payload.acknowledgment === "on" })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.status !== "success") throw new Error(result.message || "We couldn't save your interest form. Please try again.");
      setState("success");
    } catch (err) { setState("idle"); setError(err.message || "We couldn't save your interest form. Please try again."); }
  }
  return (
    <section id="interest-form" className="mlsm-interest" aria-labelledby="mlsm-interest-heading">
      <div className="mlsm-interest-intro"><h1 id="mlsm-interest-heading">Mentorship Interest Form</h1><p>Interested in MLS Growth or MLS Elevate? Tell us about yourself and your goals. We'll review your application and follow up about fit, availability and a free discovery consultation.</p></div>
      {state === "success" ? <div className="mlsm-interest-success" role="status"><CircleCheck size={32} aria-hidden="true" /><h3>Thank you for your interest!</h3><p>Your form has been received. MLS will follow up regarding next steps. You can also schedule your free discovery consultation.</p><a className="mls-premium-button" href={discoveryUrl} target="_blank" rel="noopener noreferrer">Book discovery <ArrowRight size={16} /></a></div> :
      <form onSubmit={submit} className="mlsm-interest-form">
        <fieldset disabled={state === "sending"}>
          <legend>Program preferences</legend>
          <div className="mlsm-form-grid">
            <label>Program <span aria-hidden="true">*</span><select required name="program" value={program} onChange={e => setProgram(e.target.value)}><option value="">Select a program</option>{programs.map(p => <option key={p}>{p}</option>)}</select></label>
            <label>Pricing tier <span aria-hidden="true">*</span><select required value={tier} onChange={e => setTier(Number(e.target.value))}>{tiers.map((t,i) => <option key={t} value={i}>{t}</option>)}</select></label>
            <label>Preferred payment arrangement<select value={payment} onChange={e => setPayment(e.target.value)}>{Object.entries(payments).map(([key,label]) => <option key={key} value={key}>{label}{key === "full" ? " · 10% off" : key === "installments" ? " · 5% off" : key === "session" ? " · regular rate" : ""}</option>)}</select></label>
            <label>Interested in need-based financial assistance?<select name="financialAssistance" defaultValue="No"><option>No</option><option>Yes, please send more information</option><option>Not sure yet</option></select></label>
          </div>
        </fieldset>
        <fieldset disabled={state === "sending"}>
          <legend>About you</legend>
          <div className="mlsm-form-grid">
            <label>Full name <span aria-hidden="true">*</span><input name="fullName" autoComplete="name" required maxLength={160} /></label>
            <label>Email <span aria-hidden="true">*</span><input name="emailAddress" type="email" autoComplete="email" required maxLength={254} /></label>
            <label>Phone number (optional)<PhoneInput name="phoneNumber" type="tel" autoComplete="tel" maxLength={60} /></label>
            <label>Video Phone Number (optional)<PhoneInput name="videoPhoneNumber" video /></label>
            <label>Preferred method of contact<select name="preferredContact" defaultValue="Email">{["Email","Phone","Text","Video Phone"].map(method=><option key={method}>{method}</option>)}</select></label>
            <label>City and state / country <span aria-hidden="true">*</span><input name="location" placeholder="e.g. Miami, FL" autoComplete="address-level2" required maxLength={160} /></label><label>Time zone <span aria-hidden="true">*</span><select name="timeZone" required defaultValue=""><option value="">Select time zone</option>{US_TIME_ZONES.map(t=><option key={t.value}>{t.label}</option>)}<option>Outside US time zones</option></select></label>
            <label className="mlsm-form-span">Where are you in your interpreting journey? <span aria-hidden="true">*</span><select required name="interpreterStatus" defaultValue=""><option value="">Select your current stage</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
            <label className="mlsm-form-span">Tell us about your training and experience <span aria-hidden="true">*</span><textarea required name="educationExperience" rows={3} maxLength={3000} /></label>
          </div>
          <div className="mlsm-form-choice"><p className="mlsm-form-label" id="mlsm-credential-label">Credentials <span aria-hidden="true">*</span></p><div className="mlsm-form-options" role="group" aria-labelledby="mlsm-credential-label">{credentials.map(c => <label key={c}><input type="checkbox" checked={selectedCredentials.includes(c)} onChange={() => toggleCredential(c)} />{c}</label>)}</div>{selectedCredentials.includes("Other") && <label>Other credential <input name="otherCertification" required maxLength={350} /></label>}</div>
        </fieldset>
        <fieldset disabled={state === "sending"}>
          <legend>Your goals and availability</legend>
          <div className="mlsm-form-choice"><p className="mlsm-form-label" id="mlsm-development-label">Development areas <span aria-hidden="true">*</span> <small>(select up to three)</small></p><div className="mlsm-form-options" role="group" aria-labelledby="mlsm-development-label">{areas.map(a => <label key={a}><input type="checkbox" checked={selectedAreas.includes(a)} disabled={state === "sending" || (!selectedAreas.includes(a) && selectedAreas.length >= 3)} onChange={() => toggleArea(a)} />{a}</label>)}</div>{selectedAreas.includes("Other") && <label>Other development area <input name="otherDevelopmentArea" required maxLength={350} /></label>}</div>
          <div className="mlsm-form-grid">
            <label className="mlsm-form-span">What would you like to accomplish through mentoring? <span aria-hidden="true">*</span><textarea name="mentorshipGoals" required rows={4} maxLength={3000} /></label>
            <fieldset className="mlsm-form-span mls-public-choices"><legend>Typical available days *</legend><div className="mls-public-choice-grid">{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday","Flexible"].map(day=><label key={day}><input type="checkbox" checked={days.includes(day)} onChange={()=>setDays(d=>d.includes(day)?d.filter(x=>x!==day):day==="Flexible"?[day]:[...d.filter(x=>x!=="Flexible"),day])}/><span>{day}</span></label>)}</div></fieldset>
            <fieldset className="mlsm-form-span mls-public-choices"><legend>Typical available times *</legend><div className="mls-public-choice-grid">{["Morning","Afternoon","Evening","Flexible"].map(time=><label key={time}><input type="checkbox" checked={times.includes(time)} onChange={()=>setTimes(t=>t.includes(time)?t.filter(x=>x!==time):time==="Flexible"?[time]:[...t.filter(x=>x!=="Flexible"),time])}/><span>{time}</span></label>)}</div></fieldset>
            <label className="mlsm-form-span">Scheduling details (optional)<textarea name="schedulingNotes" rows={2} maxLength={400} placeholder="Share any specific hours or constraints." /></label>
            <label className="mlsm-form-span">Accessibility or communication preferences (optional)<textarea name="accessibilityNotes" rows={2} maxLength={450} /></label>
            <label className="mlsm-form-span">Were you referred by someone? (optional)<input name="referral" placeholder="Name of the person who referred you" maxLength={160} /></label>
          </div>
        </fieldset>
        <div className="mlsm-form-footer">
          <p className="mlsm-form-help">Submitting this form is free and does not enroll you, reserve a place, or authorize a payment. Recording consent and any financial verification are handled separately. Please don't include confidential client details or income documents.</p>
          <label className="mlsm-form-ack"><input type="checkbox" name="acknowledgment" required disabled={state === "sending"} /> <span>I understand and agree that MLS may contact me regarding my mentorship interest. <span aria-hidden="true">*</span></span></label>
          <div className="mlsm-form-honeypot" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
          {error && <p className="mlsm-form-error" role="alert">{error}</p>}
          <div className="mlsm-form-actions"><button className="mls-premium-button" type="submit" disabled={state === "sending"}>{state === "sending" ? "Submitting…" : "Submit interest form"} <ArrowRight size={17} aria-hidden="true" /></button><small>* Required fields</small></div>
        </div>
      </form>}
    </section>
  );
}
