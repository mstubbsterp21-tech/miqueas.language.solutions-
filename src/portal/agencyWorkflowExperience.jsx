import { ServiceSummary, ServiceRow } from "./ServiceFlow";
import {acceptedTeam,authorizationIssue} from "./servicePolicy.js";
import {
  ArrowRight, CalendarDays, CircleDollarSign, ClipboardCheck, Clock3, ExternalLink,
  FileCheck2, FileSignature, MapPin, MessageSquare, UploadCloud, Users,
} from "lucide-react";
import { Badge, Card, SectionHeader, cx, formatMoney } from "./ui";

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
    contractorInvoice: (v2?.contractorInvoices || []).find(match),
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
  if (assignment.status==="cancelled" || ["cancelled", "closed"].includes(lifecycle)) return { stage: 5, tone: "slate", title: "Archived", next: "Files remain available below." };
  if (!quote) return { stage: 0, tone: "rose", title: "Create quote", next: "Review the request, confirm scope, and create the client quote." };
  if (quote.status!=="approved") return { stage: 1, tone: "blue", title: quote.status === "sent" ? "Await client approval" : "Review quote", next: quote.status === "sent" ? "Monitor the quote decision and answer client questions." : "Update and send the quote before staffing." };
  if (!agreement || !["signed", "completed"].includes(agreement.status)) return { stage: 1, tone: "violet", title: "Complete agreement", next: "Send or update the service agreement and retain the executed copy." };
  if(authorizationIssue(assignment) && assignment.status!=="completed")return {stage:1,tone:"orange",title:"Authorization pending",next:authorizationIssue(assignment)};
  if(!["confirmed","completed"].includes(assignment.status) && assignment.assignment_interpreters?.some(i=>i.status==="invited"))return {stage:2,tone:"blue",title:"Offer pending",next:"Wait for a response or withdraw the offer."};
  if (staffed < needed) return { stage: 2, tone: "rose", title: `Staff ${needed - staffed} more`, next: "Publish or target the opportunity, review interest, and confirm the full team." };
  if (!acceptedTeam(assignment)) return {stage:2,tone:"orange",title:"Staff a CDI",next:"Confirm the required Deaf interpreter before service."};
  if (!["confirmed","completed"].includes(assignment.status)) return {stage:2,tone:"orange",title:"Confirm assignment",next:"Check the team and update the confirmation status below."};
  if (!serviceEnded) return { stage: 3, tone: "green", title: "Confirmed", next: "Confirm access details, preparation, team communication, and calendar records." };
  if (submittedTime) return { stage: 4, tone: "orange", title: "Review time and expenses", next: "Approve submitted time and expenses before client billing and contractor pay." };
  if (!approvedTime) return { stage: 4, tone: "orange", title: "Waiting for time entries", next: "Obtain time and expense submissions from the assigned interpreter team." };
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
  return <ServiceRow assignment={assignment} onOpen={onOpen} client={assignment.clients?.organization_name || assignment.clients?.email} status={meta.title}/>;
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
  if (!time) return { stage: 4, tone: "orange", title: "Submit time", next: "Enter start, end, break, and any approved expenses in Time & Pay." };
  if (["submitted", "under_review"].includes(time.status)) return { stage: 4, tone: "blue", title: "Time under review", next: "MLS is reviewing your time and expense records." };
  if (time.status === "rejected") return { stage: 4, tone: "rose", title: "Update time entry", next: "Review the MLS note and resubmit corrected actual time." };
  if (["approved","client_verified"].includes(time.status) && !records.contractorInvoice && (!payment || payment.contractor_payment_status==="not_ready")) return {stage:5,tone:"orange",title:"Submit invoice",next:"Your time is approved. Invoice MLS in Time & Pay."};
  if (!payment || ["not_ready", "ready"].includes(payment.contractor_payment_status)) return { stage: 5, tone: "orange", title: "Payment pending", next: "Approved records are being prepared for contractor payment." };
  if (["scheduled", "processing"].includes(payment.contractor_payment_status)) return { stage: 5, tone: "blue", title: "Payment scheduled", next: `Track your ${formatMoney(payment.contractor_payment_amount)} payment record here.` };
  return { stage: 5, tone: "green", title: "Payment complete", next: "Your service and contractor payment record are complete." };
}

