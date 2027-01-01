import { videoPhoneError, normalizeContactNumbers } from "../lib/phoneFormatting.js";
import PhoneInput from "./PhoneInput";
import { useEffect, useMemo, useRef, useState } from 'react';
import { contactOptions, credentialOptions, modalityOptions, experienceOptions, availabilityBlocks, yearsOptions, yesNoOptions, assignmentOptions, contractorOptions, insuranceOptions, rateOptions } from '../lib/interpreterNetworkOptions.js';
import { interpreterPhoneError } from '../lib/interpreterNetworkContact.js';
import { evaluatorResponses, evaluatorStatusOptions, evaluationServicesOptions } from '../lib/interpreterNetworkEvaluator.js';

const defaultPalette = {
  burgundy: '#721100',
  gold: '#dd7d00',
  charcoal: '#464747',
  white: '#ffffff',
  softGray: '#f5f5f5',
  border: '#e5e5e5',
};

const initialFormData = {
  formType: 'interpreter',
  fullName: '',
  organizationName: '',
  emailAddress: '',
  phoneNumber: '',
  videoPhoneNumber: '',
  city: '', state: '', postalCode: '',
  preferredMethodOfContact: [],

  credentials: [],
  otherCredential: '',
  stateLicense: '',
  stateLicenseDetails: '',
  yearsExperience: '',
  educationITP: '',

  primaryModalities: [],
  otherModality: '',
  areasOfExperience: [],
  challengingSituationDescription: '',
  isInterpreterEvaluator: '',
  interpreterEvaluatorExperience: '',
  interpreterEvaluationServicesInterest: '',

  sundayAvailability: [],
  mondayAvailability: [],
  tuesdayAvailability: [],
  wednesdayAvailability: [],
  thursdayAvailability: [],
  fridayAvailability: [],
  saturdayAvailability: [],
  assignmentTypePreference: '',
  willingToTravel: '',
  technicalReadinessConfirmed: '',

  resumeLink: '',
  certificationsLink: '',
  workSampleLink: '',

  openToIndependentContractor: '',
  professionalLiabilityInsurance: '',
  comfortableWithStandardIndustryRates: '',
  certificationAgreement: false,
};

const networkDraftKey = "mls-network-contact-v1";
const networkDraftKeys = ["fullName","organizationName","emailAddress","phoneNumber","videoPhoneNumber","city","state","postalCode"];
function loadNetworkDraft() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(networkDraftKey) || "null");
    return stored && typeof stored === "object" ? Object.fromEntries(networkDraftKeys.filter(k=>typeof stored[k]==="string").map(k=>[k,stored[k]])) : null;
  } catch { return null; }
}

const dayConfigs = [
  ['Sunday', 'sundayAvailability'],
  ['Monday', 'mondayAvailability'],
  ['Tuesday', 'tuesdayAvailability'],
  ['Wednesday', 'wednesdayAvailability'],
  ['Thursday', 'thursdayAvailability'],
  ['Friday', 'fridayAvailability'],
  ['Saturday', 'saturdayAvailability'],
];

function ErrorText({ errors, name }) {
  if (!errors[name]) return null;
  return <p id={`${name}-error`} className="mt-2 text-xs font-medium form-error" role="alert">{errors[name]}</p>;
}

