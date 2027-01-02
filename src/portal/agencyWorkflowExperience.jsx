import {participantSummary,authorizationIssue} from "./servicePolicy.js";
import {
  ArrowRight, CalendarDays, CircleDollarSign, ClipboardCheck, Clock3, ExternalLink,
  FileCheck2, FileSignature, MapPin, MessageSquare, UploadCloud, Users,
} from "lucide-react";
import { Badge, Card, SectionHeader, cx, formatDate, formatMoney, pretty } from "./ui";

const WORKFLOW_STEPS = [
  { key: "request", label: "Request", icon: ClipboardCheck },
  { key: "authorize", label: "Authorize", icon: FileSignature },
  { key: "staff", label: "Staff", icon: Users },
  { key: "deliver", label: "Deliver", icon: CalendarDays },
  { key: "reconcile", label: "Reconcile", icon: FileCheck2 },
  { key: "close", label: "Close", icon: CircleDollarSign },
];

const LIFECYCLE_INDEX = {
  request_received: 0, needs_review: 0,
  quote_sent: 1, client_approved: 1, deposit_pending: 1,
  staffing: 2, interpreter_invited: 2, interpreter_accepted: 2,
  confirmed: 3, in_progress: 3,
  time_submitted: 4, client_verified: 4,
  invoice_sent: 5, paid: 5, closed: 5,
};

function recordAssignmentId(record) {
  return record?.assignment_id || record?.assignments?.id || record?.assignment_interpreters?.assignment_id || "";
}

export function recordsForAssignment(v2, assignmentId) {
  const match = (item) => recordAssignmentId(item) === assignmentId;
  return {
    quote: (v2?.quotes || []).find(match),
    agreement: (v2?.agreements || []).find(match),
    invoice: (v2?.invoices || []).find(match),
    timeEntries: (v2?.timeEntries || []).filter(match),
    expenses: (v2?.expenses || []).filter(match),
    payments: (v2?.payments || []).filter(match),
  };
}

export function AgencyWorkflowCard({ currentStage = -1, compact = false }) {
  if (currentStage < 0) return null;
  return <Card className={compact ? "p-4 md:p-5" : ""}><SectionHeader title="Service Progress" /><div className="mt-4 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">{WORKFLOW_STEPS.map((step, index) => { const Icon = step.icon; const active = index === currentStage; const complete = index < currentStage; return <div key={step.key} className={cx("rounded-2xl border p-3", active ? "border-[#dd7d00] bg-[#fff7e8] shadow-sm" : complete ? "border-emerald-200 bg-emerald-50/70" : "border-slate-200 bg-slate-50")}><span className={cx("flex h-9 w-9 items-center justify-center rounded-xl", active ? "bg-[#721100] text-white" : complete ? "bg-emerald-600 text-white" : "bg-white text-slate-500")}><Icon size={16} /></span><p className="mt-3 text-xs font-black text-slate-900">{step.label}</p></div>; })}</div></Card>;
}

export function staffingCount(assignment) {
  return (assignment.assignment_interpreters || []).filter((item) => ["accepted","completed"].includes(item.status) && Number(item.agreed_rate)>0).length;
}

export function requiredCount(assignment) {
  return Math.max(Number(assignment.required_interpreter_count)||1,assignment.team_requested?2:1);
}

