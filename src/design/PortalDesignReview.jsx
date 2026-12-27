import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, Moon, Sun, X } from "lucide-react";
import AppShell from "../portal/shell";
import PortalHomeSnapshot from "../portal/PortalHomeSnapshot";
import { DataTable } from "../portal/DataTable";
import { Badge, Card, SectionHeader, formatDate, pretty } from "../portal/ui";
import "../portal/portalStyles";

const roles = ["client", "admin", "interpreter"];
const names = { client: "Jordan Lee", admin: "Alex Rivera", interpreter: "Taylor Brooks" };
const date = (days, hour = 15) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  value.setHours(hour, 0, 0, 0);
  return value.toISOString();
};
const assignment = (id, service_type, days, lifecycle_status, delivery_mode, location_name, staffed = true) => ({
  id, service_type, lifecycle_status, status: lifecycle_status, delivery_mode, location_name,
  start_at: date(days), end_at: date(days, 17), city: "Orlando", state: "FL",
  clients: { organization_name: "Example Community Center", primary_contact_name: "Jordan Lee" },
  assignment_interpreters: staffed ? [{ id: "team-" + id, status: "accepted", interpreters: { first_name: "Taylor", last_name: "Brooks" } }] : [],
  required_interpreters: 1,
});
const confirmed = assignment("sample-101", "Educational interpreting", 2, "confirmed", "On-site", "Example Learning Center");
const business = assignment("sample-102", "Business meeting", 6, "confirmed", "VRI", "Virtual meeting");
const clinic = assignment("sample-103", "Medical appointment", 8, "quote_sent", "On-site", "Example Wellness Clinic", false);
const community = assignment("sample-104", "Community workshop", 9, "request_received", "On-site", "Example Community Center", false);
const completed = assignment("sample-105", "Professional development workshop", -2, "time_submitted", "VRI", "Virtual meeting");
const documents = [{ id: "sample-doc", status: "requested", title: "Updated contact information" }];
const common = {
  quotes: [{ id: "q1", assignment_id: confirmed.id, status: "approved", total_amount: 240 }, { id: "q2", assignment_id: business.id, status: "approved", total_amount: 200 }, { id: "q3", quote_number: "DEMO-103", assignment_id: clinic.id, assignments: clinic, status: "sent", total_amount: 180 }, { id: "q4", assignment_id: completed.id, status: "approved", total_amount: 240 }],
  agreements: [confirmed, business, completed].map(a => ({ id: "agreement-" + a.id, assignment_id: a.id, status: "signed" })),
  invoices: [{ id: "invoice-1", assignment_id: completed.id, balance_due: 240, status: "sent" }],
  expenses: [], timeEntries: [{ id: "time-1", assignment_id: completed.id, status: "submitted", hours: 2 }],
  payments: [{ id: "pay-1", assignment_id: completed.id, contractor_payment_status: "processing" }],
  announcements: [{ id: "news-1", title: "Welcome to the MLS workspace", body: "This is a fictional announcement for design review." }],
};
const sectionTitle = { assignments: "Services and operations", requests: "Service requests", work: "Interpreter work", people: "People", finance: "Billing & pay", billing: "Billing", payments: "Time & pay", compliance: "Compliance", documents: "Documents", communications: "Communications", notifications: "Notifications", schedule: "Availability", reports: "Reports", learning: "Learning", feedback: "Feedback", profile: "Profile", settings: "Settings" };

function reviewRows(role, section, assignments) {
  if (["assignments", "requests", "work", "schedule"].includes(section)) {
    return assignments.map(item => ({ id: item.id, name: item.service_type, description: item.location_name, status: item.lifecycle_status, date: item.start_at, mode: item.delivery_mode, item }));
  }
  const examples = {
    people: [["Example Community Center", "Client organization", "active"], ["Taylor Brooks", "Interpreter • Orlando, FL", "active"], ["Morgan Davis", "Interpreter • Remote", "in_progress"]],
    finance: [["DEMO-INV-001", "Workshop invoice • $240", "sent"], ["DEMO-TIME-001", "Review actual time • 2 hours", "submitted"]],
    billing: [["DEMO-INV-001", "Workshop invoice • $240", "sent"]],
    payments: [["Professional development workshop", "2 submitted hours", "processing"]],
    compliance: [["Interpreter onboarding", "Credential and agreement review", "in_progress"], ["Requested document", "Awaiting document submission", "requested"]],
    documents: [["Updated contact information", "Requested for profile review", "requested"]],
    communications: [["Example service update", "MLS scheduling team", "unread"]],
    notifications: [["Example service update", "Upcoming assignment confirmation", "unread"]],
    reports: [["Upcoming assignments", "Example scheduling overview", "active"]],
    learning: [["Professional practice", "Example learning item", "in_progress"]],
    feedback: [["Service feedback", "Example completed assignment", "completed"]],
    profile: [[names[role], "Fictional profile for design review", "active"]],
    settings: [["Workspace preferences", "Theme, time zone, and layout", "active"]],
  }[section] || [];
  return examples.map(([name, description, status], index) => ({ id: "demo-" + index, name, description, status, date: date(index + 1), mode: "—" }));
}

