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
import IOSNotificationCenter from "../../src/portal/IOSNotificationCenter";
import CommunicationsCenter from "../../src/portal/CommunicationsCenter";
import SecureInterpreterProfileForm from "../../src/portal/SecureInterpreterProfileForm";
import { ClientProfileForm, EMPTY_CLIENT, EMPTY_INTERPRETER } from "../../src/portal/forms";
import { Card, Hero, Modal } from "../../src/portal/ui";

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
const workspace = { user: { id: "fixture-user", firstName: "Alex", email: "alex@example.invalid" }, admin: { clients, interpreters }, interpreter: { profile: { first_name: "Alex", last_name: "Example" } }, client: { profile: clients[0] } };
const app = { assignments: [], unreadCount: 3 };
const layout = {};
const operations = {};
const adminData = { onboarding: [{ interpreter_id: "interpreter-1", stage: "document_review", status: "in_progress" }], timeEntries: [{ status: "submitted" }], announcements: [{ id: "a", title: "Assignment updates", body: "Review the latest network updates in Communications." }] };
const clientData = { quotes: [{ status: "sent", quote_number: "EX-1001", total_amount: 240 }], invoices: [{ balance_due: 2750, status: "sent" }] };

function Fixture() {
  const [section, setSection] = useState(parameters.get("section") || "home");
  const [opened, setOpened] = useState("");
  const [profileDraft, setProfileDraft] = useState({ ...EMPTY_INTERPRETER, first_name: "Alex", last_name: "Example", credentials: "Legacy credential", modalities: "Trilingual (ASL, English, Spanish)", state: "FL", availability_monday: "Morning (6AM-12PM)" });
  const [clientDraft, setClientDraft] = useState({ ...EMPTY_CLIENT, organization_name: "Example organization", industry: "Legacy industry" });
  const [notifications, setNotifications] = useState([{ id: "n1", title: "Assignment updated", category: "assignment", created_at: new Date().toISOString(), body: "New details are available.", is_read: false }]);
  const [modal, setModal] = useState(false);
  const actions = { go: setSection, openInvite: () => setOpened("invite"), openInterpreter: (row) => setOpened(row.id), openClient: (row) => setOpened(row.id), openRequest: () => setOpened("request") };
  return <MemoryRouter><AppShell role={role} section={section} setSection={setSection} user={workspace.user} accountName={role === "client" ? "Example organization" : "Alex Example"} layout={layout} timeZone="America/New_York" onTimeZoneChange={() => {}} refresh={() => {}} overlays={<Modal open={modal} close={() => setModal(false)} title="Edit profile"><SecureInterpreterProfileForm draft={profileDraft} setDraft={setProfileDraft} submit={(event) => { event.preventDefault(); setModal(false); }} /></Modal>} unread={notifications.filter((item) => !item.is_read).length} navBadges={{ communications: 2 }}>
    {section === "home" ? <PortalHomeSnapshot role={role} workspace={workspace} operations={operations} app={app} v2={role === "admin" ? adminData : role === "client" ? clientData : {}} actions={actions} layout={layout} /> : section === "people" && role === "admin" ? <AdminPeopleLean workspace={workspace} v2={adminData} actions={actions} /> : section === "notifications" ? <IOSNotificationCenter app={{ notifications }} actions={{ markNotificationRead: (id) => setNotifications((current) => current.map((item) => (!id || item.id === id) ? { ...item, is_read: true } : item)), markNotificationUnread: (id) => setNotifications((current) => current.map((item) => item.id === id ? { ...item, is_read: false } : item)), openNotification: () => setSection("home"), clearNotifications: () => setNotifications([]), dismissNotification: () => setNotifications([]) }} /> : section === "communications" ? <CommunicationsCenter workspace={workspace} onRefresh={() => {}} /> : section === "profile" ? <><Hero title="Profile" /><Card>{role === "client" ? <ClientProfileForm draft={clientDraft} setDraft={setClientDraft} submit={(event) => event.preventDefault()} /> : <><button type="button" onClick={() => setModal(true)}>Edit in dialog</button><SecureInterpreterProfileForm draft={profileDraft} setDraft={setProfileDraft} submit={(event) => event.preventDefault()} /></>}</Card><pre hidden data-testid="profile-values">{JSON.stringify(role === "client" ? clientDraft : profileDraft)}</pre></> : <><Hero title={section.replace(/_/g, " ")} /><Card>Sample workspace content.</Card></>}
    {opened && <p data-testid="open-result" aria-live="polite">{opened}</p>}
  </AppShell></MemoryRouter>;
}

createRoot(document.getElementById("root")).render(<Fixture />);