export function adminAssignmentMeta(assignment, records = {}, now = Date.now()) {
  const lifecycle = assignment.lifecycle_status || assignment.status || "request_received";
  const staffed = staffingCount(assignment);
  const needed = requiredCount(assignment);
  const quote = records.quote;
  const agreement = records.agreement;
  const invoice = records.invoice;
  const approvedTime = (records.timeEntries || []).filter((item) => ["approved", "client_verified","paid"].includes(item.status)).length>=needed;
  const submittedTime = (records.timeEntries || []).some((item) => item.status === "submitted");
  const serviceEnded = assignment.end_at && new Date(assignment.end_at).getTime() < now;
  if (["cancelled", "closed"].includes(lifecycle)) return { stage: 5, tone: "slate", title: "Archived", next: "Record is complete; retain documents and audit history." };
  if (!quote) return { stage: 0, tone: "rose", title: "Price and scope", next: "Review the request, confirm scope, and create the client quote." };
  if (quote.status!=="approved") return { stage: 1, tone: "blue", title: quote.status === "sent" ? "Await client approval" : "Finish authorization", next: quote.status === "sent" ? "Monitor the quote decision and answer client questions." : "Update and send the quote before staffing." };
  if (!agreement || !["signed", "completed"].includes(agreement.status)) return { stage: 1, tone: "violet", title: "Complete agreement", next: "Send or update the service agreement and retain the executed copy." };
  if(authorizationIssue(assignment) && assignment.status!=="completed")return {stage:1,tone:"orange",title:"Authorization pending",next:authorizationIssue(assignment)};
  if(!["confirmed","completed"].includes(assignment.status) && assignment.assignment_interpreters?.some(i=>i.status==="invited"))return {stage:2,tone:"blue",title:"Offer pending",next:"Wait for a response or withdraw the offer."};
  if (staffed < needed) return { stage: 2, tone: "rose", title: `Staff ${needed - staffed} more`, next: "Publish or target the opportunity, review interest, and confirm the full team." };
  if (!serviceEnded) return { stage: 3, tone: "green", title: "Service readiness", next: "Confirm access details, preparation, team communication, and calendar records." };
  if (submittedTime) return { stage: 4, tone: "orange", title: "Review closeout", next: "Approve submitted time and expenses before client billing and contractor pay." };
  if (!approvedTime) return { stage: 4, tone: "orange", title: "Collect actuals", next: "Obtain time and expense submissions from the assigned interpreter team." };
  if (!invoice) return { stage: 5, tone: "orange", title: "Issue invoice", next: "Create the client invoice in Found and link it to this service." };
  if (!["paid", "void", "refunded"].includes(invoice.status)) return { stage: 5, tone: "orange", title: "Collect payment", next: `${formatMoney(invoice.balance_due)} remains on the linked client invoice.` };
  return { stage: 5, tone: "green", title: "Close service", next: "Confirm contractor payments and archive the complete service record." };
}

const TONE = {
  rose: "border-rose-200 bg-rose-50 text-rose-800",
  blue: "border-blue-200 bg-blue-50 text-blue-800",
  violet: "border-violet-200 bg-violet-50 text-violet-800",
  green: "border-emerald-200 bg-emerald-50 text-emerald-800",
  orange: "border-orange-200 bg-orange-50 text-orange-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700",
};

export function AdminOperationsCard({ assignment, records, onOpen }) {
  const meta = adminAssignmentMeta(assignment, records);
  const staffed = staffingCount(assignment);
  const needed = requiredCount(assignment);
  return <button type="button" onClick={() => onOpen(assignment)} className="mls-admin-operations-card group w-full overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#dd7d00]/45 hover:shadow-lg"><div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_220px]"><div className="min-w-0"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.13em] text-[#dd7d00]">{assignment.clients?.organization_name || assignment.clients?.primary_contact_name || "Client"}</p><h3 className="mt-1 break-words text-lg font-black text-slate-950">{assignment.service_type || "Interpreter service"}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{formatDate(assignment.start_at)} · {assignment.delivery_mode || "Delivery pending"} · {staffed}/{needed} staffed</p></div><Badge value={assignment.lifecycle_status || assignment.status} /></div><div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-slate-500"><span className="rounded-full bg-slate-100 px-3 py-1.5">Quote: {pretty(records.quote?.status || "not created")}</span><span className="rounded-full bg-slate-100 px-3 py-1.5">Agreement: {pretty(records.agreement?.status || "not linked")}</span><span className="rounded-full bg-slate-100 px-3 py-1.5">Invoice: {pretty(records.invoice?.status || "not linked")}</span></div></div><div className={cx("rounded-2xl border p-4", TONE[meta.tone])}><p className="text-[10px] font-black uppercase tracking-[.12em] opacity-70">Next agency action</p><p className="mt-2 font-black">{meta.title}</p><p className="mt-1 text-xs leading-5 opacity-80">{meta.next}</p><p className="mt-3 inline-flex items-center gap-1 text-xs font-black">Open service <ArrowRight size={13} className="transition group-hover:translate-x-1" /></p></div></div></button>;
}

