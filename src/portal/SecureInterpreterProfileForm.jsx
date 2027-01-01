import { rosterLabel } from "./documentRecords";
import PhoneInput from "../components/PhoneInput";
import { ChoiceChecklist, ChoiceSelect, ChoiceRadio, STATE_OPTIONS, TRAVEL_OPTIONS } from "./ChoiceControls";
import { useState } from "react";
import { useSession } from "@clerk/clerk-react";
import { contactOptions, assignmentOptions, yesNoOptions, profileAvailabilityBlocks, normalizeProfileChoices } from "../lib/interpreterNetworkOptions.js";
import { Loader2, LockKeyhole, Save } from "lucide-react";
import { CREDENTIAL_OPTIONS, MODALITY_OPTIONS, SETTING_OPTIONS, EXPERIENCE_OPTIONS } from "./forms";
import { Field, INPUT, cx, pretty } from "./ui";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const matchingFields = new Set([
  "areas_of_experience", "assignment_type_preference", "availability_timezone", "city",
  "country", "credentials", "address_line_1", "address_line_2", "first_name",
  "last_name", "modalities", "phone", "postal_code",
  "preferred_contact_method", "state", "state_license", "state_license_details",
  "technical_readiness_confirmed", "travel_radius", "video_phone", "willing_to_travel",
  "years_experience",
  ...DAYS.map(day => `availability_${day.toLowerCase()}`),
]);

function Section({ title, text, children }) {
  return <section className="rounded-[1.5rem] border border-slate-200 bg-slate-50/60 p-5"><h3 className="text-lg font-black text-slate-950">{title}</h3>{text && <p className="mt-1 text-sm leading-6 text-slate-500">{text}</p>}<div className="mt-5 grid gap-4 md:grid-cols-2">{children}</div></section>;
}

