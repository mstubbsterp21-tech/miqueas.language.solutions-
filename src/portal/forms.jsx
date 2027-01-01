import PhoneInput from "../components/PhoneInput";
import { credentialOptions as CREDENTIAL_OPTIONS, modalityOptions as MODALITY_OPTIONS, experienceOptions as SETTING_OPTIONS, yearsOptions as EXPERIENCE_OPTIONS } from "../lib/interpreterNetworkOptions.js";
import { ChoiceChecklist, ChoiceSelect, ChoiceRadio, INDUSTRY_OPTIONS, LANGUAGE_OPTIONS, STATE_OPTIONS, TRAVEL_OPTIONS } from "./ChoiceControls";
import { Loader2, Save, Send } from "lucide-react";
import {
  applyRequestDefaultsToClient,
  EMPTY_CLIENT_REQUEST_DEFAULTS,
  INTERPRETER_REQUEST_ADDITIONAL_CONSIDERATION_OPTIONS,
  INTERPRETER_REQUEST_COMMUNICATION_STYLE_OPTIONS,
  INTERPRETER_REQUEST_SERVICE_OPTIONS,
  INTERPRETER_REQUEST_SETTING_OPTIONS,
  requestDefaultsFromClient,
} from "../requestFormConfig";
import { Field, INPUT, cx, formatDate } from "./ui";
import { getPortalTimeZone, timeZoneAbbreviation } from "./timezones";

export const CLIENT_DOCUMENTS = [
  ["service_agreement", "Service agreement"],
  ["purchase_order", "Purchase order"],
  ["tax_exempt", "Tax-exempt certificate"],
  ["accessibility_plan", "Accessibility plan"],
  ["prep_materials", "Preparation materials"],
  ["other", "Other document"],
];

import { INTERPRETER_REQUIRED_DOCUMENTS } from "./documentRecords";
export { INTERPRETER_REQUIRED_DOCUMENTS };

export const INTERPRETER_OPTIONAL_DOCUMENTS = [
  ["state_license", "State license"],
  ["work_sample", "Work sample"],
];

export const INTERPRETER_DOCUMENTS = [...INTERPRETER_REQUIRED_DOCUMENTS, ...INTERPRETER_OPTIONAL_DOCUMENTS];

export { credentialOptions as CREDENTIAL_OPTIONS, modalityOptions as MODALITY_OPTIONS, experienceOptions as SETTING_OPTIONS, yearsOptions as EXPERIENCE_OPTIONS } from "../lib/interpreterNetworkOptions.js";

export const EMPTY_CLIENT = {
  organization_name: "",
  primary_contact_name: "",
  phone: "",
  video_phone: "",
  preferred_contact_method: "Email",
  billing_email: "",
  billing_phone: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "United States",
  industry: "",
  default_service_type: "",
  default_delivery_mode: "",
  communication_preferences: "",
  request_defaults: { ...EMPTY_CLIENT_REQUEST_DEFAULTS },
  billing_notes: "",
};

export const EMPTY_INTERPRETER = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  video_phone: "",
  city: "",
  state: "",
  preferred_contact_method: "",
  credentials: "",
  state_license: "",
  state_license_details: "",
  years_experience: "",
  modalities: "",
  areas_of_experience: "",
  assignment_type_preference: "",
  willing_to_travel: "",
  technical_readiness_confirmed: "",
  professional_liability_insurance: "",
  onsite_rate: "",
  vri_rate: "",
  travel_radius: "",
  availability_status: "contact_me",
  availability_timezone: "",
};

export const EMPTY_ASSIGNMENT = {
  service_type: "In-Person Interpreting",
  delivery_mode: "On-site",
  start_at: "",
  end_at: "",
  timezone: "America/New_York",
  location_name: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  meeting_link: "",
  deaf_participants: 1,
  hearing_participants: 1,
  language_preferences: "ASL",
  specialty: "General / Community",
  team_requested: false,
  cdi_requested: false,
  onsite_contact_name: "",
  onsite_contact_phone: "",
  description: "",
  preparation_materials: "",
  purchase_order_number: "",
  client_reference: "",
};

function SaveButton({ saving, label = "Save changes", icon: Icon = Save, className = "" }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className={cx("inline-flex items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-3 text-sm font-black text-white disabled:opacity-60", className)}
    >
      {saving ? <Loader2 className="animate-spin" size={16} /> : <Icon size={16} />}
      {label}
    </button>
  );
}

