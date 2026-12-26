import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import "./src/index.css";
import "./src/portal/portal-theme.css";
import "./src/portal/fluid-card-editor.css";
import "./src/portal/premium.css";
import "./portal-review.css";
import AppShell from "./src/portal/shell";
import AdminPeopleLean from "./src/portal/v2/adminPeopleLean";
import PortalHomeSnapshot from "./src/portal/PortalHomeSnapshot";
import { Card, Hero } from "./src/portal/ui";

const parameters = new URLSearchParams(window.location.search);
const initialRole = ["admin", "interpreter", "client"].includes(parameters.get("role")) ? parameters.get("role") : "admin";
const interpreters = Array.from({ length: 32 }, (_, index) => ({
  id: `interpreter-${index + 1}`,
  first_name: ["Alexandria", "Jordan", "Cameron", "Morgan"][index % 4],
  last_name: `Example ${String(index + 1).padStart(2, "0")}`,
  email: `test-${index + 1}@very-long-example-interpreter-domain.example`,
  phone: "(305) 555-0100",
  city: "West Palm Beach", state: "FL",
  credentials: "National Interpreter Certification, Educational Interpreter Performance Assessment",
  modalities: "In-person interpreting, Video remote interpreting",
  areas_of_experience: "Healthcare, post-secondary education, community, professional development and conferences",
  years_experience: "5–10 years", assignment_type_preference: "Both",
  onsite_rate: "$75/hour", vri_rate: "$65/hour", roster_status: index % 5 ? "active" : "pending_documents",
}));
const clients = [
  { id: "client-1", organization_name: "Example Regional Medical and Community Services Center", primary_contact_name: "Avery Example", email: "appointments@regional-example-medical-center.example", phone: "(305) 555-0101", city: "Fort Lauderdale", state: "FL", industry: "Healthcare", default_service_type: "ASL / English interpreting", default_delivery_mode: "In person", account_status: "active" },
  { id: "client-2", organization_name: "Example Education Group", primary_contact_name: "Casey Example", email: "access@example-education.example", city: "Orlando", state: "FL", industry: "Education", account_status: "on_hold" },
];
const workspace = { user: { firstName: "Alex", email: "alex@example.invalid" }, admin: { clients, interpreters }, interpreter: { profile: { first_name: "Alex", last_name: "Example" } }, client: { profile: clients[0] } };
const app = { assignments: [], unreadCount: 3 };
const layout = {};
const operations = {};
const adminData = { onboarding: [{ interpreter_id: "interpreter-1", stage: "document_review", status: "in_progress" }], timeEntries: [{ status: "submitted" }], announcements: [{ id: "a", title: "Assignment updates", body: "Review the latest network updates in Communications." }] };
const clientData = { quotes: [{ status: "sent", quote_number: "EX-1001", total_amount: 240 }], invoices: [{ balance_due: 2750, status: "sent" }] };

function Fixture() {
  const [role, setRole] = useState(initialRole);
  const [section, setSection] = useState(parameters.get("section") || (initialRole === "admin" ? "people" : "home"));
  const [dark, setDark] = useState(false);
  const [timeZone, setTimeZone] = useState("America/New_York");
  useEffect(() => { document.documentElement.dataset.theme = dark ? "dark" : "light"; }, [dark]);
  const [opened, setOpened] = useState("");
  const actions = { go: setSection, openInvite: () => setOpened("invite"), openInterpreter: (row) => setOpened(row.id), openClient: (row) => setOpened(row.id), openRequest: () => setOpened("request") };
  function selectRole(nextRole) {
    setOpened("");
    setRole(nextRole);
    setSection("home");
  }
  const selectedRecord = [...interpreters, ...clients].find((record) => record.id === opened);
  return <MemoryRouter><section aria-label="Design preview controls" className="review-toolbar"><div className="review-context"><strong>MLS Portal · Design preview</strong><span>Sample records only — no live account or data</span></div><div className="review-tools"><div role="group" aria-label="Preview account type" className="review-switch">{["admin", "interpreter", "client"].map((item) => <button key={item} type="button" aria-pressed={role === item} onClick={() => selectRole(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div><button className="review-theme" type="button" onClick={() => setDark((value) => !value)} aria-pressed={dark}>{dark ? "Light mode" : "Dark mode"}</button></div></section><AppShell key={role} role={role} section={section} setSection={setSection} user={workspace.user} accountName={role === "client" ? "Example organization" : "Alex Example"} layout={layout} timeZone={timeZone} onTimeZoneChange={setTimeZone} refresh={() => {}} unread={3} navBadges={{ communications: 2 }}>
    {section === "home" ? <PortalHomeSnapshot role={role} workspace={workspace} operations={operations} app={app} v2={role === "admin" ? adminData : role === "client" ? clientData : {}} actions={actions} layout={layout} /> : section === "people" && role === "admin" ? <AdminPeopleLean workspace={workspace} v2={adminData} actions={actions} /> : <><Hero title={section.replace(/_/g, " ")} /><Card><p className="text-lg font-bold">Design preview only</p><p className="mt-2 text-sm">This section uses the refreshed portal styling. The detailed workflows, live records and account actions are available in the secure production portal. Use Home or, in the Admin role, People to explore the interactive review.</p></Card></>}
    {opened && <div className="review-message" role="status"><div><strong>{selectedRecord ? (selectedRecord.organization_name || `${selectedRecord.first_name} ${selectedRecord.last_name}`) : "Sample action"}</strong><p>{selectedRecord ? selectedRecord.email : "This action is simulated. No live record was created or changed."}</p></div><button type="button" onClick={() => setOpened("")} aria-label="Dismiss preview message">Dismiss</button></div>}
  </AppShell></MemoryRouter>;
}

createRoot(document.getElementById("root")).render(<Fixture />);
