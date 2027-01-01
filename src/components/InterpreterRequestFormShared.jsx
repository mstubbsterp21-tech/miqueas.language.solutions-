import { assignmentLocationErrors, locationFields, locationReview, locationServiceChange, normalizedAssignmentLocation, hydrateAssignmentLocation } from "../lib/assignmentLocation.js";
import { videoPhoneError, normalizeContactNumbers } from "../lib/phoneFormatting.js";
import PhoneInput from "./PhoneInput";
import { ChoiceChecklist, ChoiceRadio, LANGUAGE_OPTIONS } from "../portal/ChoiceControls";
import { useEffect, useMemo, useRef, useState } from "react";
import TimeZoneSelect from "../portal/TimeZoneSelect";
import { getPortalTimeZone, timeZoneAbbreviation, timeZoneLabel } from "../portal/timezones";
import {
  INTERPRETER_REQUEST_ADDITIONAL_CONSIDERATION_OPTIONS,
  INTERPRETER_REQUEST_COMMUNICATION_STYLE_OPTIONS,
  INTERPRETER_REQUEST_SERVICE_OPTIONS,
  INTERPRETER_REQUEST_SETTING_OPTIONS,
} from "../requestFormConfig";

export const EMPTY_INTERPRETER_REQUEST = {
  formType: "request",
  requestCategory: "clientInterpreterRequest",
  emailCapture: "",
  fullName: "",
  organizationName: "",
  physicalAddress: "",
  billingSameAsPhysical: false,
  billingAddress: "",
  contactEmail: "",
  phoneNumber: "",
  videoPhoneNumber: "",
  preferredContact: "Email",
  serviceNeeded: "",
  setting: "",
  settingOther: "",
  assignmentDate: "",
  startTime: "",
  endTime: "",
  timeZone: "",
  estimatedDuration: "",
  ...hydrateAssignmentLocation(),
  participantCount: "",
  consumerNames: "",
  communicationStyles: [],
  communicationStyleOther: "",
  hearingParticipantsLanguages: "",
  additionalConsiderations: [],
  additionalConsiderationsOther: "",
  workedWithInterpreterBefore: "",
  cdiOrAdditionalSupportNeeded: "",
  communicationNotes: "",
  assignmentDescription: "",
  specializedContent: "",
  specializedTopics: "",
  interactionGoal: "",
  materialsAvailable: "",
  materialsList: "",
  highStakesSensitive: "",
  exceedsTwoHours: "",
  teamInterpreterArranged: "",
  directVisualAccess: "",
  movementBetweenLocations: "",
  environmentalFactors: "",
};

const defaultPalette = {
  burgundy: "#721100",
  gold: "#dd7d00",
  actionGold: "#a65300",
  brandText: "var(--mls-brand-ink)",
  goldText: "var(--mls-accent-ink)",
  charcoal: "#464747",
  white: "#ffffff",
  softGray: "#f5f5f5",
  border: "#e5e5e5",
};

const serviceOptions = INTERPRETER_REQUEST_SERVICE_OPTIONS;

const settingOptions = INTERPRETER_REQUEST_SETTING_OPTIONS;

const communicationStyleOptions = INTERPRETER_REQUEST_COMMUNICATION_STYLE_OPTIONS;