export default function SecureInterpreterProfileForm({ draft, setDraft, submit, saving, admin = false }) {
  const { session } = useSession();
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState("");
  async function importApplication() {
    setImporting(true); setImportNotice("");
    try {
      const token = await session?.getToken();
      const response = await fetch("/api/operations-v2?action=interpreterNetworkPrefill", { method: "POST", headers: { Authorization: `Bearer ${token}`, ...(admin ? { "Content-Type": "application/json" } : {}) }, ...(admin ? { body: JSON.stringify({ interpreterId: draft.id }) } : {}) });
      const result = await response.json();
      if (!response.ok || result.error) throw new Error(result.error || "Unable to import your application.");
      if (!result.matched) { setImportNotice("No application matches this interpreter’s email."); return; }
      const matching = Object.fromEntries(Object.entries(result.prefill || {}).filter(([key]) => matchingFields.has(key)));
      setDraft(current => ({ ...matching, ...Object.fromEntries(Object.entries(current).filter(([, value]) => value != null && String(value).trim() !== "")) }));
      setImportNotice("Matching fields imported. Review the profile before saving.");
    } catch (error) { setImportNotice(error.message); } finally { setImporting(false); }
  }
  const set = (name) => (event) => setDraft({ ...draft, [name]: event.target.value });
  return <form onSubmit={submit} className="space-y-6">
    {(!admin || draft.id) && <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={importing || saving} onClick={importApplication} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-[#721100]">{importing ? "Importing…" : "Import missing application answers"}</button>{importNotice && <p role="status" className="text-sm text-slate-600">{importNotice}</p>}</div>}
    <Section title="Contact & Address">
      <Field name="First Name" required><input className={INPUT} required value={draft.first_name || ""} onChange={set("first_name")} /></Field>
      <Field name="Last Name" required><input className={INPUT} required value={draft.last_name || ""} onChange={set("last_name")} /></Field>
      <Field name="Email"><input className={INPUT} type="email" disabled={!admin} value={draft.email || ""} onChange={set("email")} /></Field>
      <Field name="Phone"><PhoneInput className={INPUT} value={draft.phone || ""} onChange={set("phone")} /></Field>
        <Field name="Video Phone Number (Optional)"><PhoneInput video className={INPUT} value={draft.video_phone || ""} onChange={set("video_phone")} /></Field>
      <Field name="Preferred Contact" group><ChoiceChecklist custom={false} label="Preferred contact" options={contactOptions} value={draft.preferred_contact_method || ""} onChange={(value) => setDraft((current) => ({ ...current, preferred_contact_method: value }))} /></Field>
      <Field name="Address Line 1"><input autoComplete="address-line1" className={INPUT} value={draft.address_line_1 || ""} onChange={set("address_line_1")} /></Field>
      <Field name="Address Line 2"><input autoComplete="address-line2" className={INPUT} value={draft.address_line_2 || ""} onChange={set("address_line_2")} /></Field>
      <Field name="City"><input className={INPUT} value={draft.city || ""} onChange={set("city")} /></Field>
      <Field name="State" group><ChoiceSelect label="State" value={draft.state || ""} options={STATE_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, state: value }))} /></Field>
      <Field name="Postal Code"><input className={INPUT} value={draft.postal_code || ""} onChange={set("postal_code")} /></Field>
      <Field name="Country" group><ChoiceSelect label="Country" value={draft.country || "United States"} options={["United States", "Canada", "Mexico", "Dominican Republic", "United Kingdom"]} onChange={(value) => setDraft((current) => ({ ...current, country: value }))} /></Field>
    </Section>

    <Section title="Qualifications and Practice">
      <Field name="Years of Experience" group><ChoiceSelect label="Years of experience" options={EXPERIENCE_OPTIONS} custom={false} value={draft.years_experience || ""} onChange={value => setDraft(current => ({ ...current, years_experience: value }))} /></Field>
      <Field name="Credentials" className="md:col-span-2" group><ChoiceChecklist describeOther label="Credentials" options={CREDENTIAL_OPTIONS} value={draft.credentials} onChange={(value) => setDraft((current) => ({ ...current, credentials: value }))} /></Field>
      <Field name="State License" group><ChoiceSelect label="State license" value={draft.state_license || ""} options={yesNoOptions} custom={false} onChange={(value) => setDraft((current) => ({ ...current, state_license: value }))} /></Field>
      {(draft.state_license === "Yes" || draft.state_license_details) && <Field name="License Details"><input className={INPUT} value={draft.state_license_details || ""} onChange={set("state_license_details")} /></Field>}
      <Field name="Modalities" className="md:col-span-2" group><ChoiceChecklist describeOther label="Modalities" options={MODALITY_OPTIONS} value={draft.modalities} onChange={(value) => setDraft((current) => ({ ...current, modalities: value }))} /></Field>
      <Field name="Areas of Experience" className="md:col-span-2" group><ChoiceChecklist label="Areas of experience" options={SETTING_OPTIONS} value={draft.areas_of_experience} onChange={(value) => setDraft((current) => ({ ...current, areas_of_experience: value }))} /></Field>
    </Section>

    <Section title="Work Preferences and Readiness">
      <Field name="Assignment Preference" group><ChoiceRadio label="Assignment preference" options={assignmentOptions} value={draft.assignment_type_preference} onChange={value => setDraft(current => ({ ...current, assignment_type_preference: value }))} /></Field>
      <Field name="Willing to Travel" group><ChoiceRadio label="Willing to travel" options={yesNoOptions} value={draft.willing_to_travel} onChange={value => setDraft(current => ({ ...current, willing_to_travel: value }))} /></Field>
      <Field name="Travel Radius" group><ChoiceSelect label="Travel radius" value={draft.travel_radius || ""} options={TRAVEL_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, travel_radius: value }))} /></Field>
      <Field name="VRI Readiness" group><ChoiceRadio label="VRI readiness" options={yesNoOptions} value={draft.technical_readiness_confirmed} onChange={value => setDraft(current => ({ ...current, technical_readiness_confirmed: value }))} /></Field>
    </Section>

    <Section title="Weekly Availability" text={`General availability in ${draft.availability_timezone || "your portal time zone"}. Manage specific scheduling on the Availability page.`}>
      {DAYS.map((day) => <Field key={day} name={day} group><ChoiceChecklist label={day} options={profileAvailabilityBlocks} value={normalizeProfileChoices(draft[`availability_${day.toLowerCase()}`])} exclusive={["Unavailable"]} custom={false} onChange={(value) => setDraft((current) => ({ ...current, [`availability_${day.toLowerCase()}`]: value }))} /></Field>)}
    </Section>


    <section className="rounded-[1.5rem] border border-amber-200 bg-amber-50 p-5"><div className="flex items-start gap-3"><LockKeyhole className="mt-0.5 shrink-0 text-amber-700" size={18} /><div><p className="font-black text-amber-950">Contracted rates</p><p className="mt-1 text-xs leading-5 text-amber-800">Rates can only be changed by MLS because changes require review and renegotiation of contract terms.</p></div></div><div className="mt-4 grid gap-4 md:grid-cols-2"><Field name="On-Site Rate"><input className={INPUT} disabled={!admin} value={draft.onsite_rate || ""} onChange={set("onsite_rate")} placeholder="Not set" /></Field><Field name="VRI Rate"><input className={INPUT} disabled={!admin} value={draft.vri_rate || ""} onChange={set("vri_rate")} placeholder="Not set" /></Field></div></section>

    {admin && <Section title="MLS Controls"><Field name="Roster Status"><select className={INPUT} value={draft.roster_status || "pending_profile"} onChange={set("roster_status")}><option value="pending_profile">Pending profile</option>{draft.roster_status === "pending_documentation" && <option value="pending_documentation">{pretty(rosterLabel(draft))}</option>}<option value="pending_documents">{draft.roster_status === "pending_documents" ? pretty(rosterLabel(draft)) : "Pending documents"}</option><option value="pending_screening">Pending screening</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="removed">Removed</option></select></Field><Field name="Admin Notes" className="md:col-span-2"><textarea className={cx(INPUT, "min-h-28")} value={draft.admin_notes || ""} onChange={set("admin_notes")} /></Field></Section>}

    <button type="submit" disabled={saving || importing} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-3 text-sm font-black text-white disabled:opacity-60">{saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}Save changes</button>
  </form>;
}