function SectionCard({ title, subtitle, children, borderColor, titleColor }) {
  return (
    <div className="mls-application-card border bg-white p-5 md:p-8" style={{ borderColor }}>
      <div className="mb-6">
<h2 className="text-2xl font-bold" style={{ color: titleColor }}>
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-2 max-w-3xl text-sm leading-6" style={{ color: titleColor }}>
            {subtitle}
          </p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function CheckboxGroup({ options, values, onToggle, otherValue, onOtherChange, palette }) {
  return (
    <div className="space-y-3">
      {options.map((option) => {
        const checked = values.includes(option);
        const isOther = option === 'Other';
        return (
          <div key={option}>
            <label className="flex items-start gap-3 text-sm" style={{ color: palette.charcoal }}>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(option)}
                className="mt-1 h-4 w-4 rounded form-checkbox"
                style={{ accentColor: palette.burgundy }}
              />
              <span>{option}</span>
            </label>
            {isOther && checked && (
              <input
                type="text"
                value={otherValue}
                onChange={(e) => onOtherChange(e.target.value)}
                placeholder="Please specify"
                className="mt-3 w-full rounded-xl border px-4 py-3 text-sm outline-none transition form-input"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function RadioGroup({ name, options, value, onChange, palette }) {
  return (
    <div className="space-y-3">
      {options.map((option) => (
        <label key={option} className="flex items-start gap-3 text-sm" style={{ color: palette.charcoal }}>
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={(e) => onChange(e.target.value)}
            className="mt-1 h-4 w-4"
            style={{ accentColor: palette.burgundy }}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

function formatJoined(values, otherValue) {
  return values
    .map((value) => (value === 'Other' && otherValue ? `Other: ${otherValue}` : value))
    .join(', ');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isValidOptionalUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;

  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function InterpreterNetworkFormOptional({ palette = defaultPalette }) {
  const p = { ...defaultPalette, ...palette };
  const totalSteps = 7;
  const scriptUrl =
    import.meta.env.VITE_GOOGLE_SCRIPT_URL ||
    'https://script.google.com/macros/s/AKfycbwVCk2VeLlWlMFDY5r_SIR3nSgv4vQ7mOVZ2jmF5vacH3AP50BixZh-IdVqryu0LJ0/exec';

  const [step, setStep] = useState(1);
  const previousStep = useRef(step);
  const stepRef = useRef(null);
  const questionsRef = useRef(null);
  const scrollToValidationError = useRef(false);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (previousStep.current !== step) {
      if (questionsRef.current) questionsRef.current.scrollTop = 0;
      stepRef.current?.focus({ preventScroll: true });
    }
    previousStep.current = step;
  }, [step]);
  useEffect(() => {
    if (!scrollToValidationError.current) return;
    scrollToValidationError.current = false;
    const panel = questionsRef.current;
    const firstError = panel?.querySelector('[role="alert"]');
    if (panel && firstError) {
      panel.scrollTop += firstError.getBoundingClientRect().top - panel.getBoundingClientRect().top - 80;
      const control = document.getElementById(firstError.id.replace(/-error$/, "")) || firstError.parentElement?.querySelector("input,select,textarea");
      control?.focus({preventScroll:true});
    }
  }, [errors]);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(()=>({...initialFormData,...loadNetworkDraft()}));
  const [rememberContact, setRememberContact] = useState(()=>Boolean(loadNetworkDraft()));
  useEffect(()=>{
    try {
      if(rememberContact&&!submitted)sessionStorage.setItem(networkDraftKey,JSON.stringify(Object.fromEntries(networkDraftKeys.map(k=>[k,formData[k]]))));
      else sessionStorage.removeItem(networkDraftKey);
    } catch { /* private browser storage may be unavailable */ }
  },[formData,rememberContact,submitted]);

  const inputClass = 'w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-transparent focus:ring-2 form-input';
  const textareaClass = 'w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-transparent focus:ring-2 form-input';
  const labelClass = 'mb-2 block text-sm font-semibold';

  const preferredContactJoined = useMemo(
    () => formData.preferredMethodOfContact.join(', '),
    [formData.preferredMethodOfContact]
  );

  const setField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const setEvaluatorStatus = (value) => {
    setFormData((prev) => ({
      ...prev,
      isInterpreterEvaluator: value,
      ...(value !== 'Yes' && { interpreterEvaluatorExperience: '', interpreterEvaluationServicesInterest: '' }),
    }));
    setErrors((prev) => ({ ...prev, isInterpreterEvaluator: '' }));
  };

  const toggleMultiSelect = (field, value) => {
    setFormData((prev) => {
      const exists = prev[field].includes(value);
      const nextValues = exists ? prev[field].filter((item) => item !== value) : [...prev[field], value];
      const resets = {};
      if (field === 'credentials' && exists && value === 'Other') resets.otherCredential = '';
      if (field === 'primaryModalities' && exists && value === 'Other') resets.otherModality = '';
      return { ...prev, [field]: nextValues, ...resets };
    });
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const getStepErrors = (currentStep) => {
    const nextErrors = {};

    if (currentStep === 1) {
      if (!formData.fullName.trim()) nextErrors.fullName = 'Full name is required.';
      if (!formData.emailAddress.trim()) {
        nextErrors.emailAddress = 'Email address is required.';
      } else if (!isValidEmail(formData.emailAddress)) {
        nextErrors.emailAddress = 'Enter a valid email address.';
      }
      const phoneError = interpreterPhoneError(formData.phoneNumber);
      if (phoneError) nextErrors.phoneNumber = phoneError;
      if (videoPhoneError(formData.videoPhoneNumber)) nextErrors.videoPhoneNumber = videoPhoneError(formData.videoPhoneNumber);
      for (const key of ['city','state','postalCode']) if (!formData[key]?.trim()) nextErrors[key] = 'Required.';
      if (formData.preferredMethodOfContact.length === 0) {
        nextErrors.preferredMethodOfContact = 'Select at least one preferred contact method.';
      }
    }

    if (currentStep === 2) {
      if (formData.credentials.length === 0) nextErrors.credentials = 'Select at least one credential option.';
      if (formData.credentials.includes('Other') && !formData.otherCredential.trim()) {
        nextErrors.otherCredential = 'Please specify your other credential.';
      }
      if (!formData.stateLicense) nextErrors.stateLicense = 'Please select whether you hold a state license.';
      if (formData.stateLicense === 'Yes' && !formData.stateLicenseDetails.trim()) {
        nextErrors.stateLicenseDetails = 'Please specify your state license.';
      }
      if (!formData.yearsExperience) nextErrors.yearsExperience = 'Please select your experience level.';
      if (!formData.educationITP.trim()) nextErrors.educationITP = 'Education / interpreter training information is required.';
    }

    if (currentStep === 3) {
      if (!evaluatorStatusOptions.includes(formData.isInterpreterEvaluator)) {
        nextErrors.isInterpreterEvaluator = 'Select Yes or No.';
      }

      if (formData.primaryModalities.length === 0) nextErrors.primaryModalities = 'Select at least one modality.';
      if (formData.primaryModalities.includes('Other') && !formData.otherModality.trim()) {
        nextErrors.otherModality = 'Please specify the other modality.';
      }
      if (formData.areasOfExperience.length === 0) nextErrors.areasOfExperience = 'Select at least one area of experience.';
      if (!formData.challengingSituationDescription.trim()) {
        nextErrors.challengingSituationDescription = 'Please describe one challenging situation you handled.';
      }
    }

    if (currentStep === 4) {
      const missingDays = dayConfigs.filter(([, key]) => formData[key].length === 0).map(([label]) => label);
      if (missingDays.length > 0) {
        nextErrors.availability = `Select availability for: ${missingDays.join(', ')}.`;
      }
      if (!formData.assignmentTypePreference) {
        nextErrors.assignmentTypePreference = 'Please select your assignment type preference.';
      }
      if (!formData.willingToTravel) nextErrors.willingToTravel = 'Please select whether you are willing to travel.';
      if (!formData.technicalReadinessConfirmed) nextErrors.technicalReadinessConfirmed = 'Please confirm your technical readiness.';
    }

    if (currentStep === 5) {
      const optionalLinks = [
        ['resumeLink', 'resume link'],
        ['certificationsLink', 'certifications / licenses link'],
        ['workSampleLink', 'work sample link'],
      ];

      optionalLinks.forEach(([field, label]) => {
        if (!isValidOptionalUrl(formData[field])) {
          nextErrors[field] = `Enter a valid ${label} beginning with http:// or https://.`;
        }
      });
    }

    if (currentStep === 6) {
      if (!formData.openToIndependentContractor) {
        nextErrors.openToIndependentContractor = 'Please select an option.';
      }
      if (!formData.professionalLiabilityInsurance) {
        nextErrors.professionalLiabilityInsurance = 'Please select an option.';
      }
      if (!formData.comfortableWithStandardIndustryRates) {
        nextErrors.comfortableWithStandardIndustryRates = 'Please select an option.';
      }
    }

    if (currentStep === 7) {
      if (!formData.certificationAgreement) {
        nextErrors.certificationAgreement = 'You must certify the information before submitting.';
      }
    }

    return nextErrors;
  };

  const validateStep = (currentStep) => {
    const nextErrors = getStepErrors(currentStep);
    scrollToValidationError.current = Object.keys(nextErrors).length > 0;
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateAllSteps = () => {
    for (let currentStep = 1; currentStep <= totalSteps; currentStep += 1) {
      const nextErrors = getStepErrors(currentStep);
      if (Object.keys(nextErrors).length > 0) {
        scrollToValidationError.current = true;
        setErrors(nextErrors);
        setStep(currentStep);
        return false;
      }
    }
    setErrors({});
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) setStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateAllSteps()) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const encodedData = new URLSearchParams();
      const { isInterpreterEvaluator, interpreterEvaluatorExperience, interpreterEvaluationServicesInterest, ...otherAnswers } = formData;
      const payload = {
        ...normalizeContactNumbers(otherAnswers),
        ...evaluatorResponses({ isInterpreterEvaluator, interpreterEvaluatorExperience, interpreterEvaluationServicesInterest }),
        // The existing Sheets receiver stores these three address components in one column.
        currentLocation: [formData.city, formData.state, formData.postalCode].join(', '),
        preferredMethodOfContact: preferredContactJoined,
        credentials: formatJoined(formData.credentials, formData.otherCredential),
        primaryModalities: formatJoined(formData.primaryModalities, formData.otherModality),
        areasOfExperience: formData.areasOfExperience.join(', '),
      };

      dayConfigs.forEach(([, key]) => {
        payload[key] = formData[key].join(', ');
      });

      Object.entries(payload).forEach(([key, value]) => {
        if (typeof value === 'boolean') {
          encodedData.append(key, value ? 'Yes' : 'No');
        } else {
          encodedData.append(key, value ?? '');
        }
      });

      const response = await fetch(scriptUrl, {
        method: 'POST',
        body: encodedData,
      });

      const result = await response.json();
      if (!response.ok || result.status !== 'success') {
        setSubmitError(result?.message || 'Unable to submit form. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setSubmitted(true);
      setIsSubmitting(false);
    } catch (error) {
      console.error('Interpreter submission error', error);
      setSubmitError('Unable to submit form. Please check your connection and try again.');
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <section className="mx-auto max-w-4xl px-5 py-6 md:px-8">
        <div className="rounded-[2rem] border bg-white p-8 text-center shadow-sm" style={{ borderColor: p.border }}>
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full text-2xl" style={{ backgroundColor: p.softGray, color: p.brandText }}>✓</div>
          <h2 className="text-3xl font-bold" style={{ color: p.charcoal }}>Application Submitted</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6" style={{ color: p.charcoal }}>
            Thank you for your interest in joining the Miqueas Language Solutions interpreter network.
            Your submission has been received and will be reviewed based on qualifications, experience,
            availability, and overall fit for future subcontracting opportunities.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6" style={{ color: p.charcoal }}>
            Only qualified applicants will be contacted when opportunities arise or when additional follow-up is needed.
          </p>
          <button
            type="button"
            onClick={() => {
              setFormData(initialFormData);
              setErrors({});
              setSubmitError('');
              setSubmitted(false);
              setStep(1);
              setIsSubmitting(false);
            }}
            className="btn btn-primary mt-6"
          >
            Submit Another Application
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mls-premium-application mx-auto max-w-4xl px-5 py-10 md:px-8 md:py-14">
      <header className="mb-7 mls-network-application-intro">

        <h1 className="mt-3" style={{ color: p.charcoal }}>Join Our Interpreter Network</h1>
        <p className="mls-premium-copy mt-4">Apply to provide subcontracted interpreting or translation services with MLS. Have your credentials and availability handy.</p>
        <p className="mt-3 text-sm leading-6" style={{ color: p.charcoal }}>Résumé, credential and sample links are optional. Only qualified applicants will be contacted for next steps.</p>
      </header>
      <form onSubmit={handleSubmit} className="space-y-5 mls-network-application-form" aria-busy={isSubmitting}>
        <div ref={stepRef} tabIndex={-1} className="mls-application-card mls-network-form-progress scroll-mt-6 border p-4" style={{ borderColor: p.border, color: p.charcoal }}>
          <div className="mb-2 flex items-center justify-between gap-3 text-sm font-bold"><span>Application progress</span><span>Step {step} of {totalSteps}</span></div>
          <progress aria-label="Application progress" className="mls-application-progress" value={step} max={totalSteps} />
          <p className="mt-3 text-xs font-medium form-note">* Indicates required information</p>
        </div>

        <div className="mls-network-form-questions" ref={questionsRef} role="region" aria-label="Application questions" tabIndex={0}>
        {step === 1 && (
          <SectionCard step={1} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Contact Information" subtitle="Start with the best contact details to use for future subcontracting opportunities.">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label htmlFor="fullName" className={labelClass}>Full Name *</label>
                <input id="fullName" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "fullName-error" : undefined} autoComplete="name" type="text" value={formData.fullName} onChange={(e) => setField('fullName', e.target.value)} className={inputClass} />
                <ErrorText errors={errors} name="fullName" />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="organizationName" className={labelClass}>Organization / Company Name</label>
                <input id="organizationName" aria-invalid={Boolean(errors.organizationName)} aria-describedby={errors.organizationName ? "organizationName-error" : undefined} autoComplete="organization" type="text" value={formData.organizationName} onChange={(e) => setField('organizationName', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="emailAddress" className={labelClass}>Email Address *</label>
                <input id="emailAddress" aria-invalid={Boolean(errors.emailAddress)} aria-describedby={errors.emailAddress ? "emailAddress-error" : undefined} autoComplete="email" type="email" value={formData.emailAddress} onChange={(e) => setField('emailAddress', e.target.value)} className={inputClass} />
                <ErrorText errors={errors} name="emailAddress" />
              </div>
              <div>
                <label htmlFor="phoneNumber" className={labelClass}>Phone Number *</label>
                <PhoneInput id="phoneNumber" aria-invalid={Boolean(errors.phoneNumber)} aria-describedby={errors.phoneNumber ? "phoneNumber-error" : undefined} name="phoneNumber" type="tel" autoComplete="tel" required
                  value={formData.phoneNumber} onChange={(e) => setField('phoneNumber', e.target.value)} className={inputClass} />
                <ErrorText errors={errors} name="phoneNumber" />
              </div>
              <div>
                <label htmlFor="videoPhoneNumber" className={labelClass}>Video Phone Number (optional)</label>
                <PhoneInput id="videoPhoneNumber" name="videoPhoneNumber" video value={formData.videoPhoneNumber} onChange={(e) => setField("videoPhoneNumber", e.target.value)} className={inputClass} aria-invalid={Boolean(errors.videoPhoneNumber)} />
                <ErrorText errors={errors} name="videoPhoneNumber" />
              </div>
              <div className="md:col-span-2">
                <div className="grid gap-3 sm:grid-cols-3">
                  {[['city','City','address-level2'],['state','State / Province','address-level1'],['postalCode','Postal Code','postal-code']].map(([key,label,autocomplete])=><div key={key}>
                    <label htmlFor={key} className={labelClass}>{label} *</label>
                    <input id={key} type="text" autoComplete={autocomplete} value={formData[key] || ''} onChange={e=>setField(key,e.target.value)} className={inputClass} aria-invalid={Boolean(errors[key])} />
                    <ErrorText errors={errors} name={key} />
                  </div>)}
                </div>
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Preferred Method of Contact *</label>
                <div className="space-y-3">
                  {contactOptions.map((option) => (
                    <label key={option} className="flex items-start gap-3 text-sm" style={{ color: p.charcoal }}>
                      <input type="checkbox" checked={formData.preferredMethodOfContact.includes(option)} onChange={() => toggleMultiSelect('preferredMethodOfContact', option)} className="mt-1 h-4 w-4 rounded form-checkbox" style={{ accentColor: p.burgundy }} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                <ErrorText errors={errors} name="preferredMethodOfContact" />
              </div>
            </div>
            <div className="mls-public-draft mt-4 border-t pt-3">
              <label><input type="checkbox" checked={rememberContact} onChange={e=>setRememberContact(e.target.checked)}/> Remember contact details in this tab</label>
              <p>Optional. Credentials, availability and document links are not stored. Uncheck to remove saved contact details.</p>
            </div>
          </SectionCard>
        )}

        {step === 2 && (
          <SectionCard step={2} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Credentials & Qualifications" subtitle="Share the core qualification details that help determine fit for future assignments.">
            <div className="space-y-6">
              <div>
                <label className={labelClass}>What are your credentials? *</label>
                <p className="mb-3 text-sm italic" style={{ color: p.charcoal }}>(Please check all that apply.)</p>
                <CheckboxGroup options={credentialOptions} values={formData.credentials} onToggle={(value) => toggleMultiSelect('credentials', value)} otherValue={formData.otherCredential} onOtherChange={(value) => setField('otherCredential', value)} palette={p} />
                <ErrorText errors={errors} name="credentials" />
                <ErrorText errors={errors} name="otherCredential" />
              </div>
              <div>
                <label className={labelClass}>Do you hold any state license? *</label>
                <RadioGroup name="stateLicense" options={yesNoOptions} value={formData.stateLicense} onChange={(value) => setField('stateLicense', value)} palette={p} />
                <ErrorText errors={errors} name="stateLicense" />
              </div>
              {formData.stateLicense === 'Yes' && (
                <div>
                  <label htmlFor="stateLicenseDetails" className={labelClass}>If yes, please specify *</label>
                  <input id="stateLicenseDetails" type="text" value={formData.stateLicenseDetails} onChange={(e) => setField('stateLicenseDetails', e.target.value)} className={inputClass} />
                  <ErrorText errors={errors} name="stateLicenseDetails" />
                </div>
              )}
              <div>
                <label htmlFor="yearsExperience" className={labelClass}>Years of interpreting / translating experience *</label>
                <select id="yearsExperience" value={formData.yearsExperience} onChange={(e) => setField('yearsExperience', e.target.value)} className={inputClass}>
                  <option value="">Choose</option>
                  {yearsOptions.map(option => <option key={option}>{option}</option>)}
                </select>
                <ErrorText errors={errors} name="yearsExperience" />
              </div>
              <div>
                <label htmlFor="educationITP" className={labelClass}>Education / Interpreter Training Program *</label>
                <textarea id="educationITP" rows={4} value={formData.educationITP} onChange={(e) => setField('educationITP', e.target.value)} className={textareaClass} />
                <ErrorText errors={errors} name="educationITP" />
              </div>
            </div>
          </SectionCard>
        )}

        {step === 3 && (
          <SectionCard step={3} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Skills & Specializations" subtitle="This section helps identify what settings and communication demands you are best equipped to handle.">
            <div className="space-y-6">
              <div>
                <label className={labelClass}>Primary interpreting / transliterating / translation modalities *</label>
                <CheckboxGroup options={modalityOptions} values={formData.primaryModalities} onToggle={(value) => toggleMultiSelect('primaryModalities', value)} otherValue={formData.otherModality} onOtherChange={(value) => setField('otherModality', value)} palette={p} />
                <ErrorText errors={errors} name="primaryModalities" />
                <ErrorText errors={errors} name="otherModality" />
              </div>
              <div>
                <label className={labelClass}>Areas of experience *</label>
                <div className="grid gap-3 md:grid-cols-2">
                  {experienceOptions.map((option) => (
                    <label key={option} className="flex items-start gap-3 text-sm" style={{ color: p.charcoal }}>
                      <input type="checkbox" checked={formData.areasOfExperience.includes(option)} onChange={() => toggleMultiSelect('areasOfExperience', option)} className="mt-1 h-4 w-4 rounded form-checkbox" style={{ accentColor: p.burgundy }} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                <ErrorText errors={errors} name="areasOfExperience" />
              </div>
              <div>
                <label htmlFor="challengingSituationDescription" className={labelClass}>Briefly describe one challenging interpreting situation you've handled. *</label>
                <textarea id="challengingSituationDescription" rows={5} value={formData.challengingSituationDescription} onChange={(e) => setField('challengingSituationDescription', e.target.value)} className={textareaClass} />
                <ErrorText errors={errors} name="challengingSituationDescription" />
              </div>
              <fieldset aria-describedby={errors.isInterpreterEvaluator ? 'isInterpreterEvaluator-error' : undefined}>
                <legend className={labelClass}>Are you an interpreter evaluator? *</legend>
                <div className="space-y-3">
                  {evaluatorStatusOptions.map((option) => (
                    <label key={option} className="flex items-start gap-3 text-sm" style={{ color: p.charcoal }}>
                      <input type="radio" name="isInterpreterEvaluator" value={option} required
                        checked={formData.isInterpreterEvaluator === option}
                        onChange={() => setEvaluatorStatus(option)}
                        aria-invalid={Boolean(errors.isInterpreterEvaluator)}
                        className="mt-1 h-4 w-4" style={{ accentColor: p.burgundy }} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                <ErrorText errors={errors} name="isInterpreterEvaluator" />
              </fieldset>
              {formData.isInterpreterEvaluator === 'Yes' && (
                <div className="space-y-6">
                  <div>
                    <label htmlFor="interpreterEvaluatorExperience" className={labelClass}>Please briefly describe your experience below.</label>
                    <textarea id="interpreterEvaluatorExperience" name="interpreterEvaluatorExperience" rows={4}
                      value={formData.interpreterEvaluatorExperience}
                      onChange={(e) => setField('interpreterEvaluatorExperience', e.target.value)}
                      className={textareaClass} />
                  </div>
                  <fieldset>
                    <legend className={labelClass}>Would you like to offer contracted interpreter evaluation services to MLS?</legend>
                    <div className="space-y-3">
                      {evaluationServicesOptions.map((option) => (
                        <label key={option} className="flex items-start gap-3 text-sm" style={{ color: p.charcoal }}>
                          <input type="radio" name="interpreterEvaluationServicesInterest" value={option}
                            checked={formData.interpreterEvaluationServicesInterest === option}
                            onChange={() => setField('interpreterEvaluationServicesInterest', option)}
                            className="mt-1 h-4 w-4" style={{ accentColor: p.burgundy }} />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              )}
            </div>
          </SectionCard>
        )}

        {step === 4 && (
          <SectionCard step={4} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Availability & Preferences" subtitle="Share when and how you are generally available so future requests can be matched more efficiently.">
            <div className="space-y-6">
              <div>
                <label className={labelClass}>Availability *</label>
                <div className="mls-network-availability grid gap-3 rounded-2xl border p-3 sm:p-5" style={{ borderColor: p.border }}>
                  {dayConfigs.map(([label, key]) => (
                    <div key={key} className="rounded-xl border p-3" style={{ borderColor: p.border }}>
                      <p className="mb-3 text-sm font-semibold" style={{ color: p.charcoal }}>{label}</p>
                      <div className="grid gap-1 grid-cols-2">
                        {availabilityBlocks.map((option) => (
                          <label key={option} className="flex min-h-11 items-center gap-2 text-sm" style={{ color: p.charcoal }}>
                            <input type="checkbox" checked={formData[key].includes(option)} onChange={() => toggleMultiSelect(key, option)} className="mt-1 h-4 w-4 rounded form-checkbox" style={{ accentColor: p.burgundy }} />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <ErrorText errors={errors} name="availability" />
              </div>
              <div>
                <label className={labelClass}>Preferred assignment type *</label>
                <RadioGroup name="assignmentTypePreference" options={assignmentOptions} value={formData.assignmentTypePreference} onChange={(value) => setField('assignmentTypePreference', value)} palette={p} />
                <ErrorText errors={errors} name="assignmentTypePreference" />
              </div>
              <div>
                <label className={labelClass}>I am willing to travel for my assignments. *</label>
                <RadioGroup name="willingToTravel" options={yesNoOptions} value={formData.willingToTravel} onChange={(value) => setField('willingToTravel', value)} palette={p} />
                <ErrorText errors={errors} name="willingToTravel" />
              </div>
              <div>
                <label className={labelClass}>I confirm that I meet these technical requirements and can maintain a professional VRI workspace. *</label>
                <div className="rounded-2xl border p-5 text-sm leading-6 form-hint">
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Minimum 25 Mbps download / 10 Mbps upload</li>
                    <li>Stable wired Ethernet connection preferred</li>
                    <li>HD webcam at eye level with clear signing space</li>
                    <li>Clear headset audio with minimal background noise</li>
                    <li>Professional lighting and a neutral, distraction-free background</li>
                    <li>Laptop or desktop capable of running VRI platforms smoothly</li>
                  </ul>
                </div>
                <div className="mt-4">
                  <RadioGroup name="technicalReadinessConfirmed" options={yesNoOptions} value={formData.technicalReadinessConfirmed} onChange={(value) => setField('technicalReadinessConfirmed', value)} palette={p} />
                </div>
                <ErrorText errors={errors} name="technicalReadinessConfirmed" />
              </div>
            </div>
          </SectionCard>
        )}

        {step === 5 && (
          <SectionCard step={5} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Documents & Sample Links" subtitle="Share direct links to your materials if available. You can still submit the form without links.">
            <div className="space-y-6">
              <div>
                <label htmlFor="resumeLink" className={labelClass}>Resume link</label>
                <input id="resumeLink" type="url" value={formData.resumeLink} onChange={(e) => setField('resumeLink', e.target.value)} className={inputClass} placeholder="https://drive.google.com/..., Dropbox, OneDrive, etc." />
                <ErrorText errors={errors} name="resumeLink" />
              </div>
              <div>
                <label htmlFor="certificationsLink" className={labelClass}>Certifications / licenses link</label>
                <input id="certificationsLink" type="url" value={formData.certificationsLink} onChange={(e) => setField('certificationsLink', e.target.value)} className={inputClass} placeholder="https://drive.google.com/..., Dropbox, OneDrive, etc." />
                <ErrorText errors={errors} name="certificationsLink" />
              </div>
              <div>
                <label htmlFor="workSampleLink" className={labelClass}>Work sample link</label>
                <div className="mb-3 rounded-2xl border p-5 text-sm leading-6 form-hint">
                  <p className="font-medium">Submission guidelines:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    <li>Keep the sample concise and professional.</li>
                    <li>Do not include identifying or sensitive consumer information.</li>
                    <li>Use clear visibility of face, hands, and signing space.</li>
                    <li>Provide original source material links when relevant.</li>
                    <li>Submissions should reflect your own independent work.</li>
                  </ul>
                </div>
                <input id="workSampleLink" type="url" value={formData.workSampleLink} onChange={(e) => setField('workSampleLink', e.target.value)} className={inputClass} placeholder="https://youtube.com/..., Google Drive, Dropbox, OneDrive, etc." />
                <ErrorText errors={errors} name="workSampleLink" />
              </div>
            </div>
          </SectionCard>
        )}

        {step === 6 && (
          <SectionCard step={6} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Work Preferences" subtitle="These answers help determine whether a future opportunity is operationally aligned before outreach happens.">
            <div className="space-y-6">
              <div>
                <label className={labelClass}>Are you open to working as an independent contractor? *</label>
                <RadioGroup name="openToIndependentContractor" options={contractorOptions} value={formData.openToIndependentContractor} onChange={(value) => setField('openToIndependentContractor', value)} palette={p} />
                <ErrorText errors={errors} name="openToIndependentContractor" />
              </div>
              <div>
                <label className={labelClass}>Do you currently carry professional liability insurance? *</label>
                <RadioGroup name="professionalLiabilityInsurance" options={insuranceOptions} value={formData.professionalLiabilityInsurance} onChange={(value) => setField('professionalLiabilityInsurance', value)} palette={p} />
                <ErrorText errors={errors} name="professionalLiabilityInsurance" />
              </div>
              <div>
                <label className={labelClass}>Are you comfortable with standard industry rates based on experience and assignment type? *</label>
                <RadioGroup name="comfortableWithStandardIndustryRates" options={rateOptions} value={formData.comfortableWithStandardIndustryRates} onChange={(value) => setField('comfortableWithStandardIndustryRates', value)} palette={p} />
                <ErrorText errors={errors} name="comfortableWithStandardIndustryRates" />
              </div>
            </div>
          </SectionCard>
        )}

        {step === 7 && (
          <SectionCard step={7} totalSteps={totalSteps} borderColor={p.border} titleColor={p.charcoal} title="Certification & Submission" subtitle="Confirm that the information you provided is accurate before submitting.">
            <div className="space-y-5">
              <label className="flex items-start gap-3 text-sm leading-6" style={{ color: p.charcoal }}>
                <input
                  type="checkbox"
                  checked={formData.certificationAgreement}
                  onChange={(e) => setField('certificationAgreement', e.target.checked)}
                  className="mt-1 h-4 w-4 rounded form-checkbox"
                  style={{ accentColor: p.burgundy }}
                />
                <span>
                  I certify that the information provided is accurate to the best of my knowledge and understand that submitting this form does not guarantee subcontracting opportunities.
                </span>
              </label>
              <ErrorText errors={errors} name="certificationAgreement" />
              {submitError ? <p className="text-sm font-medium form-error">{submitError}</p> : null}
            </div>
          </SectionCard>
        )}

        </div>
        <div className="mls-network-form-controls flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={handleBack} disabled={step === 1 || isSubmitting} className="btn btn-secondary disabled:cursor-not-allowed disabled:opacity-50">
            Back
          </button>
          {step < totalSteps ? (
            <button type="button" onClick={handleNext} className="btn btn-primary">
              Next
            </button>
          ) : (
            <button type="submit" disabled={isSubmitting} className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-70">
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