const additionalConsiderationOptions = INTERPRETER_REQUEST_ADDITIONAL_CONSIDERATION_OPTIONS;

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function to12Hour(time) {
  if (!time) return "";
  const [hourString, minute] = time.split(":");
  const hour = Number(hourString);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${minute} ${suffix}`;
}

function calculateDuration(startTime, endTime) {
  if (!startTime || !endTime) return "";
  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);
  const difference = (endHour * 60 + endMinute) - (startHour * 60 + startMinute);
  if (difference <= 0) return "";
  const hours = Math.floor(difference / 60);
  const minutes = difference % 60;
  if (hours && minutes) return `${hours} hr ${minutes} min`;
  if (hours) return `${hours} hr`;
  return `${minutes} min`;
}

function normalizedInitialValues(values = {}) {
  const merged = normalizeContactNumbers({ ...EMPTY_INTERPRETER_REQUEST, ...values, ...hydrateAssignmentLocation(values) });
  merged.timeZone = values.timeZone || getPortalTimeZone();
  merged.communicationStyles = Array.isArray(values.communicationStyles) ? values.communicationStyles : [];
  merged.additionalConsiderations = Array.isArray(values.additionalConsiderations) ? values.additionalConsiderations : [];
  if (merged.billingSameAsPhysical && !merged.billingAddress) merged.billingAddress = merged.physicalAddress;
  return merged;
}

function ErrorText({ errors, name }) {
  if (!errors[name]) return null;
  return <p className="mt-2 text-xs font-medium form-error">{errors[name]}</p>;
}

function SectionCard({ title, subtitle, step, children, palette }) {
  return (
    <div className="mls-request-panel rounded-[2rem] border bg-white p-6 shadow-sm md:p-8" style={{ borderColor: palette.border }}>
      <div className="mb-6">
        <div className="mls-request-step-label inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]" style={{ backgroundColor: palette.softGray, color: palette.goldText }}>
          Section {step} of 7
        </div>
        <h2 className="mt-4 text-2xl font-bold" style={{ color: palette.charcoal }}>{title}</h2>
        {subtitle ? <p className="mt-2 max-w-3xl text-sm leading-6" style={{ color: palette.charcoal }}>{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

function ReviewItem({ label, value, palette }) {
  return (
    <div className="rounded-2xl border bg-white p-4" style={{ borderColor: palette.border }}>
      <dt className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: palette.goldText }}>{label}</dt>
      <dd className="mt-2 whitespace-pre-wrap text-sm leading-6" style={{ color: palette.charcoal }}>{value || "—"}</dd>
    </div>
  );
}

export default function InterpreterRequestFormShared({
  palette = defaultPalette,
  initialValues = {},
  onSubmitRequest,
  successTitle = "Request Submitted",
  successMessage = "Thank you for your interest in working with Miqueas Language Solutions. Your request has been received and is ready for review.",
  resetLabel = "Submit Another Request",
  submitLabel = "Submit Request",
  publicUx = false,
  portalUx = false,
}) {
  const p = { ...defaultPalette, ...palette };
  const initial = useMemo(() => normalizedInitialValues(initialValues), [initialValues]);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [formData, setFormData] = useState(initial);
  const stepFocusRef = useRef(null);
  const previousView = useRef({ step: 1, submitted: false });
  useEffect(() => {
    const changed = previousView.current.step !== step || previousView.current.submitted !== submitted;
    previousView.current = { step, submitted };
    if ((publicUx || portalUx) && changed) stepFocusRef.current?.focus();
  }, [step, submitted, publicUx, portalUx]);

  const inputClass = "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-transparent focus:ring-2 form-input";
  const textareaClass = "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-transparent focus:ring-2 form-input";
  const labelClass = "mb-2 block text-sm font-semibold";
  const derivedDuration = useMemo(() => calculateDuration(formData.startTime, formData.endTime), [formData.startTime, formData.endTime]);

  const setField = (name, value) => {
    setFormData((current) => ({
      ...current,
      [name]: value,
      ...(portalUx && name === "emailCapture" && (!current.contactEmail || current.contactEmail === current.emailCapture) ? { contactEmail: value } : {}),
      ...(name === "serviceNeeded" ? locationServiceChange(current,value) : {}),
      ...(name === "billingSameAsPhysical" && value ? { billingAddress: current.physicalAddress } : {}),
      ...(name === "physicalAddress" && current.billingSameAsPhysical ? { billingAddress: value } : {}),
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const toggleMultiSelect = (field, value) => {
    setFormData((current) => {
      const exists = current[field].includes(value);
      const next = exists ? current[field].filter((item) => item !== value) : [...current[field], value];
      return {
        ...current,
        [field]: next,
        ...(field === "communicationStyles" && exists && value === "Other" ? { communicationStyleOther: "" } : {}),
        ...(field === "additionalConsiderations" && exists && value === "Other" ? { additionalConsiderationsOther: "" } : {}),
      };
    });
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const getStepErrors = (currentStep) => {
    const next = {};
    if (currentStep === 1) {
      if (!formData.emailCapture.trim()) next.emailCapture = "Email is required.";
      else if (!isValidEmail(formData.emailCapture)) next.emailCapture = "Enter a valid email address.";
    }
    if (currentStep === 2) {
      if (!formData.fullName.trim()) next.fullName = "Full name is required.";
      if (!formData.organizationName.trim()) next.organizationName = "Organization / company name is required.";
      if (!formData.physicalAddress.trim()) next.physicalAddress = "Physical address is required.";
      if (!formData.billingSameAsPhysical && !formData.billingAddress.trim()) next.billingAddress = "Billing address is required.";
      if (!formData.contactEmail.trim()) next.contactEmail = "Email address is required.";
      else if (!isValidEmail(formData.contactEmail)) next.contactEmail = "Enter a valid email address.";
      if (!formData.phoneNumber.trim()) next.phoneNumber = "Phone number is required.";
      if (videoPhoneError(formData.videoPhoneNumber)) next.videoPhoneNumber = videoPhoneError(formData.videoPhoneNumber);
    }
    if (currentStep === 3) {
      if (!formData.serviceNeeded) next.serviceNeeded = "Please select a service.";
      if (!formData.setting) next.setting = "Please select a setting.";
      if (formData.setting === "Other" && !formData.settingOther.trim()) next.settingOther = "Please describe the setting.";
      if (!formData.assignmentDate) next.assignmentDate = "Date is required.";
      if (!formData.startTime) next.startTime = "Start time is required.";
      if (!formData.endTime) next.endTime = "End time is required.";
      if (!formData.timeZone) next.timeZone = "Time zone is required.";
      Object.assign(next, assignmentLocationErrors(formData));
      if (formData.startTime && formData.endTime && !calculateDuration(formData.startTime, formData.endTime)) next.endTime = "End time must be later than start time.";
    }
    if (currentStep === 4) {
      if (!formData.participantCount.trim()) next.participantCount = "Please enter the participant count.";
      if (!formData.hearingParticipantsLanguages.trim()) next.hearingParticipantsLanguages = "Please provide the hearing participants’ primary language(s).";
      if (!formData.communicationStyles.length) next.communicationStyles = "Select at least one communication style.";
      if (formData.communicationStyles.includes("Other") && !formData.communicationStyleOther.trim()) next.communicationStyleOther = "Please specify the other communication style.";
      if (formData.additionalConsiderations.includes("Other") && !formData.additionalConsiderationsOther.trim()) next.additionalConsiderationsOther = "Please specify the other additional consideration.";
    }
    if (currentStep === 5) {
      if (!formData.assignmentDescription.trim()) next.assignmentDescription = "Please describe the assignment.";
      if (!formData.specializedContent) next.specializedContent = "Please select an option.";
      if (!formData.materialsAvailable) next.materialsAvailable = "Please select an option.";
      if (!formData.highStakesSensitive) next.highStakesSensitive = "Please select an option.";
    }
    if (currentStep === 6) {
      if (!formData.exceedsTwoHours) next.exceedsTwoHours = "Please select an option.";
      if (!formData.teamInterpreterArranged) next.teamInterpreterArranged = "Please select an option.";
      if (!formData.environmentalFactors.trim()) next.environmentalFactors = "Please describe environmental or setup factors.";
    }
    return next;
  };

  const validateStep = (currentStep) => {
    const next = getStepErrors(currentStep);
    setErrors(next);
    return !Object.keys(next).length;
  };

  const validateAllSteps = () => {
    const all = {};
    for (let index = 1; index <= 6; index += 1) Object.assign(all, getStepErrors(index));
    setErrors(all);
    if (!Object.keys(all).length) return true;
    setStep([1, 2, 3, 4, 5, 6].find((index) => Object.keys(getStepErrors(index)).length) || 1);
    return false;
  };

  const handleSubmit = async () => {
    if (isSubmitting || step !== 7 || !validateAllSteps()) return;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const payload = {
        ...normalizeContactNumbers(formData),
        ...normalizedAssignmentLocation(formData),
        setting: formData.setting === "Other" ? `Other: ${formData.settingOther.trim()}` : formData.setting,
        estimatedDuration: derivedDuration,
        communicationStyles: formData.communicationStyles.includes("Other")
          ? [...formData.communicationStyles.filter((item) => item !== "Other"), `Other: ${formData.communicationStyleOther}`].join(", ")
          : formData.communicationStyles.join(", "),
        additionalConsiderations: formData.additionalConsiderations.includes("Other")
          ? [...formData.additionalConsiderations.filter((item) => item !== "Other"), `Other: ${formData.additionalConsiderationsOther}`].join(", ")
          : formData.additionalConsiderations.join(", "),
      };
      await onSubmitRequest(payload);
      setSubmitted(true);
    } catch (error) {
      setSubmitError("Your request was not submitted. Please try again. If the problem continues, email MLS at m.stubbs@miqueaslanguagesolutions.com.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setFormData(initial);
    setErrors({});
    setSubmitError("");
    setSubmitted(false);
    setStep(1);
  };

  const renderInput = (name, label, type = "text", placeholder = "") => {
    const Input = type === "tel" ? PhoneInput : "input";
    return (
    <div>
      <label className={labelClass} style={{ color: p.charcoal }} htmlFor={name}>{label}</label>
      <Input id={name} type={type} {...(name === "videoPhoneNumber" ? {video:true} : {})} value={formData[name]} onChange={(event) => setField(name, event.target.value)} placeholder={placeholder} className={inputClass} />
      <ErrorText errors={errors} name={name} />
    </div>
  );

  };
  const renderTextarea = (name, label, placeholder = "", rows = 4) => (
    <div>
      <label className={labelClass} style={{ color: p.charcoal }} htmlFor={name}>{label}</label>
      <textarea id={name} value={formData[name]} onChange={(event) => setField(name, event.target.value)} placeholder={placeholder} rows={rows} className={textareaClass} />
      <ErrorText errors={errors} name={name} />
    </div>
  );

  const renderSelect = (name, label, options) => (
    <div>
      <label className={labelClass} style={{ color: p.charcoal }} htmlFor={name}>{label}</label>
      <select id={name} value={formData[name]} onChange={(event) => setField(name, event.target.value)} className={inputClass}>
        <option value="">Select an option</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <ErrorText errors={errors} name={name} />
    </div>
  );

  const renderYesNo = (name, label, extra = []) => portalUx ? (<div><p className={labelClass}>{label}</p><ChoiceRadio label={label} options={["Yes", "No", ...extra]} value={formData[name]} onChange={(value) => setField(name, value)} /><ErrorText errors={errors} name={name} /></div>) : renderSelect(name, label, ["Yes", "No", ...extra]);

  const renderCheckboxGroup = (name, label, options, otherName) => (
    <div>
      <p className={labelClass} style={{ color: p.charcoal }}>{label}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {options.map((option) => (
          <label key={option} className="flex items-start gap-3 rounded-xl border bg-white px-4 py-3 text-sm" style={{ borderColor: p.border, color: p.charcoal }}>
            <input type="checkbox" checked={formData[name].includes(option)} onChange={() => toggleMultiSelect(name, option)} className="mt-1 h-4 w-4 rounded form-checkbox" style={{ accentColor: p.burgundy }} />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <ErrorText errors={errors} name={name} />
      {otherName && formData[name].includes("Other") ? <div className="mt-3"><input value={formData[otherName]} onChange={(event) => setField(otherName, event.target.value)} placeholder="Please specify" className={inputClass} /><ErrorText errors={errors} name={otherName} /></div> : null}
    </div>
  );

  if (submitted) {
    return (
      <section className="mx-auto max-w-4xl px-1 py-8 md:px-4" ref={publicUx || portalUx ? stepFocusRef : null} tabIndex={publicUx || portalUx ? -1 : undefined} aria-label={publicUx ? successTitle : undefined}>
        <div className="rounded-[2rem] border bg-white p-8 text-center shadow-sm" style={{ borderColor: p.border }}>
          <div aria-hidden="true" className="mls-request-success mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full text-2xl" style={{ backgroundColor: p.softGray, color: p.brandText }}>✓</div>
          <h1 className="text-3xl font-bold" style={{ color: p.charcoal }}>{successTitle}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6" style={{ color: p.charcoal }}>{successMessage}</p>
          <button type="button" onClick={reset} className="mt-6 rounded-full px-5 py-3 text-sm font-bold text-white" style={{ backgroundColor: p.burgundy }}>{resetLabel}</button>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6" aria-busy={publicUx ? isSubmitting : undefined}>
      {publicUx && <div className="rounded-2xl border p-4" style={{ borderColor: p.border }}><div className="mb-2 flex items-center justify-between gap-3 text-sm font-bold" style={{ color: p.charcoal }}><span>Request progress</span><span>Step {step} of 7</span></div><progress aria-label="Request progress" className="mls-request-progress" value={step} max={7} /></div>}
      <div key={step} ref={publicUx || portalUx ? stepFocusRef : null} tabIndex={publicUx || portalUx ? -1 : undefined} aria-label={publicUx ? `Request step ${step} of 7` : undefined} className={publicUx ? "mls-request-step scroll-mt-56" : undefined}>
      {step === 1 && <SectionCard step={1} title={portalUx ? "Client Email" : "Start Your Request"} subtitle={portalUx ? "Enter the new client’s email address." : "Enter your email first so MLS can follow up if more details are needed."} palette={p}>{renderInput("emailCapture", "Email Address", "email", "name@example.com")}</SectionCard>}

      {step === 2 && <SectionCard step={2} title="Contact & Billing Information" subtitle="Tell MLS who is requesting services and where billing should be directed." palette={p}>
        <div className="grid gap-5 md:grid-cols-2">{renderInput("fullName", "Full Name")}{renderInput("organizationName", "Organization / Company Name")}{renderInput("contactEmail", "Contact Email", "email")}{renderInput("phoneNumber", "Phone Number", "tel")}{renderInput("videoPhoneNumber", "Video Phone Number (optional)", "tel")}{renderSelect("preferredContact", "Preferred contact method", ["Email", "Phone", "Text", "Video Phone"])}</div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {renderTextarea("physicalAddress", "Physical Address", "Street, city, state, ZIP", 3)}
          <div>
            <label className="mb-3 flex items-start gap-3 text-sm font-semibold" style={{ color: p.charcoal }}><input type="checkbox" checked={formData.billingSameAsPhysical} onChange={(event) => setField("billingSameAsPhysical", event.target.checked)} className="mt-1 h-4 w-4 rounded form-checkbox" style={{ accentColor: p.burgundy }} /><span>Billing address is the same as physical address</span></label>
            {renderTextarea("billingAddress", "Billing Address", "Street, city, state, ZIP", 3)}
          </div>
        </div>
      </SectionCard>}

      {step === 3 && <SectionCard step={3} title="Assignment Details" subtitle="Include the core details needed to review availability and fit." palette={p}>
        <div className="grid gap-5 md:grid-cols-2">{renderSelect("serviceNeeded", "Service Needed", serviceOptions)}{renderSelect("setting", "Setting", settingOptions)}{formData.setting === "Other" ? renderInput("settingOther", "Describe the Other Setting", "text", "Describe the community, event, or environment") : null}{renderInput("assignmentDate", "Assignment Date", "date")}{renderInput("startTime", `Start Time · ${timeZoneAbbreviation(formData.timeZone)}`, "time")}{renderInput("endTime", `End Time · ${timeZoneAbbreviation(formData.timeZone)}`, "time")}<div><label className={labelClass} style={{ color: p.charcoal }} htmlFor="timeZone">Time Zone</label><TimeZoneSelect value={formData.timeZone} onChange={(value) => setField("timeZone", value)} className={inputClass} /><ErrorText errors={errors} name="timeZone" /></div><div><p className={labelClass} style={{ color: p.charcoal }}>Estimated Duration</p><div className="rounded-xl border bg-white px-4 py-3 text-sm" style={{ borderColor: p.border, color: p.charcoal }}>{derivedDuration || "Enter start and end time"}</div></div></div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">{locationFields(formData.serviceNeeded).map(({name,label,options,type,placeholder,autoComplete,readOnly,value,inputMode,maxLength,required,help})=><div key={name} className={type==="url"?"md:col-span-2":undefined}><label className={labelClass} style={{color:p.charcoal}} htmlFor={name}>{label}{required?" *":""}</label>{options?<select id={name} name={name} className={inputClass} value={formData[name]||""} required={required} autoComplete={autoComplete} onChange={e=>setField(name,e.target.value)}><option value="">Select a state</option>{options.map(option=><option key={option}>{option}</option>)}</select>:<input id={name} name={name} type={type||"text"} className={inputClass} value={value??formData[name]??""} onChange={e=>setField(name,e.target.value)} placeholder={placeholder} required={required} readOnly={readOnly} autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength}/>} {help&&<p className="mt-2 text-xs">{help}</p>}<ErrorText errors={errors} name={name}/></div>)}</div>
      </SectionCard>}

      {step === 4 && <SectionCard step={4} title="Communication Needs" subtitle="Share enough detail to support communication access while keeping consumer information need-to-know." palette={p}>
        <div className="grid gap-5 md:grid-cols-2">{renderInput("participantCount", "Estimated Participant Count")}{renderInput("consumerNames", "Deaf Participant Name(s), if appropriate / available")}{portalUx ? <div><p className={labelClass}>Hearing participants’ languages</p><ChoiceChecklist label="Hearing participants’ languages" options={LANGUAGE_OPTIONS} value={formData.hearingParticipantsLanguages} onChange={(value) => setField("hearingParticipantsLanguages", value)} /><ErrorText errors={errors} name="hearingParticipantsLanguages" /></div> : renderInput("hearingParticipantsLanguages", "Hearing Participants’ Primary Language(s)")}{renderYesNo("workedWithInterpreterBefore", "Has the consumer/client worked with an interpreter before?", ["Not sure"])}{renderYesNo("cdiOrAdditionalSupportNeeded", "Is a CDI or additional support needed?", ["Not sure"])}</div>
        <div className="mt-5 space-y-5">{renderCheckboxGroup("communicationStyles", "Communication Style(s)", communicationStyleOptions, "communicationStyleOther")}{renderCheckboxGroup("additionalConsiderations", "Additional Considerations", additionalConsiderationOptions, "additionalConsiderationsOther")}{renderTextarea("communicationNotes", "Additional Communication Notes", "Language preferences, accessibility needs, context, or other relevant details", 4)}</div>
      </SectionCard>}

      {step === 5 && <SectionCard step={5} title="Content & Preparation" subtitle="This helps MLS determine qualifications, teaming, and prep needs." palette={p}>
        <div className="space-y-5">{renderTextarea("assignmentDescription", "Assignment Description", "What will happen during the assignment?", 4)}<div className="grid gap-5 md:grid-cols-2">{renderYesNo("specializedContent", "Does this involve specialized content?", ["Not sure"])}{renderYesNo("materialsAvailable", "Are preparation materials available?", ["Not sure"])}{renderYesNo("highStakesSensitive", "Is this high-stakes or sensitive?", ["Not sure"])}</div>{renderTextarea("specializedTopics", "Specialized Topics / Terminology", "Medical terms, legal terms, product names, agenda topics, etc.", 3)}{renderTextarea("materialsList", "Available Materials", "Slides, scripts, agenda, speaker names, videos, product lists, etc.", 3)}{renderTextarea("interactionGoal", "Goal of the Interaction", "What should communication access support?", 3)}</div>
      </SectionCard>}

      {step === 6 && <SectionCard step={6} title="Logistics & Working Conditions" subtitle="These details help MLS promote effective and ethical service delivery." palette={p}>
        <div className="grid gap-5 md:grid-cols-2">{renderYesNo("exceedsTwoHours", "Does this exceed 2 hours?", ["Not sure"])}{renderYesNo("teamInterpreterArranged", "Is a team interpreter arranged?", ["Not sure"])}{renderYesNo("directVisualAccess", "Will there be direct visual access?", ["Not sure"])}{renderYesNo("movementBetweenLocations", "Will interpreters move between locations?", ["Not sure"])}</div>
        <div className="mt-5">{renderTextarea("environmentalFactors", "Environmental Factors", "Lighting, seating, audio, platform setup, PPE, visibility, background noise, room layout, etc.", 4)}</div>
      </SectionCard>}

      {step === 7 && <SectionCard step={7} title="Review & Submit" subtitle="Review the request before submitting. MLS will follow up after reviewing the details." palette={p}>
        <dl className="grid gap-4 md:grid-cols-2"><ReviewItem label="Requester" value={formData.fullName} palette={p} /><ReviewItem label="Organization" value={formData.organizationName} palette={p} /><ReviewItem label="Contact Email" value={formData.contactEmail || formData.emailCapture} palette={p} /><ReviewItem label="Phone" value={formData.phoneNumber} palette={p} /><ReviewItem label="Video Phone Number" value={formData.videoPhoneNumber} palette={p} /><ReviewItem label="Preferred contact method" value={formData.preferredContact} palette={p} /><ReviewItem label="Service" value={formData.serviceNeeded} palette={p} /><ReviewItem label="Setting" value={formData.setting === "Other" ? `Other: ${formData.settingOther}` : formData.setting} palette={p} /><ReviewItem label="Date" value={formData.assignmentDate} palette={p} /><ReviewItem label="Time" value={`${to12Hour(formData.startTime) || "—"} – ${to12Hour(formData.endTime) || "—"} · ${timeZoneLabel(formData.timeZone)}`} palette={p} /><ReviewItem label="Duration" value={derivedDuration} palette={p} /><ReviewItem label={formData.serviceNeeded==="In-Person Interpreting"?"Assignment address":formData.serviceNeeded==="Video Remote Interpreting"?"Virtual meeting link":"Delivery details"} value={locationReview(formData)} palette={p} /><ReviewItem label="Communication Styles" value={formData.communicationStyles.join(", ")} palette={p} /><ReviewItem label="Description" value={formData.assignmentDescription} palette={p} /></dl>
        {submitError ? <p role="alert" className="mt-5 rounded-2xl border px-4 py-3 text-sm font-semibold form-error">{submitError}</p> : null}
      </SectionCard>}
      </div>

      <div className="desk-actions flex flex-col gap-3 rounded-[1.5rem] border bg-white p-4 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: p.border }}>
        <div className="text-sm font-semibold" style={{ color: p.charcoal }}>{publicUx ? (step === 7 ? "Review before submitting" : `${7 - step} steps remaining`) : `Progress: Step ${step} of 7`}</div>
        <div className={publicUx ? "flex flex-wrap gap-3" : "flex gap-3"}>
          {step > 1 ? <button disabled={isSubmitting} type="button" onClick={() => setStep((current) => Math.max(current - 1, 1))} className="rounded-full border px-5 py-3 text-sm font-bold" style={{ borderColor: p.border, color: p.charcoal }}>Back</button> : null}
          {step < 7 ? <button type="button" onClick={() => validateStep(step) && setStep((current) => Math.min(current + 1, 7))} className="rounded-full px-5 py-3 text-sm font-bold text-white" style={{ backgroundColor: p.burgundy }}>Continue</button> : <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="rounded-full px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60" style={{ backgroundColor: p.burgundy }}>{isSubmitting ? "Submitting..." : submitLabel}</button>}
          {publicUx && isSubmitting && <span role="status" className="self-center text-sm" style={{ color: p.charcoal }}>Sending your request…</span>}
        </div>
      </div>
    </div>
  );
}