export default function PortalDesignReview() {
  const [params, setParams] = useSearchParams();
  const role = roles.includes(params.get("role")) ? params.get("role") : "client";
  const [section, setSection] = useState("home");
  const [filter, setFilter] = useState("");
  const [detail, setDetail] = useState(null);
  const [timeZone, setTimeZone] = useState("America/New_York");
  const [notice, setNotice] = useState("");
  const [dark, setDark] = useState(false);
  const [firstName, lastName] = names[role].split(" ");
  const assignments = useMemo(() => role === "admin" ? [confirmed, business, clinic, community, completed] : role === "client" ? [confirmed, business, clinic] : [confirmed, business, completed], [role]);
  const workspace = { user: { firstName, lastName }, admin: { documentRequests: documents }, client: { documentRequests: documents }, interpreter: { documentRequests: documents, documents: [] } };
  const v2 = { ...common, onboarding: role === "admin" ? [{ id: "onboarding-sample", status: "in_progress" }] : { status: "completed" } };
  const go = next => { setSection(next); setFilter(""); setDetail(null); window.scrollTo({ top: 0, behavior: "instant" }); };
  const open = item => setDetail(item);
  const actions = { go, openAssignment: open, openRequest: () => go("requests"), openRepeatRequest: () => go("requests"), submitBid: item => open(item.assignments) };
  const rows = useMemo(() => reviewRows(role, section, assignments).filter(item => [item.name, item.description, item.status].join(" ").toLowerCase().includes(filter.toLowerCase())), [role, section, assignments, filter]);
  const cols = [
    { key: "name", label: "Record", width: 260, required: true, pinned: "start", render: row => <button className="mls-review-record" onClick={() => setDetail(row.item || row)}>{row.name}</button> },
    { key: "description", label: "Details", width: 280, value: row => row.description },
    { key: "status", label: "Status", width: 160, render: row => <Badge value={row.status} /> },
    { key: "date", label: "Date", width: 210, value: row => formatDate(row.date) },
    { key: "mode", label: "Delivery", width: 150, value: row => row.mode },
  ];
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.dataset.theme;
    root.dataset.theme = dark ? "dark" : "light";
    return () => { if (previous) root.dataset.theme = previous; else delete root.dataset.theme; };
  }, [dark]);
  useEffect(() => {
    const before = document.title;
    document.title = "MLS Portal · Design review";
    return () => { document.title = before; };
  }, []);
  useEffect(() => {
    if (!detail) return;
    const close = event => { if (event.key === "Escape") setDetail(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [detail]);

  return <div className="mls-design-review">
    <div className="mls-review-bar"><div className="mls-review-description"><strong>MLS design review</strong><span>Fictional sample records · no live account access or changes</span></div>
      <div className="mls-review-controls"><div className="mls-review-roles" aria-label="Portal role">{roles.map(item => <button key={item} aria-pressed={item === role} onClick={() => { setParams({ role: item }); go("home"); }}>{pretty(item)}</button>)}</div><button aria-label={dark ? "Light theme" : "Dark theme"} onClick={() => setDark(value => !value)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button><a href="/"><ArrowLeft size={16} /> Website</a></div>
    </div>
    <AppShell key={role} role={role} section={section} setSection={go} user={{ firstName, lastName }} accountName={names[role]} unread={1} layout={{}} timeZone={timeZone} onTimeZoneChange={setTimeZone} refresh={() => { setNotice("Sample workspace refreshed. No live data was changed."); }} reviewOnly>
      {notice && <p role="status" className="mb-4 text-sm">{notice}</p>}
      {section === "home" ? <PortalHomeSnapshot role={role} workspace={workspace} app={{ assignments, unreadCount: 1 }} v2={v2} operations={{ opportunities: [{ id: "opp-1", assignments: community, status: "open" }], training: [{ id: "training-1", progress: { status: "in_progress" } }] }} identityName={names[role]} actions={actions} layout={{}} /> : <Card>
        <SectionHeader title={sectionTitle[section] || pretty(section)} />
        <p className="mt-2 text-sm text-slate-500">Sample records to review table layout, navigation, and responsive behavior.</p>
        <label className="mls-review-filter mt-5 block"><span className="sr-only">Filter records</span><input placeholder="Search sample records" value={filter} onChange={event => setFilter(event.target.value)} /></label>
        <div className="mt-4"><DataTable label={sectionTitle[section] || "Sample records"} rows={rows} columns={cols} /></div>
      </Card>}
    </AppShell>
    {detail && <div className="mls-review-modal-backdrop" onClick={() => setDetail(null)}><div className="mls-review-modal" role="dialog" aria-modal="true" aria-label="Sample record details" onClick={event => event.stopPropagation()}><button autoFocus className="mls-review-modal-close" aria-label="Close details" onClick={() => setDetail(null)}><X size={20} /></button><span className="text-xs font-semibold">Sample record</span><h2>{detail.service_type || detail.name}</h2><Badge value={detail.lifecycle_status || detail.status} /><p>{detail.location_name || detail.description}</p><p>{formatDate(detail.start_at || detail.date)}</p><p className="text-xs">For visual review only. Live record actions are available in the authenticated portal.</p></div></div>}
  </div>;
}
