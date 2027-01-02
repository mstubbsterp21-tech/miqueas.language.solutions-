import { ServiceSummary, ServiceRow } from "./ServiceFlow";
import {
  ArrowRight,
  CalendarPlus,
  Check,
  CircleDollarSign,
  Clock3,
  CopyPlus,
  ExternalLink,
  FileUp,
  Headphones,
  Link2,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge, Card, SectionHeader, cx, pretty } from "./ui";

const STAGES = [
  { key: "request", label: "Request", description: "Submitted to MLS" },
  { key: "approval", label: "Approval", description: "Scope and terms" },
  { key: "staffing", label: "Staffing", description: "Interpreter matching" },
  { key: "confirmed", label: "Confirmed", description: "Service team ready" },
  { key: "service", label: "Service", description: "Interpreting delivered" },
  { key: "closeout", label: "Closeout", description: "Time and billing" },
];

const STATUS_META = {
  request_received: { stage: 0, label: "Request received", next: "MLS is checking the details and will follow up if anything is missing." },
  needs_review: { stage: 0, label: "Under review", next: "MLS is reviewing the scope, timing, and access needs." },
  quote_sent: { stage: 1, label: "Quote ready", next: "Review the quote in Requests so staffing can move forward." },
  client_approved: { stage: 1, label: "Approved", next: "MLS is preparing the agreement and staffing plan." },
  deposit_pending: { stage: 1, label: "Deposit pending", next: "Complete the requested deposit to keep the service moving." },
  staffing: { stage: 2, label: "Staffing in progress", next: "MLS is matching the right interpreter team to this service." },
  interpreter_invited: { stage: 2, label: "Interpreters invited", next: "MLS is waiting for the best-matched interpreters to confirm." },
  interpreter_accepted: { stage: 2, label: "Interpreter accepted", next: "MLS is completing the final confirmation details." },
  confirmed: { stage: 3, label: "Confirmed", next: "Share preparation materials and double-check day-of logistics." },
  in_progress: { stage: 4, label: "In progress", next: "Your interpreting service is underway. Message MLS if you need day-of help." },
  time_submitted: { stage: 5, label: "Service complete", next: "MLS is verifying service time and preparing closeout." },
  client_verified: { stage: 5, label: "Time verified", next: "Your invoice and final records are being prepared." },
  invoice_sent: { stage: 5, label: "Invoice sent", next: "Review the invoice in Billing and submit payment when due." },
  paid: { stage: 5, label: "Paid", next: "This service is paid. You can request it again or share feedback." },
  closed: { stage: 5, label: "Closed", next: "This service is complete. You can request it again or share feedback." },
  cancelled: { stage: -1, label: "Cancelled", next: "This request is cancelled. Message MLS if you need clarification or want to rebook." },
};

const STATUS_ORDER = [
  "request_received", "needs_review", "quote_sent", "client_approved", "deposit_pending",
  "staffing", "interpreter_invited", "interpreter_accepted", "confirmed", "in_progress",
  "time_submitted", "client_verified", "invoice_sent", "paid", "closed",
];

function statusKey(assignment = {}) {
  if (assignment.lifecycle_status === "cancelled" || assignment.status === "cancelled") return "cancelled";
  if(!["confirmed","completed"].includes(assignment.status)){
    if(assignment.quote_status==="sent")return "quote_sent";
    if(assignment.quote_status!=="approved")return assignment.lifecycle_status==="request_received"?"request_received":"needs_review";
    if(assignment.deposit_required && assignment.deposit_status==="pending")return "deposit_pending";
    if(assignment.agreement_status!=="signed")return "client_approved";
  }
  const candidates = [assignment.lifecycle_status];
  if (assignment.quote_status === "sent") candidates.push("quote_sent");
  if (assignment.quote_status === "approved") candidates.push("client_approved");
  if (["sent", "signed"].includes(assignment.agreement_status)) candidates.push("client_approved");
  if (["pending", "partially_paid"].includes(assignment.deposit_status)) candidates.push("deposit_pending");
  if (assignment.status === "confirmed") candidates.push("confirmed");
  if (assignment.status === "completed") candidates.push("time_submitted");
  if (assignment.payment_status === "paid") candidates.push("paid");
  return candidates.filter((value) => STATUS_ORDER.includes(value)).sort((a, b) => STATUS_ORDER.indexOf(b) - STATUS_ORDER.indexOf(a))[0] || "needs_review";
}

