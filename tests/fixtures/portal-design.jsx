import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import "../../src/index.css";
import "../../src/portal/portal-theme.css";
import "../../src/portal/fluid-card-editor.css";
import "../../src/portal/premium.css";
import AppShell from "../../src/portal/shell";
import AdminPeopleLean from "../../src/portal/v2/adminPeopleLean";
import PortalHomeSnapshot from "../../src/portal/PortalHomeSnapshot";
import { Card, Hero } from "../../src/portal/ui";

const parameters = new URLSearchParams(window.location.search);
const role = ["admin", "interpreter", "client"].includes(parameters.get("role")) ? parameters.get("role") : "admin";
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
  const [section, setSection] = useState(parameters.get("section") || "home");
  const [opened, setOpened] = useState("");
  const actions = { go: setSection, openInvite: () => setOpened("invite"), openInterpreter: (row) => setOpened(row.id), openClient: (row) => setOpened(row.id), openRequest: () => setOpened("request") };
  return <MemoryRouter><AppShell role={role} section={section} setSection={setSection} user={workspace.user} accountName={role === "client" ? "Example organization" : "Alex Example"} layout={layout} timeZone="America/New_York" onTimeZoneChange={() => {}} refresh={() => {}} unread={3} navBadges={{ communications: 2 }}>
    {section === "home" ? <PortalHomeSnapshot role={role} workspace={workspace} operations={operations} app={app} v2={role === "admin" ? adminData : role === "client" ? clientData : {}} actions={actions} layout={layout} /> : section === "people" && role === "admin" ? <AdminPeopleLean workspace={workspace} v2={adminData} actions={actions} /> : <><Hero title={section.replace(/_/g, " ")} /><Card>Sample workspace content.</Card></>}
    {opened && <p data-testid="open-result" aria-live="polite">{opened}</p>}
  </AppShell></MemoryRouter>;
}

createRoot(document.getElementById("root")).render(<Fixture />);