function paymentTask(meta){
  return meta.stage===4?"time":meta.title==="Submit invoice"?"invoices":"history";
}

export function InterpreterWorkCard({ assignment, records, onOpen, onTimePay, now }) {
  const meta = interpreterAssignmentMeta(assignment, records, now);

  const remote = assignment.delivery_mode==="VRI";
  const address=[assignment.address_line_1,assignment.city,assignment.state,assignment.postal_code].filter(Boolean).join(", ");
  const destination = remote ? (/^https:\/\//i.test(assignment.meeting_link || "") ? assignment.meeting_link : "") : assignment.address_line_1 ? "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address) : "";
  const amount=records?.payments?.[0]?.contractor_payment_amount;
  return <ServiceRow assignment={assignment} onOpen={onOpen} status={meta.title}>
    {(meta.stage>=3 || amount!=null) && <div className="desk-options">
      {amount!=null && <strong>Pay {formatMoney(amount)}</strong>}
      {meta.stage===3 && destination && <a href={destination} rel="noreferrer" target="_blank">{remote?"Join meeting":"Directions"} ↗</a>}
      {meta.stage>=4 && <button type="button" onClick={()=>onTimePay?.(assignment,paymentTask(meta))}>Time &amp; pay</button>}
    </div>}
  </ServiceRow>;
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

  const team = assignment.assignment_interpreters || [];
  const ownLink = team.find((item) => item.interpreter_id === viewerInterpreterId) || team.find((item) => item.interpreters?.id === viewerInterpreterId) || (team.length === 1 ? team[0] : null);
  const meta = interpreterAssignmentMeta({...assignment,assignment_interpreters:ownLink?[ownLink]:[]}, records);
  const location = assignment.delivery_mode === "VRI" ? assignment.meeting_link || "Virtual service link pending" : assignment.location_name || [assignment.address_line_1, assignment.city, assignment.state, assignment.postal_code].filter(Boolean).join(", ") || "Location pending";
  const directions = assignment.delivery_mode !== "VRI" && location !== "Location pending" ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : "";
  const navigate = (section) => { actions.closeModal?.(); actions.go?.(section); };
  const active=meta.stage===3;
  const join=active && assignment.delivery_mode==="VRI" && /^https:\/\//i.test(assignment.meeting_link||"") ? assignment.meeting_link : "";
  return <ServiceSummary assignment={assignment} status={meta.title} hint={meta.next} role={ownLink?.role||"interpreter"} team={active?team.filter(link=>link!==ownLink && link.status==="accepted"):[]}>
    {ownLink?.agreed_rate && <strong className="block">{formatMoney(ownLink.agreed_rate)}/hr</strong>}
    {meta.stage===2 && ownLink?.status==="invited" && ownLink.agreed_rate && <div className="flex flex-wrap gap-3">
        <button type="button" className="rounded-xl bg-[#721100] p-3 text-white" onClick={()=>actions.respondOffer(assignment.id,"accepted",ownLink.agreed_rate)}>Accept offer</button>
        <button type="button" className="rounded-xl border p-3" onClick={()=>actions.respondOffer(assignment.id,"declined",ownLink.agreed_rate)}>Decline offer</button>
    </div>}
    <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
      {active && (join||directions) && <a className="rounded-xl bg-[#104958] p-3 text-white" href={join||directions} target="_blank" rel="noreferrer">{join?"Join meeting":"Directions"} ↗</a>}
      {active && <button type="button" className="min-h-11" onClick={()=>downloadCalendar(assignment)}>Add to calendar</button>}
      {meta.stage>=4 && <button type="button" className="rounded-xl bg-[#104958] p-3 text-white" onClick={()=>{sessionStorage.setItem("mls:payTask",paymentTask(meta));sessionStorage.setItem("mls:payTarget",assignment.id);navigate("payments")}}>Time &amp; pay</button>}
      <button type="button" className="min-h-11" onClick={()=>navigate("communications")}>Message MLS</button>
    </div>
  </ServiceSummary>;
}

export function AdminLifecyclePanel({ assignment }) {
  const stage = LIFECYCLE_INDEX[assignment.lifecycle_status || assignment.status] ?? 0;
  return <AgencyWorkflowCard currentStage={stage} compact />;
}