export function clientStatusMeta(assignment = {}) {
  const key = statusKey(assignment);
  const meta = { key, ...(STATUS_META[key] || { stage: 0, label: pretty(key), next: "Open this request for the latest details from MLS." }) };
  if (["cancelled","closed","paid"].includes(key)) return meta;
  if (["sent", "viewed"].includes(assignment.agreement_status)) return { ...meta, label: "Agreement ready", next: "Review and sign the service agreement in Requests so MLS can keep moving." };
  if (assignment.quote_status === "sent") return { ...meta, label: "Quote ready", next: "Review the quote in Requests so MLS can continue with your service." };
  return meta;
}

export function assignmentLocation(assignment = {}) {
  if (assignment.delivery_mode === "VRI") return assignment.meeting_link || assignment.location_name || "Virtual service";
  return assignment.location_name || [assignment.address_line_1, assignment.address_line_2, assignment.city, assignment.state, assignment.postal_code].filter(Boolean).join(", ") || "Location pending";
}

export function assignmentIsUpcoming(assignment = {}, now = Date.now()) {
  const start = new Date(assignment.start_at).getTime();
  return Number.isFinite(start) && start >= now && !["cancelled", "closed", "paid"].includes(statusKey(assignment));
}

export function ClientServiceTracker({ assignment, compact = false }) {
  const meta = clientStatusMeta(assignment);
  if (meta.key === "cancelled") {
    return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4"><div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700"><Clock3 size={17} /></span><div><p className="font-black text-rose-950">Request cancelled</p><p className="mt-1 text-xs leading-5 text-rose-800">{meta.next}</p></div></div></div>;
  }

  return <div>
    <p className="text-sm font-semibold">{compact ? "Service progress" : meta.label} · Step {meta.stage+1} of {STAGES.length}</p>
    <div className={cx("mt-4 grid", compact ? "grid-cols-6 gap-1.5" : "grid-cols-3 gap-2 sm:grid-cols-6") }>
      {STAGES.map((stage, index) => {
        const complete = index < meta.stage;
        const current = index === meta.stage;
        return <div key={stage.key} aria-current={current?"step":undefined} className="min-w-0"><span className="sr-only">{stage.label}</span>
          <div className={cx("flex h-2 rounded-full", complete ? "bg-emerald-500" : current ? "bg-[#dd7d00]" : "bg-slate-200")} />
          {!compact && <div className="mt-2"><p className={cx("text-[10px] font-black uppercase tracking-[.08em]", complete ? "text-emerald-700" : current ? "text-[#9a5700]" : "text-slate-400")}>{stage.label}</p><p className="mt-1 hidden text-[10px] leading-4 text-slate-400 lg:block">{stage.description}</p></div>}
        </div>;
      })}
    </div>
    <p className={cx("rounded-xl bg-slate-50 text-slate-600", compact ? "mt-3 px-3 py-2 text-xs leading-5" : "mt-4 px-4 py-3 text-sm leading-6")}>{meta.next}</p>
  </div>;
}

function ActionLink({ icon: Icon, children, onClick, href, primary = false }) {
  const classes = cx("inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-black transition hover:-translate-y-0.5", primary ? "bg-[#721100] text-white" : "border border-slate-200 bg-white text-[#721100]");
  if (href) return <a href={href} target="_blank" rel="noreferrer" className={classes}><Icon size={14} />{children}</a>;
  return <button type="button" onClick={onClick} className={classes}><Icon size={14} />{children}</button>;
}

export function ClientAssignmentCard({ assignment, onOpen, onRepeat }) {
  const meta=clientStatusMeta(assignment);
  return <ServiceRow assignment={assignment} status={meta.label} onOpen={onOpen}>
    {(meta.stage===5 || meta.stage<0) && onRepeat && <ActionLink icon={CopyPlus} onClick={()=>onRepeat(assignment)}>Request again</ActionLink>}
  </ServiceRow>;
}

