import React, { useState } from "react";
import { ArrowRight, CalendarDays, Clock, Video, MapPin, Users, CheckCircle2, Calculator, Briefcase, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { clientRateGuide, individualQuote, timeDifferentials, rushDifferentials, formatMoney, formatRate, formatTimeDifferential, formatRush, estimateInterpreting } from "../content/clientRateGuide.js";
import "./ClientRateGuide.css";

function RateTable() {
  return <section className="mls-rate-guide" id="hourly-rates" aria-labelledby="mls-rate-heading">
    <div className="mls-rate-heading"><div><h2 id="mls-rate-heading">Interpreting rates</h2><p>Plan ahead with our published hourly guide.</p></div><span>USD per hour, per interpreter</span></div>
    <div className="mls-rate-table-wrap"><table className="mls-rate-table">
      <thead><tr><th scope="col">Service</th><th scope="col"><Video size={19} aria-hidden="true"/> Remote</th><th scope="col"><MapPin size={19} aria-hidden="true"/> In person</th></tr></thead>
      <tbody>{clientRateGuide.map(row=><tr key={row.id}><th scope="row">{row.name}</th><td>{formatRate(row.remote)}</td><td>{formatRate(row.inPerson)}</td></tr>)}</tbody>
    </table></div>
    <p className="mls-rate-detail">Rates reflect duration, complexity and staffing. Specialized or team assignments may exceed the ranges shown. A “From” rate is a starting point, not a fixed quote.</p>
    <div className="mls-rate-custom"><div><Briefcase size={24} strokeWidth={1.6} aria-hidden="true"/><h3>Individually quoted services</h3></div><ul>{individualQuote.map(name=><li key={name}>{name}</li>)}</ul><Link className="mls-rate-inline" to="/contact#request-form">Request a project-specific quote <ArrowRight size={17} aria-hidden="true"/></Link></div>
  </section>;
}

function SelectField({label,value,onChange,options}) {
  return <label className="rh-field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
}
const durationOptions = Array.from({length:24},(_,i)=>{const hours=(i+1)/2;const whole=Math.floor(hours);return {value:String(hours),label:whole===0?"30 minutes":whole+" "+(whole===1?"hour":"hours")+(hours%1?" 30 minutes":"")};});
const costText = (estimate,key) => {
  const low=estimate.lower[key];
  const high=estimate.upper?.[key] ?? estimate.startingUpperRush?.[key];
  if (high!==undefined && high!==low) return formatMoney(low)+"–"+formatMoney(high);
  return formatMoney(low);
};
function Estimator() {
  const [serviceId,setServiceId]=useState("community");
  const [modality,setModality]=useState("remote");
  const [duration,setDuration]=useState("2");
  const [interpreters,setInterpreters]=useState("1");
  const [timeId,setTimeId]=useState("standard");
  const [rushId,setRushId]=useState("standard");
  const [remoteOneHour,setRemoteOneHour]=useState(false);
  const estimate=estimateInterpreting({serviceId,modality,duration:Number(duration),interpreters:Number(interpreters),timeId,rushId,remoteOneHour});
  const service=clientRateGuide.find(r=>r.id===serviceId);
  const selectedRate=service?.[modality];
  return <section id="rate-estimator" className="mls-estimator" aria-labelledby="mls-estimator-heading">
    <div className="mls-estimator-header"><Calculator size={29} strokeWidth={1.6} aria-hidden="true"/><div><h2 id="mls-estimator-heading">Estimate your investment</h2><p>Choose the assignment details to see an approximate service cost before you request a quote.</p></div></div>
    <div className="mls-estimator-grid">
      <div className="mls-estimator-fields">
        <SelectField label="Assignment type" value={serviceId} onChange={setServiceId} options={[...clientRateGuide.map(r=>({label:r.name,value:r.id})),{label:"Specialized service / individual quote",value:"custom"}]}/>
        <fieldset className="mls-estimator-method"><legend>Service format</legend><div>{[["remote","Remote",Video],["inPerson","In person",MapPin]].map(([value,label,Icon])=><label key={value} className={modality===value?"is-selected":""}><input type="radio" name="rate-modality" value={value} checked={modality===value} onChange={()=>setModality(value)}/><Icon size={21} aria-hidden="true"/>{label}</label>)}</div></fieldset>
        <div className="mls-estimator-row">
          <SelectField label="Assignment duration" value={duration} onChange={setDuration} options={durationOptions}/>
          <SelectField label="Number of interpreters" value={interpreters} onChange={setInterpreters} options={Array.from({length:6},(_,i)=>({value:String(i+1),label:String(i+1)}))}/>
        </div>
        {modality==="remote"&&<label className="mls-estimator-check"><input type="checkbox" checked={remoteOneHour} onChange={e=>setRemoteOneHour(e.target.checked)}/><span>Show the 1-hour remote booking option <small>Subject to written confirmation by MLS.</small></span></label>}
        <div className="mls-estimator-row">
          <SelectField label="Day or time" value={timeId} onChange={setTimeId} options={timeDifferentials.map(t=>({value:t.id,label:t.name+(t.id==="standard"?"": " ("+formatTimeDifferential(t)+")")}))}/>
          <SelectField label="Booking notice" value={rushId} onChange={setRushId} options={rushDifferentials.map(r=>({value:r.id,label:r.name+(r.low?" ("+formatRush(r)+")":"")}))}/>
        </div>
        <p className="mls-estimator-helper"><Info size={15} aria-hidden="true"/> Estimates model one day/time charge for all billable hours. Mixed schedules, overlapping charges and actual staffing needs are reviewed in your quote.</p>
      </div>
      <div className="mls-estimate-result" aria-live="polite">
        {estimate ? <>
          <div className="mls-estimate-top"><span>{estimate.from ? "Estimated starting cost" : "Estimated interpreting cost"}</span><strong data-testid="rate-estimate">{estimate.from ? "From "+formatMoney(estimate.lower.total) : costText(estimate,"total")}</strong><span>{formatRate(selectedRate)} per hour, per interpreter</span></div>
          <div className="mls-estimate-figures"><div><Clock size={19} aria-hidden="true"/><strong>{estimate.billable} hr</strong><span>Billable per interpreter</span></div><div><Users size={19} aria-hidden="true"/><strong>{interpreters}</strong><span>Interpreter{interpreters!=="1"?"s":""}</span></div></div>
          <dl className="mls-estimate-breakdown"><div><dt>Base interpreting{estimate.from?" (starting rate)":""}</dt><dd>{costText(estimate,"base")}</dd></div><div><dt>Day/time charge</dt><dd>{costText(estimate,"dayTime")}</dd></div><div><dt>Rush charge</dt><dd>{costText(estimate,"rush")}</dd></div></dl>
          {estimate.startingUpperRush&&<p className="mls-estimate-note">At the starting hourly rate, the emergency rush range gives {formatMoney(estimate.lower.total)}–{formatMoney(estimate.startingUpperRush.total)}. Actual rates may be higher.</p>}
          {estimate.billable>Number(duration)&&<p className="mls-estimate-note">The {estimate.minimum}-hour minimum applies per interpreter.</p>}
          {modality==="remote"&&remoteOneHour&&<p className="mls-estimate-note">The one-hour remote scenario requires MLS confirmation.</p>}
        </> : <div className="mls-estimate-top"><span>Specialized service</span><strong>Custom quote</strong><p>We'll review the setting, access needs, qualifications and appropriate staffing before providing a price.</p></div>}
        <p className="mls-estimate-note">Planning estimate only; not a confirmed booking or binding quote. Travel, preparation and any other approved fees are not included.</p>
        <Link to="/contact#request-form" className="rh-button rh-primary">Request an itemized quote <ArrowRight size={18} aria-hidden="true"/></Link>
      </div>
    </div>
  </section>;
}

function Surcharges() {
  return <section className="mls-rate-surcharges" aria-labelledby="mls-surcharge-heading"><h2 id="mls-surcharge-heading">Additional charges</h2>
    <div className="mls-rate-surcharge-grid"><div className="mls-rate-times"><h3>By day or time</h3><div>{timeDifferentials.slice(1).map((t,i)=>{const Icon=i===3?CalendarDays:Clock;return <article key={t.id}><Icon size={21} strokeWidth={1.6} aria-hidden="true"/><div><strong>{t.name}</strong><span>{t.detail}</span></div><b>{formatTimeDifferential(t)}</b></article>})}</div></div>
    <div className="mls-rate-rush"><h3>Short-notice booking</h3><div>{rushDifferentials.slice(1).map(r=><article key={r.id}><div><span>{r.name}</span><strong>{formatRush(r)}</strong></div><div className="mls-rate-rush-bar" aria-hidden="true"><i style={{width:r.low*100+"%"}}/>{r.high>r.low&&<i className="mls-rate-rush-range" style={{width:(r.high-r.low)*100+"%"}}/>}</div></article>)}</div></div></div>
    <p className="mls-rate-detail">Day and time charges are per interpreter. The estimator models rush once on the base interpreting charge; the final written quote specifies applicable charges under the service agreement. Any required travel and preparation fees, including current IRS business mileage if applicable, are disclosed in your written quote. Availability is confirmed individually.</p>
    <div className="mls-rate-confirm"><CheckCircle2 size={21} aria-hidden="true"/><span>Your final quote itemizes applicable charges before confirmation.</span></div>
  </section>;
}
export default function ClientRateGuide() {return <><Estimator/><RateTable/><Surcharges/></>;}