export function ClientProfileForm({ draft, setDraft, submit, saving, admin = false }) {
  const set = (name) => (event) => setDraft({ ...draft, [name]: event.target.value });
  const defaults = requestDefaultsFromClient(draft);
  const setDefault = (field, value) => setDraft((current) => applyRequestDefaultsToClient(current, { ...requestDefaultsFromClient(current), [field]: value }));
  const toggleDefault = (field, option) => setDraft((current) => {
    const currentDefaults = requestDefaultsFromClient(current);
    const currentValues = currentDefaults[field] || [];
    const values = currentValues.includes(option) ? currentValues.filter((item) => item !== option) : [...currentValues, option];
    const next = { ...currentDefaults, [field]: values };
    if (field === "communicationStyles" && option === "Other" && !values.includes("Other")) next.communicationStyleOther = "";
    if (field === "additionalConsiderations" && option === "Other" && !values.includes("Other")) next.additionalConsiderationsOther = "";
    return applyRequestDefaultsToClient(current, next);
  });
  const pills = (options, values, onToggle) => <div className="flex flex-wrap gap-2">{options.map((option) => { const active = values.includes(option); return <button key={option} type="button" aria-pressed={active} onClick={() => onToggle(option)} className={cx("rounded-full border px-3 py-2 text-xs font-black transition", active ? "border-[#dd7d00] bg-[#fff4df] text-[#721100]" : "border-slate-200 bg-white text-slate-600 hover:border-[#dd7d00]/50")}>{active ? "✓ " : ""}{option}</button>; })}</div>;
  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="Organization" required><input className={INPUT} required value={draft.organization_name || ""} onChange={set("organization_name")} /></Field>
        <Field name="Primary Contact" required><input className={INPUT} required value={draft.primary_contact_name || ""} onChange={set("primary_contact_name")} /></Field>
        <Field name="Phone" required><PhoneInput className={INPUT} required value={draft.phone || ""} onChange={set("phone")} /></Field>
        <Field name="Video Phone Number (Optional)"><PhoneInput video className={INPUT} value={draft.video_phone || ""} onChange={set("video_phone")} /></Field>
        <Field name="Preferred Contact" group><ChoiceRadio label="Preferred contact" options={["Email", "Phone", "Text", "Video Phone"]} value={draft.preferred_contact_method || "Email"} onChange={(value) => setDraft((current) => ({ ...current, preferred_contact_method: value }))} /></Field>
        <Field name="Billing Email" required><input className={INPUT} type="email" required value={draft.billing_email || ""} onChange={set("billing_email")} /></Field>
        <Field name="Billing Phone"><PhoneInput className={INPUT} value={draft.billing_phone || ""} onChange={set("billing_phone")} /></Field>
        <Field name="Industry" group><ChoiceSelect label="Industry" value={draft.industry || ""} options={INDUSTRY_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, industry: value }))} /></Field>
        <Field name="Account Status"><select disabled={!admin} className={INPUT} value={draft.account_status || "active"} onChange={set("account_status")}><option value="active">Active</option><option value="on_hold">On hold</option><option value="inactive">Inactive</option></select></Field>
        <Field name="Address Line 1" className="md:col-span-2"><input className={INPUT} value={draft.address_line_1 || ""} onChange={set("address_line_1")} /></Field>
        <Field name="Address Line 2" className="md:col-span-2"><input className={INPUT} value={draft.address_line_2 || ""} onChange={set("address_line_2")} /></Field>
        <Field name="City"><input className={INPUT} value={draft.city || ""} onChange={set("city")} /></Field>
        <Field name="State" group><ChoiceSelect label="State" value={draft.state || ""} options={STATE_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, state: value }))} /></Field>
        <Field name="Postal Code"><input className={INPUT} value={draft.postal_code || ""} onChange={set("postal_code")} /></Field>
        <Field name="Country" group><ChoiceSelect label="Country" value={draft.country || ""} options={["United States", "Canada", "Mexico", "Dominican Republic", "United Kingdom"]} onChange={(value) => setDraft((current) => ({ ...current, country: value }))} /></Field>
        <Field name="Default Service" required help="Matches Service Needed on the Interpreter Request Form."><select className={INPUT} required value={defaults.serviceNeeded} onChange={(event) => setDefault("serviceNeeded", event.target.value)}><option value="">Choose</option>{INTERPRETER_REQUEST_SERVICE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></Field>
        <Field name="Default Settings" required><select className={INPUT} required value={defaults.setting} onChange={(event) => setDefault("setting", event.target.value)}><option value="">Choose</option>{INTERPRETER_REQUEST_SETTING_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></Field>
        {defaults.setting === "Other" && <Field name="Describe the Other Default Setting" required className="md:col-span-2"><input className={INPUT} required value={defaults.settingOther} onChange={(event) => setDefault("settingOther", event.target.value)} /></Field>}
        <Field group name="Default communication style(s)" className="md:col-span-2" help="These choices prefill new requests and can be changed per assignment.">{pills(INTERPRETER_REQUEST_COMMUNICATION_STYLE_OPTIONS, defaults.communicationStyles, (option) => toggleDefault("communicationStyles", option))}</Field>
        {defaults.communicationStyles.includes("Other") && <Field name="Other Communication Style" required className="md:col-span-2"><input className={INPUT} required value={defaults.communicationStyleOther} onChange={(event) => setDefault("communicationStyleOther", event.target.value)} /></Field>}
        <Field name="Hearing Participants’ Languages" group className="md:col-span-2"><ChoiceChecklist label="Hearing participants’ languages" options={LANGUAGE_OPTIONS} value={defaults.hearingParticipantsLanguages} onChange={(value) => setDefault("hearingParticipantsLanguages", value)} /></Field>
        <Field name="CDI or Additional Support"><select className={INPUT} value={defaults.cdiOrAdditionalSupportNeeded} onChange={(event) => setDefault("cdiOrAdditionalSupportNeeded", event.target.value)}><option value="">Choose</option>{["Yes", "No", "Not sure"].map((option) => <option key={option}>{option}</option>)}</select></Field>
        <Field group name="Default additional considerations" className="md:col-span-2">{pills(INTERPRETER_REQUEST_ADDITIONAL_CONSIDERATION_OPTIONS, defaults.additionalConsiderations, (option) => toggleDefault("additionalConsiderations", option))}</Field>
        {defaults.additionalConsiderations.includes("Other") && <Field name="Other Additional Consideration" required className="md:col-span-2"><input className={INPUT} required value={defaults.additionalConsiderationsOther} onChange={(event) => setDefault("additionalConsiderationsOther", event.target.value)} /></Field>}
        <Field name="Reusable Communication & Access Notes" className="md:col-span-2" help="Add stable organization-level preferences. Keep consumer-specific and confidential details in each request."><textarea className={cx(INPUT, "min-h-24")} value={defaults.communicationNotes} onChange={(event) => setDefault("communicationNotes", event.target.value)} /></Field>
        <Field name="Billing Notes" className="md:col-span-2"><textarea className={cx(INPUT, "min-h-24")} value={draft.billing_notes || ""} onChange={set("billing_notes")} /></Field>
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}

export function InterpreterProfileForm({ draft, setDraft, submit, saving, admin = false }) {
  const set = (name) => (event) => setDraft({ ...draft, [name]: event.target.value });
  return (
    <form onSubmit={submit} className="space-y-7">
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="First Name" required><input className={INPUT} required value={draft.first_name || ""} onChange={set("first_name")} /></Field>
        <Field name="Last Name" required><input className={INPUT} required value={draft.last_name || ""} onChange={set("last_name")} /></Field>
        <Field name="Email"><input className={INPUT} type="email" disabled={!admin} value={draft.email || ""} onChange={set("email")} /></Field>
        <Field name="Phone"><PhoneInput className={INPUT} value={draft.phone || ""} onChange={set("phone")} /></Field>
        <Field name="Video Phone Number (Optional)"><PhoneInput video className={INPUT} value={draft.video_phone || ""} onChange={set("video_phone")} /></Field>
        <Field name="City"><input className={INPUT} value={draft.city || ""} onChange={set("city")} /></Field>
        <Field name="State" group><ChoiceSelect label="State" value={draft.state || ""} options={STATE_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, state: value }))} /></Field>
      <Field name="Address Line 1"><input autoComplete="address-line1" className={INPUT} value={draft.address_line_1 || ""} onChange={set("address_line_1")} /></Field>
      <Field name="Address Line 2"><input autoComplete="address-line2" className={INPUT} value={draft.address_line_2 || ""} onChange={set("address_line_2")} /></Field>
        <Field name="Postal Code"><input className={INPUT} value={draft.postal_code || ""} onChange={set("postal_code")} /></Field>
        <Field name="Country"><input className={INPUT} value={draft.country || ""} onChange={set("country")} /></Field>
        <Field name="Preferred Contact" group><ChoiceRadio label="Preferred contact" options={["Email", "Phone", "Text", "Video Phone"]} value={draft.preferred_contact_method || "Email"} onChange={(value) => setDraft((current) => ({ ...current, preferred_contact_method: value }))} /></Field>
        <Field name="Years of Experience"><select className={INPUT} value={draft.years_experience || ""} onChange={set("years_experience")}><option value="">Choose</option>{EXPERIENCE_OPTIONS.map((option) => <option key={option}>{option}</option>)}</select></Field>
        <Field name="Credentials" className="md:col-span-2" group><ChoiceChecklist describeOther label="Credentials" options={CREDENTIAL_OPTIONS} value={draft.credentials} onChange={(value) => setDraft((current) => ({ ...current, credentials: value }))} /></Field>
        <Field name="Modalities" className="md:col-span-2" group><ChoiceChecklist describeOther label="Modalities" options={MODALITY_OPTIONS} value={draft.modalities} onChange={(value) => setDraft((current) => ({ ...current, modalities: value }))} /></Field>
        <Field name="Settings / Experience" className="md:col-span-2" group><ChoiceChecklist label="Settings / experience" options={SETTING_OPTIONS} value={draft.areas_of_experience} onChange={(value) => setDraft((current) => ({ ...current, areas_of_experience: value }))} /></Field>
        <Field name="State License" group><ChoiceSelect label="State license" value={draft.state_license || ""} options={["Yes", "No", "In progress", "Not applicable"]} onChange={(value) => setDraft((current) => ({ ...current, state_license: value }))} /></Field>
        <Field name="License Details"><input className={INPUT} value={draft.state_license_details || ""} onChange={set("state_license_details")} /></Field>
        <Field name="Assignment Preference"><select className={INPUT} value={draft.assignment_type_preference || ""} onChange={set("assignment_type_preference")}><option value="">Choose</option><option>On-site</option><option>VRI</option><option>Both</option></select></Field>
        <Field name="Willing to Travel"><select className={INPUT} value={draft.willing_to_travel || ""} onChange={set("willing_to_travel")}><option value="">Choose</option><option>Yes</option><option>No</option><option>Limited</option></select></Field>
        <Field name="Travel Radius" group><ChoiceSelect label="Travel radius" value={draft.travel_radius || ""} options={TRAVEL_OPTIONS} onChange={(value) => setDraft((current) => ({ ...current, travel_radius: value }))} /></Field>
        <Field name="VRI Readiness"><select className={INPUT} value={draft.technical_readiness_confirmed || ""} onChange={set("technical_readiness_confirmed")}><option value="">Choose</option><option>Confirmed</option><option>Needs review</option><option>Not available</option></select></Field>
        <Field name="Professional Liability Insurance"><select className={INPUT} value={draft.professional_liability_insurance || ""} onChange={set("professional_liability_insurance")}><option value="">Choose</option><option>Current</option><option>Pending</option><option>Not currently held</option></select></Field>
        <Field name="On-Site Rate"><input className={INPUT} value={draft.onsite_rate || ""} onChange={set("onsite_rate")} placeholder="$75/hr" /></Field>
        <Field name="VRI Rate"><input className={INPUT} value={draft.vri_rate || ""} onChange={set("vri_rate")} placeholder="$65/hr" /></Field>
        {admin && <Field name="Roster Status"><select className={INPUT} value={draft.roster_status || "pending_profile"} onChange={set("roster_status")}><option value="pending_profile">Pending profile</option><option value="pending_documents">Pending documents</option><option value="pending_screening">Pending screening</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="removed">Removed</option></select></Field>}
        {admin && <Field name="Admin Notes" className="md:col-span-2"><textarea className={cx(INPUT, "min-h-28")} value={draft.admin_notes || ""} onChange={set("admin_notes")} /></Field>}
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}

