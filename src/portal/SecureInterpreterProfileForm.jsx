import { ChoiceChecklist, ChoiceSelect, ChoiceRadio, STATE_OPTIONS, TRAVEL_OPTIONS, WEEKLY_OPTIONS } from "./ChoiceControls";
import { Loader2, LockKeyhole, Save } from "lucide-react";
import { CREDENTIAL_OPTIONS, MODALITY_OPTIONS, SETTING_OPTIONS, EXPERIENCE_OPTIONS } from "./forms";
import { Field, INPUT, cx } from "./ui";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Section({ title, text, children }) {
  return <section className="rounded-[1.5rem] border border-slate-200 bg-slate-50/60 p-5"><h3 className="text-lg font-black text-slate-950">{title}</h3>{text && <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>}<div className="mt-5 grid gap-4 md:grid-cols-2">{children}</div></section>;
}

export default function SecureInterpreterProfileForm({ draft, setDraft, submit, saving, admin = false }) {
  const set = (name) => (event) => setDraft({ ...draft, [name]: event.target.value });
  return <form onSubmit={submit} className="space-y-6">
    <Section title="Contact and location">
      <Field name="First name" required><input className={INPUT} required value={draft.first_name || ""} onChange={set("first_name")} /></Field>
      <Field name="Last name" required><input className={INPUT} required value={draft.last_name || ""} onChange={set("last_name")} /></Field>
      <Field name="Email"><input className={INPUT} type="email" disabled={!admin} value={draft.email || ""} onChange={set("email")} /></Field>
      <Field name="Phone"><input className={INPUT} value={draft.phone || ""} onChange={set("phone")} /></Field>
      <Field name="Preferred contact" group><ChoiceRadio label="Preferred contact" options={["Email", "Phone", "Text"]} value={draft.preferred_contact_method || "Email"} onChange={(value) => setDraft((current) => ({ ...current, preferred_contact_method: value }))} /></Field>
      <Field name="Current location"><input className={INPUT} value={draft.current_location || ""} onChange={set("current_location")} placeholder="City, state or region" /></Field>
      <Field name="Address" className="md:col-span-2"><input className={INPUT} value={draft.address_line_1 || ""} onChange={set("address_line_1")} /></Field>
      <Field name="Address line 2" className="md:col-span-2"><input className={INPUT} value={draft.address_line_2 || ""} onChange={set("address_line_2")} /></Field>
      <Field name="City"><input className={INPUT} value={draft.city || ""} onChange={set("city")} /></Field>
      <Field name="State" group><ChoiceSelect label="State" value={draft.state || ""} options={STATE_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, state: value }))} /></Field>
      <Field name="Postal code"><input className={INPUT} value={draft.postal_code || ""} onChange={set("postal_code")} /></Field>
      <Field name="Country" group><ChoiceSelect label="Country" value={draft.country || "United States"} options={["United States", "Canada", "Mexico", "Dominican Republic", "United Kingdom"]} onChange={(value) => setDraft((current) => ({ ...current, country: value }))} /></Field>
    </Section>

    <Section title="Qualifications and practice">
      <Field name="Years of experience"><select className={INPUT} value={draft.years_experience || ""} onChange={set("years_experience")}><option value="">Choose</option>{EXPERIENCE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></Field>
      <Field name="Education / ITP"><input className={INPUT} value={draft.education_itp || ""} onChange={set("education_itp")} /></Field>
      <Field name="Credentials" className="md:col-span-2" group><ChoiceChecklist label="Credentials" options={CREDENTIAL_OPTIONS} value={draft.credentials} onChange={(value) => setDraft((current) => ({ ...current, credentials: value }))} /></Field>
      <Field name="State license" group><ChoiceSelect label="State license" value={draft.state_license || ""} options={["Yes", "No", "In progress", "Not applicable"]} onChange={(value) => setDraft((current) => ({ ...current, state_license: value }))} /></Field>
      <Field name="License details"><input className={INPUT} value={draft.state_license_details || ""} onChange={set("state_license_details")} /></Field>
      <Field name="Modalities" className="md:col-span-2" group><ChoiceChecklist label="Modalities" options={MODALITY_OPTIONS} value={draft.modalities} onChange={(value) => setDraft((current) => ({ ...current, modalities: value }))} /></Field>
      <Field name="Areas of experience" className="md:col-span-2" group><ChoiceChecklist label="Areas of experience" options={SETTING_OPTIONS} value={draft.areas_of_experience} onChange={(value) => setDraft((current) => ({ ...current, areas_of_experience: value }))} /></Field>
      <Field name="Situations successfully navigated" className="md:col-span-2"><textarea className={cx(INPUT, "min-h-28")} value={draft.situations_successfully_navigated || ""} onChange={set("situations_successfully_navigated")} /></Field>
      <Field name="Challenging situation description" className="md:col-span-2"><textarea className={cx(INPUT, "min-h-32")} value={draft.challenging_situation_description || ""} onChange={set("challenging_situation_description")} /></Field>
    </Section>

    <Section title="Work preferences and readiness">
      <Field name="Assignment preference"><select className={INPUT} value={draft.assignment_type_preference || ""} onChange={set("assignment_type_preference")}><option value="">Choose</option><option>On-site</option><option>VRI</option><option>Both</option></select></Field>
      <Field name="Willing to travel"><select className={INPUT} value={draft.willing_to_travel || ""} onChange={set("willing_to_travel")}><option value="">Choose</option><option>Yes</option><option>No</option><option>Limited</option></select></Field>
      <Field name="Travel radius" group><ChoiceSelect label="Travel radius" value={draft.travel_radius || ""} options={TRAVEL_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, travel_radius: value }))} /></Field>
      <Field name="VRI readiness"><select className={INPUT} value={draft.technical_readiness_confirmed || ""} onChange={set("technical_readiness_confirmed")}><option value="">Choose</option><option>Confirmed</option><option>Needs review</option><option>Not available</option></select></Field>
      <Field name="Professional liability insurance"><select className={INPUT} value={draft.professional_liability_insurance || ""} onChange={set("professional_liability_insurance")}><option value="">Choose</option><option>Current</option><option>Pending</option><option>Not currently held</option></select></Field>
      <Field name="Standard-rate acknowledgment"><select className={INPUT} value={draft.comfortable_with_rates || ""} onChange={set("comfortable_with_rates")}><option value="">Choose</option><option>Yes</option><option>No</option><option>Needs discussion</option></select></Field>
    </Section>

    <Section title="Weekly availability">
      {DAYS.map((day) => <Field key={day} name={day} group><ChoiceChecklist label={day} options={WEEKLY_OPTIONS} value={draft[`availability_${day.toLowerCase()}`]} exclusive={["Unavailable"]} custom={false} onChange={(value) => setDraft((current) => ({ ...current, [`availability_${day.toLowerCase()}`]: value }))} /></Field>)}
    </Section>

    <section className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-5"><div className="flex items-start gap-3"><LockKeyhole className="mt-0.5 shrink-0 text-amber-700" size={18} /><div><p className="font-black text-amber-950">Contracted rates</p><p className="mt-1 text-xs leading-5 text-amber-800">Rates can only be changed by MLS because changes require review and renegotiation of contract terms.</p></div></div><div className="mt-4 grid gap-4 md:grid-cols-2"><Field name="On-site rate"><input className={INPUT} disabled={!admin} value={draft.onsite_rate || ""} onChange={set("onsite_rate")} placeholder="Not set" /></Field><Field name="VRI rate"><input className={INPUT} disabled={!admin} value={draft.vri_rate || ""} onChange={set("vri_rate")} placeholder="Not set" /></Field></div></section>

    {admin && <Section title="MLS controls"><Field name="Roster status"><select className={INPUT} value={draft.roster_status || "pending_profile"} onChange={set("roster_status")}><option value="pending_profile">Pending profile</option><option value="pending_documents">Pending documents</option><option value="pending_screening">Pending screening</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="removed">Removed</option></select></Field><Field name="Admin notes" className="md:col-span-2"><textarea className={cx(INPUT, "min-h-28")} value={draft.admin_notes || ""} onChange={set("admin_notes")} /></Field></Section>}

    <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-3 text-sm font-black text-white disabled:opacity-60">{saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}Save changes</button>
  </form>;
}
