import zipcodes from "zipcodes";
import { INTERPRETER_REQUIRED_DOCUMENTS, newestRecordsByDocumentType, isSubmittedDocument } from "../../src/portal/documentRecords.js";
import { normalizePT, stateCode } from "../../src/lib/profileTerms.js";

const lower = value => String(value ?? "").trim().toLowerCase();
const ended = row => [row.status, row.lifecycle_status].some(s => /^(cancelled|canceled|closed|completed|declined|archived|removed|void)(_|$)/i.test(s));
const liveLink = link => !ended(link) && !["rejected","withdrawn"].includes(link.status);
const overlaps = (a,b) => Date.parse(a.start_at)<Date.parse(b.end_at) && Date.parse(b.start_at)<Date.parse(a.end_at);
const modes = [["PT",/\bpt\b|protactile/i],["ASL",/\basl\b|american sign language/i],["CASE",/\bcase\b|conceptually accurate/i],["MCE",/\bmce\b|manually coded/i],["Cued Speech",/cued speech/i],["Trilingual",/trilingual/i]];
const zip = row => {
  if (row.country && !/^(us|usa|united states( of america)?)$/i.test(row.country.trim())) return "";
  const code = String(row.postal_code || "").trim().match(/^\d{5}(?=-\d{4}$|$)/)?.[0];
  return code && zipcodes.lookup(code)?.country === "US" ? code : "";
};
function proximity(job,p) {
  const a=zip(job), b=zip(p);
  const sameState = Boolean(stateCode(job.state)) && stateCode(job.state)===stateCode(p.state);
  const sameCity = sameState && lower(job.city) && lower(job.city)===lower(p.city);
  const miles = a && b ? zipcodes.distance(a,b) : null;
  const limit = parseFloat(p.travel_radius);
  if (Number.isFinite(miles) && Number.isFinite(limit) && limit>0 && miles>limit) return null;
  if (lower(p.travel_radius)==="statewide" && job.state && p.state && !sameState) return null;
  if (lower(p.willing_to_travel)==="no" && !sameCity && !(a && a===b)) return null;
  if (Number.isFinite(miles)) return [Math.max(1,45-10*Math.log2(1+miles/10)),miles ? '≈ '+miles+' mi between ZIPs' : 'Same ZIP area'];
  if (sameCity) return [30,'Same city'];
  return sameState ? [10,'Same state · confirm travel'] : [0,'Confirm travel'];
}