export function FeedbackForm({ draft, setDraft, assignments, submit, saving }) {
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field name="Assignment"><select className={INPUT} value={draft.assignmentId || ""} onChange={(event) => setDraft({ ...draft, assignmentId: event.target.value })}><option value="">General feedback</option>{assignments.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.service_type} · {assignment.start_at ? formatDate(assignment.start_at) : "No date"}</option>)}</select></Field>
      <Field name="Rating" required><select className={INPUT} value={draft.rating} onChange={(event) => setDraft({ ...draft, rating: Number(event.target.value) })}>{[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? "" : "s"}</option>)}</select></Field>
      <Field name="Comments"><textarea className={cx(INPUT, "min-h-32")} value={draft.comments || ""} onChange={(event) => setDraft({ ...draft, comments: event.target.value })} /></Field>
      <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-bold text-slate-700"><input type="checkbox" checked={Boolean(draft.followUpRequested)} onChange={(event) => setDraft({ ...draft, followUpRequested: event.target.checked })} /> I would like MLS to follow up with me.</label>
      <SaveButton saving={saving} label="Submit feedback" icon={Send} />
    </form>
  );
}

export function InviteUserForm({ draft, setDraft, submit, saving }) {
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field name="Role"><select className={INPUT} value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })}><option value="client">Client</option><option value="interpreter">Interpreter</option></select></Field>
      <Field name="Email" required><input className={INPUT} type="email" required value={draft.email || ""} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /></Field>
      {draft.role === "client" && <Field name="Organization"><input className={INPUT} value={draft.organizationName || ""} onChange={(event) => setDraft({ ...draft, organizationName: event.target.value })} /></Field>}
      <SaveButton saving={saving} label="Send invitation" icon={Send} />
    </form>
  );
}