export function interpreterAssignmentMeta(assignment, records = {}, now = Date.now()) {
  const lifecycle = assignment.lifecycle_status || assignment.status;
  const serviceEnded = assignment.end_at && new Date(assignment.end_at).getTime() < now;
  const time = (records.timeEntries || [])[0];
  const payment = (records.payments || [])[0];
  if (assignment.status==="cancelled" || ["cancelled", "closed"].includes(lifecycle)) return { stage: 5, tone: "slate", title: "Assignment closed", next: "The record remains available in your work history." };
  const own=assignment.assignment_interpreters?.[0];
  if(own?.status==="invited")return {stage:2,tone:"blue",title:"Review offer",next:"Check the schedule and hourly rate, then accept or decline."};
  if(!["confirmed","completed"].includes(assignment.status))return {stage:assignment.quote_status==="approved"?2:1,tone:"orange",title:"Await confirmation",next:"MLS will confirm the service once approvals and staffing are complete."};
  if (!serviceEnded) return { stage: 3, tone: "green", title: "Prepare for service", next: "Review logistics, access needs, preparation, and team information before arrival." };
  if (!time) return { stage: 4, tone: "orange", title: "Submit actual time", next: "Enter start, end, break, and any approved expenses in Time & Pay." };
  if (["submitted", "under_review"].includes(time.status)) return { stage: 4, tone: "blue", title: "Closeout under review", next: "MLS is reviewing your time and expense records." };
  if (time.status === "rejected") return { stage: 4, tone: "rose", title: "Update time entry", next: "Review the MLS note and resubmit corrected actual time." };
  if (!payment || ["not_ready", "ready"].includes(payment.contractor_payment_status)) return { stage: 5, tone: "orange", title: "Payment preparation", next: "Approved records are being prepared for contractor payment." };
  if (["scheduled", "processing"].includes(payment.contractor_payment_status)) return { stage: 5, tone: "blue", title: "Payment scheduled", next: `Track your ${formatMoney(payment.contractor_payment_amount)} payment record here.` };
  return { stage: 5, tone: "green", title: "Payment complete", next: "Your service and contractor payment record are complete." };
}