const blocks = ["overnight","morning","afternoon","evening"];
function schedule(job,p) {
  const records=p.interpreter_availability || [];
  const weekly=records.filter(r=>r.recurrence_rule?.includes("X-MLS-BLOCK="));
  const exceptions=records.filter(r=>!weekly.includes(r) && overlaps(job,r));
  if (exceptions.some(r=>r.availability_type==="unavailable")) return -1;
  let formatter;
  try {
    formatter=new Intl.DateTimeFormat("en-US",{timeZone:p.availability_timezone || "America/New_York",weekday:"long",hour:"2-digit",hourCycle:"h23"});
  } catch { return 0; }
  let known=true;
  // Include every six-hour availability block touched, even across local midnight.
  const end=Date.parse(job.end_at);
  for(let t=Date.parse(job.start_at),stop=Math.min(end,t+8*86400000);t<stop;) {
    const parts=Object.fromEntries(formatter.formatToParts(t).map(v=>[v.type,v.value]));
    const block=blocks[Math.floor(Number(parts.hour)/6)];
    const day=parts.weekday;
    const matching=weekly.filter(r=>r.recurrence_rule.includes("BYDAY="+day.slice(0,2).toUpperCase()) && lower(r.recurrence_rule).includes("x-mls-block="+block));
    const legacy=weekly.length ? "" : lower(p["availability_"+day.toLowerCase()]);
    if (matching.some(r=>r.availability_type==="unavailable") || legacy==="unavailable" || legacy.includes("unavailable: "+block)) return -1;
    if (!matching.some(r=>r.availability_type==="available") && !legacy.includes(block)) known=false;
    if(t===end-1) break;
    t=Math.min(end-1, t+3600000);
  }
  return known || exceptions.some(r=>r.availability_type==="available" && Date.parse(r.start_at)<=Date.parse(job.start_at) && Date.parse(r.end_at)>=end) ? 1 : 0;
}
function ready(p) {
  const docs=newestRecordsByDocumentType(p.interpreter_documents || []);
  return p.roster_status==="active" && p.clerk_user_id && !["inactive","unavailable","not_accepting","on_hold"].includes(lower(p.availability_status)) &&
    INTERPRETER_REQUIRED_DOCUMENTS.every(([type])=>docs.some(d=>d.document_type===type && isSubmittedDocument(d)));
}
export function rankMatches(job,people,jobs,now=Date.now()) {
  const start=Date.parse(job.start_at), end=Date.parse(job.end_at);
  const team=job.assignment_interpreters || [];
  if (ended(job) || !(start>now && end>start) || team.filter(liveLink).length>=Math.max(1,Number(job.required_interpreter_count)||1)) return [];
  const remote=/VRI|virtual|remote|translation/i.test(job.delivery_mode+" "+job.service_type);
  const style=normalizePT(String(job.language_preferences || "").split("|")[0]);
  const required=modes.filter(([,pattern])=>pattern.test(style));
  const setting=lower(job.specialty).split(/[. /(-]/)[0];
  const busy=new Set(jobs.filter(other=>!ended(other) && overlaps(job,other)).flatMap(other=>(other.assignment_interpreters||[]).filter(liveLink).map(link=>link.interpreter_id)));
  for(const link of team) busy.add(link.interpreter_id);
  return people.flatMap(p=>{
    if (busy.has(p.id) || !ready(p)) return [];
    if (remote ? /in.person|on.site/i.test(p.assignment_type_preference) || /^(false|no)$/i.test(String(p.technical_readiness_confirmed)) : /^(vri|remote|virtual)$/i.test(p.assignment_type_preference)) return [];
    const skills=normalizePT(p.modalities || "");
    if (required.some(([,pattern])=>!pattern.test(skills))) return [];
    const location=remote ? [0,"Remote"] : proximity(job,p);
    if (!location) return [];
    const available=schedule(job,p);
    if (available<0) return [];
    const experienced=setting.length>=3 && setting!=="other" && lower(p.areas_of_experience).includes(setting);
    const cdi=(job.cdi_requested || job.required_cdi_count>0) && /\bcdi\b|certified deaf interpreter/i.test(p.credentials);
    const reasons=[location[1],available ? "Schedule fits" : "Confirm availability",...required.map(([label])=>label==="PT"?"PT (ProTactile)":label)];
    if (experienced) reasons.push("Setting experience");
    if (cdi) reasons.push("CDI");
    return [{id:p.id,reasons,score:location[0]+available*35+(experienced?18:0)+(cdi?60:0)}];
  }).sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id)).slice(0,5).map(({id,reasons})=>({id,reasons}));
}

// Query only on the server. Interpreter responses receive their own reasons only.
export async function assignmentMatches(db,ids) {
  const now=Date.now();
  const jobs=await db.from("assignments").select("id,start_at,end_at,status,lifecycle_status,delivery_mode,service_type,city,state,postal_code,specialty,language_preferences,cdi_requested,required_cdi_count,required_interpreter_count,assignment_interpreters(interpreter_id,status)").gt("end_at",new Date(now).toISOString());
  if(jobs.error) throw jobs.error;
  const targets=jobs.data.filter(job=>!ids || ids.has(job.id));
  if(!targets.length) return {};
  const people=await db.from("interpreters").select("id,clerk_user_id,roster_status,availability_status,availability_timezone,availability_sunday,availability_monday,availability_tuesday,availability_wednesday,availability_thursday,availability_friday,availability_saturday,city,state,postal_code,country,travel_radius,willing_to_travel,modalities,credentials,areas_of_experience,technical_readiness_confirmed,assignment_type_preference,interpreter_documents(document_type,status,uploaded_at),interpreter_availability(start_at,end_at,recurrence_rule,availability_type)").eq("roster_status","active");
  if(people.error) throw people.error;
  return Object.fromEntries(targets.map(job=>[job.id,rankMatches(job,people.data,jobs.data,now)]));
}