export function DocumentRequestForm({ draft, setDraft, workspace, submit, saving }) {
  const records = draft.audienceType === "client" ? workspace.admin?.clients || [] : workspace.admin?.interpreters || [];
  const documentOptions = draft.audienceType === "client" ? CLIENT_DOCUMENTS : INTERPRETER_DOCUMENTS;
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field name="Audience"><select className={INPUT} value={draft.audienceType} onChange={(event) => setDraft({ ...draft, audienceType: event.target.value, ownerId: "", documentType: event.target.value === "client" ? "service_agreement" : "resume" })}><option value="client">Client</option><option value="interpreter">Interpreter</option></select></Field>
      <Field name="Recipient" required><select className={INPUT} required value={draft.ownerId || ""} onChange={(event) => setDraft({ ...draft, ownerId: event.target.value })}><option value="">Choose a recipient</option>{records.map((record) => <option key={record.id} value={record.id}>{draft.audienceType === "client" ? record.organization_name || record.email : `${record.first_name || ""} ${record.last_name || ""}`.trim() || record.email}</option>)}</select></Field>
      <Field name="Document Type"><select className={INPUT} value={draft.documentType} onChange={(event) => setDraft({ ...draft, documentType: event.target.value })}>{documentOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      <Field name="Title" required><input className={INPUT} required value={draft.title || ""} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></Field>
      <Field name="Due Date"><input className={INPUT} type="date" value={draft.dueDate || ""} onChange={(event) => setDraft({ ...draft, dueDate: event.target.value })} /></Field>
      <Field name="Instructions"><textarea className={cx(INPUT, "min-h-28")} value={draft.instructions || ""} onChange={(event) => setDraft({ ...draft, instructions: event.target.value })} /></Field>
      <SaveButton saving={saving} label="Create request" icon={Send} />
    </form>
  );
}

export function OpportunityForm({ draft, setDraft, assignments, submit, saving }) {
  const zone = timeZoneAbbreviation(getPortalTimeZone());
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field name="Assignment" required><select className={INPUT} required value={draft.assignmentId || ""} onChange={(event) => setDraft({ ...draft, assignmentId: event.target.value })}><option value="">Choose an assignment</option>{assignments.filter((assignment) => !["completed", "cancelled"].includes(assignment.status)).map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.clients?.organization_name || assignment.clients?.email} · {assignment.service_type} · {assignment.start_at ? formatDate(assignment.start_at) : "No date"}</option>)}</select></Field>
      <Field name={`Closes at · ${zone}`}><input className={INPUT} type="datetime-local" value={draft.closesAt || ""} onChange={(event) => setDraft({ ...draft, closesAt: event.target.value })} /></Field>
      <Field name="Notes"><textarea className={cx(INPUT, "min-h-28")} value={draft.notes || ""} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></Field>
      <SaveButton saving={saving} label="Publish opportunity" icon={Send} />
    </form>
  );
}