function calendarDate(value) {
  return new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function calendarEscape(value) {
  return String(value || "").replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
}

export function downloadAssignmentCalendar(assignment) {
  if (!assignment?.start_at || typeof window === "undefined") return;
  const location = assignmentLocation(assignment);
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Miqueas Language Solutions//Client Portal//EN", "BEGIN:VEVENT",
    `UID:${assignment.id || assignment.start_at}@miqueaslanguagesolutions.com`,
    `DTSTAMP:${calendarDate(new Date())}`,
    `DTSTART:${calendarDate(assignment.start_at)}`,
    `DTEND:${calendarDate(assignment.end_at || new Date(new Date(assignment.start_at).getTime() + 60 * 60 * 1000))}`,
    `SUMMARY:${calendarEscape(`MLS · ${assignment.service_type || "Interpreter service"}`)}`,
    `DESCRIPTION:${calendarEscape(assignment.description || "Interpreter service coordinated by Miqueas Language Solutions.")}`,
    `LOCATION:${calendarEscape(location)}`,
    "END:VEVENT", "END:VCALENDAR",
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `MLS-${String(assignment.service_type || "service").replace(/[^a-z0-9]+/gi, "-")}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export function ClientAssignmentDetail({ assignment, actions }) {
  const meta = clientStatusMeta(assignment);
  const team = (assignment.assignment_interpreters || []).filter((item) => ["accepted","completed"].includes(item.status));
  const location = assignmentLocation(assignment);
  const isVirtual = assignment.delivery_mode === "VRI" || /^https?:\/\//i.test(assignment.meeting_link || "");
  const mapHref = !isVirtual && location !== "Location pending" ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}` : "";
  const joinHref = isVirtual && /^https?:\/\//i.test(assignment.meeting_link || "") ? assignment.meeting_link : "";
  const go = (section) => { actions.closeModal?.(); actions.go?.(section); };


  const review=meta.label==="Quote ready" || meta.label==="Agreement ready";
  return <div className="space-y-5">
    <ServiceSummary assignment={assignment} status={meta.label} hint={review?null:meta.next} team={team}>
      <div className="flex flex-wrap gap-2">
        {review && <ActionLink icon={ArrowRight} primary onClick={()=>go("requests")}>{meta.label==="Quote ready"?"Review quote":"Review agreement"}</ActionLink>}
        {meta.key==="invoice_sent" && <ActionLink icon={ArrowRight} primary onClick={()=>go("billing")}>View invoice</ActionLink>}
        {meta.stage>=0 && meta.stage<5 && <ActionLink icon={CalendarPlus} onClick={()=>downloadAssignmentCalendar(assignment)}>Add to calendar</ActionLink>}
        <ActionLink icon={MessageSquare} onClick={()=>go("communications")}>Message MLS</ActionLink>
        <ActionLink icon={CopyPlus} onClick={()=>actions.openRepeatRequest?.(assignment)}>Request again</ActionLink>
      </div>
      {[3,4].includes(meta.stage) && (joinHref || mapHref) && <div className="mt-4 flex flex-wrap gap-2">{joinHref && <ActionLink icon={ExternalLink} primary href={joinHref}>Join meeting</ActionLink>}{mapHref && <ActionLink icon={MapPin} primary href={mapHref}>Open directions</ActionLink>}</div>}
      {isVirtual && !["cancelled","completed"].includes(assignment.status) && <details open={!joinHref}><summary className="cursor-pointer py-2 font-semibold">{joinHref?"Edit meeting link":"Add meeting link"}</summary><form className="mt-4 grid gap-3" onSubmit={e=>{e.preventDefault();actions.setMeetingLink(assignment.id,e.currentTarget.elements.meeting.value)}}>
        <label>Virtual meeting link<input className="mt-2 block w-full rounded-xl border p-3" name="meeting" type="url" required pattern="https://.+" placeholder="https://" defaultValue={joinHref}/></label>
        <button type="submit" className="rounded-xl border p-3 font-bold">{joinHref?"Update":"Add"} meeting link</button>
      </form></details>}
    </ServiceSummary>
  </div>;
}
