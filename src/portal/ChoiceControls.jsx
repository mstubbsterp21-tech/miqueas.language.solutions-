import { useId, useState } from "react";
const INPUT = "mls-input w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base font-medium text-slate-800 outline-none transition sm:text-sm focus:border-[#dd7d00] focus:ring-4 focus:ring-[#dd7d00]/10";
const cx = (...values) => values.filter(Boolean).join(" ");

const stateCodes = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI".split(" ");
const stateNames = "Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|American Samoa|Guam|Northern Mariana Islands|Puerto Rico|US Virgin Islands".split("|");
export const STATE_OPTIONS = stateCodes.map((value, index) => ({ value, label: `${stateNames[index]} (${value})` }));
export const INDUSTRY_OPTIONS = ["Healthcare", "Education", "Business / Corporate", "Government", "Legal", "Nonprofit", "Community", "Hospitality / Travel", "Technology", "Individual / Personal"];
export const LANGUAGE_OPTIONS = ["English", "Spanish", "French", "Portuguese", "Haitian Creole", "Other"];
export const TRAVEL_OPTIONS = ["10 miles", "25 miles", "30 miles", "50 miles", "75 miles", "100 miles", "Statewide", "Negotiable"];
export const WEEKLY_OPTIONS = ["Morning (6AM-12PM)", "Afternoon (12PM-6PM)", "Evening (6PM-12AM)", "Overnight (12AM-6AM)", "Unavailable"];

// Keep comma-separated profile fields compatible with the existing API, including
// labels that contain commas inside parentheses and existing custom values.
export function splitChoices(value) {
  return String(value || "").split(/,(?![^()]*\))/).map((item) => item.trim()).filter(Boolean);
}

export function ChoiceSelect({ value = "", onChange, options, required = false, custom = true, className = "", label }) {
  const [customMode, setCustomMode] = useState(false);
  const current = String(value || "");
  const items = options.map((option) => typeof option === "string" ? { value: option, label: option } : option);
  const existing = current && !items.some((item) => item.value === current);
  const id = useId();
  const other = "__mls_custom__";
  return <div className={cx("mls-choice-select", className)}>
    <select className={INPUT} id={id} aria-label={label} required={required && !customMode} value={customMode ? other : current} onChange={(event) => {
      if (event.target.value === other) { setCustomMode(true); onChange(""); }
      else { setCustomMode(false); onChange(event.target.value); }
    }}>
      <option value="">Select…</option>
      {items.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      {existing && <option value={current}>{current}</option>}
      {custom && <option value={other}>Other / enter manually</option>}
    </select>
    {customMode && <input className={INPUT} aria-label={label ? `${label} (other)` : "Other value"} required={required} value={current} onChange={(event) => onChange(event.target.value)} placeholder="Enter a custom value" />}
  </div>;
}

export function ChoiceChecklist({ options, value, onChange, exclusive = [], label, custom = true, describeOther = false }) {
  const original = splitChoices(value);
  const other = describeOther ? original.find(item => item === "Other" || item.startsWith("Other:")) : null;
  const rawOther = describeOther ? String(value || "").split(/,(?![^()]*\))/).map(item => item.trimStart()).find(item => item.startsWith("Other:")) : "";
  const selected = other ? [...new Set(original.map(item => item.startsWith("Other:") ? "Other" : item))] : original;
  const available = [...new Set([...options, ...selected])];
  const [entry, setEntry] = useState("");
  const [adding, setAdding] = useState(false);
  function toggle(option) {
    const next = selected.includes(option) ? selected.filter((item) => item !== option)
      : exclusive.includes(option) ? [option] : [...selected.filter((item) => !exclusive.includes(item)), option];
    onChange(next.map(item => item === "Other" && other ? other : item).join(", "));
  }
  function add() {
    const option = entry.trim().replaceAll(",", ";");
    if (!option || selected.includes(option)) return;
    toggle(option);
    setEntry("");
    setAdding(false);
  }
  return <div className="mls-choice-group" role="group" aria-label={label}>
    <div className="mls-choice-grid">
      {available.map((option) => <label key={option} className="mls-choice-item"><input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} /><span>{option}</span></label>)}
    </div>
    {describeOther && selected.includes("Other") && <input className={INPUT} aria-label={`Other ${label || "option"}`} placeholder="Please specify" value={rawOther?.slice(6).trimStart() || ""} onChange={event => onChange(selected.map(item => item === "Other" && event.target.value ? `Other: ${event.target.value.replaceAll(",", ";")}` : item).join(", "))} />}
    {custom && !adding && <button type="button" className="mls-choice-add mls-choice-reveal" onClick={() => setAdding(true)}>Add another option</button>}
    {custom && adding && <div className="mls-choice-other"><input className={INPUT} aria-label={`Add custom ${label || "option"}`} placeholder="Other (optional)" value={entry} onChange={(event) => setEntry(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); add(); } }} /><button type="button" className="mls-choice-add" disabled={!entry.trim()} onClick={add}>Add</button><button type="button" className="mls-choice-add" onClick={() => { setAdding(false); setEntry(""); }}>Cancel</button></div>}
  </div>;
}

export function ChoiceRadio({ options, value, onChange, label }) {
  const name = useId();
  return <div role="radiogroup" aria-label={label} className="mls-choice-grid mls-radio-grid">
    {[...new Set([...options, ...(value ? [value] : [])])].map((option) => <label className="mls-choice-item" key={option}><input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} /><span>{option}</span></label>)}
  </div>;
}
