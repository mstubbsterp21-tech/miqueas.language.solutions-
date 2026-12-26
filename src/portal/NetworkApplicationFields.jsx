import { ChoiceRadio } from "./ChoiceControls";
import { contractorOptions, rateOptions } from "../lib/interpreterNetworkOptions.js";
import { evaluationServicesOptions, evaluatorStatusOptions } from "../lib/interpreterNetworkEvaluator.js";
import { Field, INPUT } from "./ui";

export function EvaluatorFields({ draft, setDraft }) {
  const set = (field, value) => setDraft(current => ({ ...current, [field]: value }));
  return <>
    <Field name="Interpreter evaluator" group className="md:col-span-2">
      <ChoiceRadio label="Are you an interpreter evaluator?" options={evaluatorStatusOptions} value={draft.is_interpreter_evaluator} onChange={value => setDraft(current => ({ ...current, is_interpreter_evaluator: value, ...(value === "No" ? { interpreter_evaluator_experience: "", interpreter_evaluation_services_interest: "" } : {}) }))} />
    </Field>
    {draft.is_interpreter_evaluator === "Yes" && <>
      <Field name="Evaluator experience" className="md:col-span-2"><textarea className={INPUT} rows={3} value={draft.interpreter_evaluator_experience || ""} onChange={event => set("interpreter_evaluator_experience", event.target.value)} /></Field>
      <Field name="Interested in contracted MLS evaluation services?" group className="md:col-span-2"><ChoiceRadio label="Evaluation services interest" options={evaluationServicesOptions} value={draft.interpreter_evaluation_services_interest} onChange={value => set("interpreter_evaluation_services_interest", value)} /></Field>
    </>}
  </>;
}

export function ContractorFields({ draft, setDraft }) {
  return <>
    <Field name="Open to independent contracting?" group className="md:col-span-2"><ChoiceRadio label="Independent contractor" options={contractorOptions} value={draft.open_to_independent_contractor} onChange={value => setDraft(current => ({ ...current, open_to_independent_contractor: value }))} /></Field>
    <Field name="Comfortable with standard industry rates?" group className="md:col-span-2"><ChoiceRadio label="Standard industry rates" options={rateOptions} value={draft.comfortable_with_rates} onChange={value => setDraft(current => ({ ...current, comfortable_with_rates: value }))} /></Field>
  </>;
}

export function ApplicationLinks({ draft, setDraft, admin = false }) {
  return <>
    {[["resume_link", "Résumé link"], ["certifications_link", "Certifications / licenses link"], ["work_sample_link", "Work sample link"]].map(([key, label]) => <Field name={label} key={key}><input type="url" className={INPUT} placeholder="https://" value={draft[key] || ""} onChange={event => setDraft(current => ({ ...current, [key]: event.target.value }))} /></Field>)}
    {admin ? <Field name="Application certification"><span className="text-sm">{draft.certification_agreement === "Yes" ? "Confirmed by interpreter" : "Not confirmed"}</span></Field> : <label className="mls-choice-item md:col-span-2"><input type="checkbox" checked={draft.certification_agreement === "Yes"} onChange={event => setDraft(current => ({ ...current, certification_agreement: event.target.checked ? "Yes" : "No" }))} /><span>I certify that this information is accurate to the best of my knowledge and understand that submission does not guarantee subcontracting opportunities.</span></label>}
  </>;
}