export function InterpreterWorkCard({ assignment, records, onOpen, onTimePay, now }) {
  const meta = interpreterAssignmentMeta(assignment, records, now);
  const location = assignment.delivery_mode === "VRI" ? "Virtual service" : assignment.location_name || [assignment.city, assignment.state].filter(Boolean).join(", ") || "Location pending";
  const remote = assignment.delivery_mode==="VRI";
  const address=[assignment.address_line_1,assignment.city,assignment.state,assignment.postal_code].filter(Boolean).join(", ");
  const destination = remote ? (/^https:\/\//i.test(assignment.meeting_link || "") ? assignment.meeting_link : "") : assignment.address_line_1 ? "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address) : "";
  const amount=records?.payments?.[0]?.contractor_payment_amount;
  const phase = meta.stage<3 ? 0 : meta.stage===3 ? 1 : meta.stage===4 ? 2 : 3;
  return <div className="mls-interpreter-work-card overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm"><div className="mls-work-card-heading relative p-4 sm:p-5"><div className="relative flex flex-wrap items-start justify-between gap-3"><div><p className="mls-work-card-label text-xs font-semibold">{meta.stage<3?meta.title:"Assigned service"}</p><h3 className="mt-1 text-lg font-black">{assignment.service_type || "Interpreter service"}</h3><p className="mls-work-card-meta mt-2 text-xs leading-5">{formatDate(assignment.start_at)} · {assignment.delivery_mode || "Delivery pending"}</p></div><Badge value={assignment.lifecycle_status || assignment.status} /></div></div><div className="p-4 sm:p-5"><div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2"><p className="inline-flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-[#dd7d00]" />{location}</p><p className="inline-flex items-start gap-2"><Users size={14} className="mt-0.5 shrink-0 text-[#dd7d00]" />{assignment.team_requested ? "Team assignment" : "Solo assignment"}{assignment.cdi_requested ? " · CDI requested" : ""}</p></div>{!["cancelled","closed"].includes(assignment.lifecycle_status) && <ol className="desk-progress" aria-label="Assignment progress">{["Offer","Service","Time","Pay"].map((label,i)=><li key={label} aria-current={i===phase?"step":undefined} data-done={i<phase}>{i<phase?"✓ ":""}{label}</li>)}</ol>}
  <div className="desk-options">{amount!=null && <strong>Pay {formatMoney(amount)}</strong>}{meta.stage===3 && destination && <a href={destination} rel="noreferrer" target="_blank">{remote?"Join meeting":"Directions"} ↗</a>}</div>
  <div className={cx("mt-4 rounded-2xl border p-4", TONE[meta.tone])}><p className="text-[10px] font-black uppercase tracking-[.12em] opacity-70">Your next action</p><p className="mt-1 font-black">{meta.title}</p><p className="mt-1 text-xs leading-5 opacity-80">{meta.next}</p></div><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => onOpen(assignment)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#721100] px-3 text-xs font-black text-white">Open service <ArrowRight size={13} /></button>{meta.stage >= 4 && <button type="button" onClick={() => onTimePay?.(assignment)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-black text-[#721100]"><Clock3 size={13} />Time & Pay</button>}</div></div></div>;
}

function downloadCalendar(assignment) {
  const stamp = (value) => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const clean = (value) => String(value || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  const location = assignment.delivery_mode === "VRI" ? assignment.meeting_link || "Virtual" : assignment.location_name || [assignment.city, assignment.state].filter(Boolean).join(", ");
  const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Miqueas Language Solutions//Portal//EN", "BEGIN:VEVENT", `UID:${assignment.id}@miqueaslanguagesolutions.com`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(assignment.start_at)}`, `DTEND:${stamp(assignment.end_at || assignment.start_at)}`, `SUMMARY:${clean(assignment.service_type || "MLS interpreting service")}`, `LOCATION:${clean(location)}`, `DESCRIPTION:${clean("Review secure preparation and day-of details in the MLS Portal.")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = `mls-service-${assignment.id}.ics`; link.click(); URL.revokeObjectURL(url);
}

export function InterpreterAssignmentDetail({ assignment, v2, viewerInterpreterId, actions }) {
  const records = recordsForAssignment(v2, assignment.id);
  const meta = interpreterAssignmentMeta(assignment, records);
  const team = assignment.assignment_interpreters || [];
  const ownLink = team.find((item) => item.interpreter_id === viewerInterpreterId) || team.find((item) => item.interpreters?.id === viewerInterpreterId) || (team.length === 1 ? team[0] : null);
  const location = assignment.delivery_mode === "VRI" ? assignment.meeting_link || "Virtual service link pending" : assignment.location_name || [assignment.address_line_1, assignment.city, assignment.state, assignment.postal_code].filter(Boolean).join(", ") || "Location pending";
  const directions = assignment.delivery_mode !== "VRI" && location !== "Location pending" ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : "";
  const navigate = (section) => { actions.closeModal?.(); actions.go?.(section); };
  return <div className="space-y-6"><div className="relative overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-[#721100] via-[#5b180b] to-[#24130e] p-5 text-white sm:p-7"><span className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-white/5" /><div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-2xl font-black sm:text-3xl !text-white" style={{color:"white"}}>{assignment.service_type || "Interpreter service"}</h2><p className="mt-3 text-sm text-white/70">{formatDate(assignment.start_at)} · {assignment.delivery_mode || "Delivery pending"}</p></div><div className="flex flex-wrap gap-2"><Badge value={assignment.lifecycle_status || assignment.status} className="border-white/20 bg-white/10 text-white" />{ownLink?.status && <Badge value={ownLink.status} className="border-white/20 bg-white/10 text-white" />}</div></div></div><AgencyWorkflowCard currentStage={meta.stage} compact />
    {ownLink?.agreed_rate && <Card><strong>Your rate · {formatMoney(ownLink.agreed_rate)}/hr</strong>
      <p>{formatDate(assignment.start_at)} – {formatDate(assignment.end_at)}</p>
      {ownLink.status==="invited" && <div className="mt-4 flex flex-wrap gap-4">
        <button type="button" className="rounded-xl bg-[#721100] p-3 text-white" onClick={()=>actions.respondOffer(assignment.id,"accepted",ownLink.agreed_rate)}>Accept offer</button>
        <button type="button" className="rounded-xl border p-3" onClick={()=>actions.respondOffer(assignment.id,"declined",ownLink.agreed_rate)}>Decline offer</button>
      </div>}
    </Card>}<Card><div className={cx("rounded-2xl border p-4", TONE[meta.tone])}><p className="text-[10px] font-black uppercase tracking-[.12em] opacity-70">Next action</p><p className="mt-2 text-lg font-black">{meta.title}</p><p className="mt-1 text-sm leading-6 opacity-80">{meta.next}</p></div><div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{meta.stage===3 && assignment.delivery_mode === "VRI" && assignment.meeting_link && <a href={assignment.meeting_link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#721100] px-4 text-sm font-black text-white">Join meeting <ExternalLink size={14} /></a>}{directions && <a href={directions} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#721100] px-4 text-sm font-black text-white">Directions <MapPin size={14} /></a>}{meta.stage===3 && <button type="button" onClick={() => downloadCalendar(assignment)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-black text-[#721100]"><CalendarDays size={14} />Add to calendar</button>}<button type="button" onClick={() => navigate("communications")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-black text-[#721100]"><MessageSquare size={14} />Message MLS</button>{meta.stage >= 4 && <button type="button" onClick={() => navigate("payments")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 text-sm font-black text-[#721100]"><UploadCloud size={14} />Time & Pay</button>}</div></Card><Card><SectionHeader title="Service Details" /><div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[["Location or access", location], ["Participants", participantSummary(assignment)], ["Setting", assignment.specialty || assignment.setting || "Not specified"], ["Language and access", assignment.language_preferences || assignment.communication_preferences || "Not specified"], ["Role", pretty(ownLink?.role || "interpreter")], ["Confirmation", pretty(ownLink?.status || assignment.status)], ["Dress or arrival", assignment.dress_code || assignment.arrival_instructions || "Not specified"], ["Day-of contact", assignment.onsite_contact_name || assignment.contact_name || "Not listed"]].map(([label, value]) => <div key={label} className="rounded-2xl bg-slate-50 p-4"><p className="text-[10px] font-black uppercase tracking-[.1em] text-slate-400">{label}</p><p className="mt-2 break-words text-sm font-bold leading-6 text-slate-700">{value}</p></div>)}</div></Card><Card><SectionHeader title="Preparation" /><div className="mt-5 grid gap-4 lg:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-black uppercase tracking-[.1em] text-[#721100]">Context</p><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{assignment.description || "No context added."}</p></div><div className="rounded-2xl bg-[#fff7e8] p-4"><p className="text-xs font-black uppercase tracking-[.1em] text-[#721100]">Materials</p><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{assignment.preparation_materials || "No materials added."}</p></div></div></Card><Card><SectionHeader title="Team" /><div className="mt-5 grid gap-3 sm:grid-cols-2">{team.map((link) => <div key={link.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#721100]/10 font-black text-[#721100]">{(link.interpreters?.first_name || "I")[0]}</span><div className="min-w-0 flex-1"><p className="font-black text-slate-900">{`${link.interpreters?.first_name || ""} ${link.interpreters?.last_name || ""}`.trim() || (link.interpreter_id === viewerInterpreterId ? "You" : "Assigned interpreter")}</p><p className="mt-1 text-xs text-slate-500">{pretty(link.role || "interpreter")}</p></div><Badge value={link.status || "assigned"} /></div>)}{!team.length && <p className="text-sm text-slate-500">Team pending.</p>}</div></Card><div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-900"><strong>Private:</strong> Client billing, agency margin, administrative notes, other interpreters’ rates, and compliance records are restricted.</div></div>;
}

export function AdminLifecyclePanel({ assignment }) {
  const stage = LIFECYCLE_INDEX[assignment.lifecycle_status || assignment.status] ?? 0;
  return <AgencyWorkflowCard currentStage={stage} compact />;
}
