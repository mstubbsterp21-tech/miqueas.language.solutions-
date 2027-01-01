import { ChoiceSelect } from "../ChoiceControls";
import { useState } from "react";
import { Download, ExternalLink, FileText, Clock3, Ellipsis, Plus, Search, ShieldCheck, Trash2, UploadCloud, UserCheck, XCircle } from "lucide-react";
import { Badge, EmptyState, Field, Modal, INPUT, pretty, formatDate } from "../ui";
import { ActionButton, SelectField, usePortalNow } from "./shared";

import { zonedInputValue } from "../timezones";
import { INTERPRETER_DOCUMENTS, CLIENT_DOCUMENTS } from "../forms";

const documentNames = Object.fromEntries([...INTERPRETER_DOCUMENTS, ...CLIENT_DOCUMENTS]);
const calendarDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const pageSize = 10;
const sections = {
  Documents: { icon: FileText, label: "Document", date: "Uploaded", search: "Search accounts or files", empty: "Files will appear here once uploaded." },
  Requests: { icon: Clock3, label: "Request", date: "Due", search: "Search requests or names", empty: "Use Request document to ask for a file." },
  Credentials: { icon: ShieldCheck, label: "Credential", date: "Expires", search: "Search credentials or names", action: "Add credential", empty: "Add an interpreter credential to track its expiration." },
  Onboarding: { icon: UserCheck, label: "Stage", date: "Due", search: "Search stages or names", action: "Update onboarding", empty: "Update onboarding to record an interpreter’s next step." },
};

const emptyCredential = { interpreterId: "", credentialType: "certification", credentialName: "", credentialNumber: "", issuer: "", issuedOn: "", expiresOn: "", verificationStatus: "pending", notes: "" };
const emptyOnboarding = { interpreterId: "", stage: "application", status: "active", assignedReviewer: "", dueDate: "", score: "", recommendation: "", notes: "" };
const cancellableRequestStatuses = new Set(["requested", "viewed", "overdue"]);

export default function AdminComplianceV2({ workspace, v2, actions, saving }) {
  const now = usePortalNow();
  const clients = workspace.admin?.clients || [];
  const interpreters = (workspace.admin?.interpreters || []).filter((item) => item.roster_status !== "removed");
  const [credential, setCredential] = useState(emptyCredential);
  const [onboarding, setOnboarding] = useState(emptyOnboarding);
  const [cancelled, setCancelled] = useState({});
  const documentRequests = (workspace.admin?.documentRequests || []).map(item =>
    cancellableRequestStatuses.has(item.status) && cancelled[item.id] ? cancelled[item.id] : item);
  const interpreterOptions = interpreters.map((item) => ({ value: item.id, label: `${item.first_name || ""} ${item.last_name || ""}`.trim() || item.email }));
  const credentials = v2?.credentials || [];
  const uploadedDocuments = [
    ...clients.flatMap((client) => (client.client_documents || []).map((document) => ({
      ...document,
      audienceType: "client",
      ownerId: client.id,
      ownerName: client.organization_name || client.primary_contact_name || client.email || "Client",
      ownerRecord: client,
    }))),
    ...interpreters.flatMap((interpreter) => (interpreter.interpreter_documents || []).map((document) => ({
      ...document,
      audienceType: "interpreter",
      ownerId: interpreter.id,
      ownerName: `${interpreter.first_name || ""} ${interpreter.last_name || ""}`.trim() || interpreter.email || "Interpreter",
      ownerRecord: interpreter,
    }))),
  ].sort((left, right) => new Date(right.uploaded_at || 0).getTime() - new Date(left.uploaded_at || 0).getTime());
  const pipelines = v2?.onboarding || [];
  function requestRecipient(request) {
    if (request.audience_type === "client") {
      const client = clients.find((item) => item.id === request.client_id);
      return client?.organization_name || client?.primary_contact_name || client?.email || "Client";
    }
    const interpreter = interpreters.find((item) => item.id === request.interpreter_id);
    return `${interpreter?.first_name || ""} ${interpreter?.last_name || ""}`.trim() || interpreter?.email || "Interpreter";
  }

  async function saveCredential(event) {
    event.preventDefault();
    await actions.saveCredential(credential);
    setCredential(emptyCredential);
    close();
    show("Credentials");
  }

  async function saveOnboarding(event) {
    event.preventDefault();
    await actions.updateOnboarding(onboarding);
    setOnboarding(emptyOnboarding);
    close();
    show("Onboarding");
  }

  async function cancelRequest(request) {
    const confirmed = window.confirm("Cancel this document request? The recipient will no longer be able to submit documents through this request.");
    if (!confirmed) return;
    const result = await actions.cancelDocumentRequest(request.id);
    if (result?.request) {
      setCancelled(current => ({ ...current, [result.request.id]: result.request }));
    }
  }

  const [section, setSection] = useState("Documents");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(0);
  const [editor, setEditor] = useState("");
  const [selected, setSelected] = useState("");
  const today = zonedInputValue(now).slice(0, 10);
  const horizon = new Date(Date.parse(today) + 90 * 864e5).toISOString().slice(0, 10);
  const person = item => interpreterOptions.find(option => option.value === item.interpreter_id)?.label ||
    [item.interpreters?.first_name, item.interpreters?.last_name].filter(Boolean).join(" ") || "Interpreter";

  function credentialRow(item) {
    const expired = item.verification_status === "expired" || (item.expires_on && item.expires_on < today);
    return {
      id: item.id, title: item.credential_name, owner: person(item), detail: item.issuer,
      date: item.expires_on, status: expired ? "expired" : item.verification_status,
      warning: !expired && item.expires_on && item.expires_on <= horizon ? "Within 90 days" : "",
    };
  }
  const groups = {
    Documents: uploadedDocuments.map(file => ({
      id: file.audienceType + file.id, file, title: documentNames[file.document_type] || pretty(file.document_type),
      owner: file.ownerName, detail: file.file_name, status: file.status || "uploaded",
      date: file.uploaded_at?.length === 10 ? file.uploaded_at : zonedInputValue(file.uploaded_at).slice(0, 10), audience: file.audienceType,
    })),
    Requests: documentRequests.map(request => ({
      id: request.id, request, title: request.title || "Document request", owner: requestRecipient(request),
      detail: request.instructions, date: request.due_date, audience: request.audience_type,
      status: cancellableRequestStatuses.has(request.status) && request.due_date && request.due_date < today ? "overdue" : request.status,
    })),
    Credentials: credentials.map(credentialRow),
    Onboarding: pipelines.map(item => ({
      id: item.id, title: pretty(item.stage), owner: person(item), date: item.due_date,
      detail: item.assigned_reviewer && "Reviewer · " + item.assigned_reviewer, status: item.status,
      warning: item.due_date && item.due_date < today && ["active", "waiting"].includes(item.status) ? "Overdue" : "",
    })),
  };
  const rows = groups[section];
  const tab = sections[section];
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = rows.filter(row => {
    const haystack = [row.owner, row.title, row.detail, row.audience, row.status, row.warning].join(" ").toLowerCase();
    return (!filter || filter === row.status || filter === row.warning) && terms.every(term => haystack.includes(term));
  });
  if (section !== "Documents") {
    const priority = row => row.status === "overdue" || row.warning === "Overdue" || row.status === "expired" ? 0 :
      row.warning || cancellableRequestStatuses.has(row.status) || ["waiting","active","pending"].includes(row.status) ? 1 : 2;
    matches.sort((a,b) => priority(a) - priority(b) || (a.date || "9999").localeCompare(b.date || "9999"));
  }
  const totalPages = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, Math.max(0, totalPages - 1));
  const file = groups.Documents.find(row => row.id === selected)?.file;
  const context = file && { audienceType: file.audienceType, ownerId: file.ownerId };
  const close = () => { setEditor(""); setSelected(""); };
  function show(name, value = "") {
    setSection(name);
    setQuery("");
    setFilter(value);
    setPage(0);
  }
  const alerts = [
    ["Requests", "overdue", "overdue requests"],
    ["Credentials", "expired", "expired credentials"],
    ["Credentials", "Within 90 days", "expiring within 90 days"],
    ["Onboarding", "Overdue", "overdue onboarding steps"],
  ].map(([name, value, label]) => ({
    name, value, label, count: groups[name].filter(row => row.status === value || row.warning === value).length,
  })).filter(alert => alert.count);

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Compliance</h1>
        <ActionButton icon={Plus} onClick={tab.action ? () => setEditor(section) : actions.openDocumentRequest}>
          {tab.action || "Request document"}
        </ActionButton>
      </div>

      {alerts.length > 0 && <div className="flex flex-wrap items-center gap-x-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-1 text-sm text-amber-950">
        <span className="inline-flex items-center gap-2 py-2 font-bold"><Clock3 size={16}/>Needs attention</span>
        {alerts.map(({name, value, label, count}) =>
          <button key={label} type="button" className="min-h-11 underline underline-offset-4" onClick={() => show(name,value)}>
            {label.charAt(0).toUpperCase() + label.slice(1)} ({count})
          </button>)}
      </div>}

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4" role="group" aria-label="Compliance sections">
        {Object.entries(sections).map(([name, {icon: Icon}]) =>
          <button key={name} type="button" onClick={() => show(name)} aria-pressed={section === name}
            style={section === name ? {backgroundColor:"var(--mls-primary)",color:"var(--mls-on-primary)"} : undefined}
            className="flex min-w-0 flex-col gap-1 rounded-2xl border border-black/10 bg-white p-3 text-left text-slate-800 transition hover:shadow-md sm:p-4">
            <span className="flex w-full items-center justify-between gap-2">
              <span className="text-2xl font-bold tabular-nums">{groups[name].length}</span><Icon size={20} aria-hidden/>
            </span>
            <span className="text-sm font-semibold [overflow-wrap:anywhere]">{name}</span>
          </button>)}
      </div>

      <section aria-label={section} className="min-w-0 rounded-2xl border border-black/10 bg-white text-slate-900">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <label className="relative min-w-0 flex-[2_1_15rem]">
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/>
            <input aria-label={"Search " + section} type="search" className={INPUT} style={{paddingLeft:38}}
              placeholder={tab.search} value={query} onChange={e => { setQuery(e.target.value); setPage(0); }}/>
          </label>
          <select aria-label="Filter by status" className={INPUT} style={{flex:"1 1 10rem",minWidth:0}}
            value={filter} onChange={e => {setFilter(e.target.value);setPage(0);}}>
            <option value="">All statuses</option>
            {[...new Set([...rows.flatMap(row => [row.warning,row.status]),filter].filter(Boolean))].map(value =>
              <option key={value} value={value}>{pretty(value)}</option>)}
          </select>
          {(filter || query) && <button type="button" className="min-h-11 text-sm font-semibold underline" onClick={() => show(section)}>Clear</button>}
        </div>
        <div className="hidden border-y border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold text-slate-600 xl:grid xl:grid-cols-[2fr_1.3fr_1fr_1fr_44px] xl:gap-4">
          <span>{tab.label}</span><span>{section === "Documents" || section === "Requests" ? "Account" : "Interpreter"}</span>
          <span>{tab.date}</span><span>Status</span>
        </div>
        <ul className="divide-y divide-slate-200">
          {matches.slice(current * pageSize, (current + 1) * pageSize).map(row =>
            <li key={row.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-4 text-sm [overflow-wrap:anywhere] xl:grid-cols-[2fr_1.3fr_1fr_1fr_44px] xl:px-5">
              <div className="min-w-0">
                {row.file ? <button className="inline-flex items-center gap-2 text-left font-bold hover:underline" type="button"
                  aria-label={"Open " + row.title + " for " + row.owner}
                  onClick={() => actions.openDocument(row.file, "view", {audienceType: row.audience, ownerId: row.file.ownerId})}>
                  {row.title} <ExternalLink size={14} className="shrink-0"/></button> : <p className="font-bold">{row.title}</p>}
                {row.detail && <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-600">{row.detail}</p>}
                {row.request && row.status === "cancelled" && <p className="text-xs">Cancelled {row.request?.cancelled_at && formatDate(row.request.cancelled_at)} {row.request?.cancelled_by_email && "by " + row.request.cancelled_by_email}</p>}
              </div>
              <div className="col-start-1 min-w-0 xl:col-auto">{row.owner}
                {row.audience && <p className="text-xs text-slate-500">{pretty(row.audience)}</p>}
              </div>
              <div className="col-start-1 min-w-0 text-xs xl:col-auto">
                <span className="xl:hidden">{tab.date} · </span>{row.date ? calendarDate.format(new Date(row.date.slice(0,10) + "T12:00:00Z")) : "Not set"}
                {row.warning && <p className="mt-1 font-bold text-amber-800">{row.warning}</p>}
              </div>
              <div className="col-start-2 row-start-1 max-w-28 xl:col-auto xl:row-auto"><Badge value={row.status}/></div>
              {row.file && <button type="button" aria-label={"File actions for " + row.owner + " " + row.title} title="File Actions"
                onClick={() => setSelected(row.id)} className="col-start-2 row-start-2 grid size-11 place-items-center justify-self-end rounded-xl border border-slate-200 hover:bg-slate-100 xl:col-auto xl:row-auto"><Ellipsis size={20}/></button>}
              {row.request && cancellableRequestStatuses.has(row.request.status) &&
                <button type="button" aria-label={"Cancel request for " + row.owner} title="Cancel Request" disabled={saving} onClick={() => cancelRequest(row.request)}
                  className="col-start-2 row-start-2 grid size-11 place-items-center justify-self-end rounded-xl text-rose-700 hover:bg-rose-50 xl:col-auto xl:row-auto"><XCircle size={19}/></button>}
            </li>)}
        </ul>
        {matches.length === 0 && <div className="p-6"><EmptyState icon={tab.icon} title={rows.length ? "No matching records" : "No " + section.toLowerCase() + " records"} text={rows.length ? "Try another name or clear the filters." : tab.empty}/></div>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3 text-sm">
          <span role="status">{totalPages > 1 && (current * pageSize + 1) + "–" + Math.min(matches.length, (current+1)*pageSize) + " of "}{matches.length} {matches.length === 1 ? "record" : "records"}</span>
          {totalPages > 1 && <div className="flex gap-3">
            <button className="min-h-11 font-semibold disabled:opacity-40" disabled={!current} onClick={() => setPage(current-1)}>Previous</button>
            <button className="min-h-11 font-semibold disabled:opacity-40" disabled={current+1 >= totalPages} onClick={() => setPage(current+1)}>Next</button>
          </div>}
        </div>
      </section>
      <Modal open={Boolean(file)} close={close} title="File Actions" center>
        {file && <div className="grid gap-3 [overflow-wrap:anywhere]">
          <div><p className="font-semibold">{file.ownerName}</p><p>{file.file_name}</p></div>
          <ActionButton icon={ExternalLink} onClick={() => { close(); actions.openDocument(file,"view",context); }}>Open</ActionButton>
          <ActionButton tone="soft" icon={Download} onClick={() => { close(); actions.openDocument(file,"download",context); }}>Download</ActionButton>
          <ActionButton tone="soft" icon={UploadCloud} onClick={() => { close(); actions[file.audienceType === "client" ? "openClient" : "openInterpreter"](file.ownerRecord); }}>Manage files</ActionButton>
          <ActionButton tone="danger" icon={Trash2} onClick={() => { close(); actions.removeDocument(file,context); }}>Delete</ActionButton>
        </div>}
      </Modal>
      <Modal open={editor === "Credentials"} close={close} title="Add Credential">
          <form onSubmit={saveCredential} className="grid gap-4">
            <Field name="Interpreter" required><SelectField value={credential.interpreterId} onChange={(event) => setCredential({ ...credential, interpreterId: event.target.value })} options={interpreterOptions} /></Field>
            <div className="grid gap-3 sm:grid-cols-2"><Field name="Type" required><SelectField value={credential.credentialType} onChange={(event) => setCredential({ ...credential, credentialType: event.target.value })} options={["certification", "state_license", "eipa", "insurance", "w9", "contract", "screening", "other"]} /></Field><Field name="Credential Name" required group><ChoiceSelect label="Credential name" required value={credential.credentialName} options={["NIC", "CDI", "BEI", "EIPA", "State license", "Liability insurance", "W-9", "Independent contractor agreement", "Ethics screening", "Performance screening"]} onChange={(value) => setCredential((current) => ({ ...current, credentialName: value }))} /></Field></div>
            <div className="grid gap-3 sm:grid-cols-2"><Field name="Number"><input className={INPUT} value={credential.credentialNumber} onChange={(event) => setCredential({ ...credential, credentialNumber: event.target.value })} /></Field><Field name="Issuer" group><ChoiceSelect label="Issuer" value={credential.issuer} options={["RID", "CASLI", "BEI", "EIPA", "State licensing board", "MLS", "Insurance provider"]} onChange={(value) => setCredential((current) => ({ ...current, issuer: value }))} /></Field></div>
            <div className="grid gap-3 sm:grid-cols-2"><Field name="Issued"><input className={INPUT} type="date" value={credential.issuedOn} onChange={(event) => setCredential({ ...credential, issuedOn: event.target.value })} /></Field><Field name="Expires"><input className={INPUT} type="date" value={credential.expiresOn} onChange={(event) => setCredential({ ...credential, expiresOn: event.target.value })} /></Field><Field name="Status"><SelectField value={credential.verificationStatus} onChange={(event) => setCredential({ ...credential, verificationStatus: event.target.value })} options={["pending", "verified", "rejected", "expired", "waived"]} /></Field></div>
            <Field name="Notes"><textarea className={INPUT} rows={3} value={credential.notes} onChange={(event) => setCredential({ ...credential, notes: event.target.value })} /></Field>
            <ActionButton type="submit" disabled={saving || !credential.interpreterId || !credential.credentialName}>Save credential</ActionButton>
          </form>
      </Modal>
      <Modal open={editor === "Onboarding"} close={close} title="Update Onboarding">
          <form onSubmit={saveOnboarding} className="grid gap-4">
            <Field name="Interpreter" required><SelectField value={onboarding.interpreterId} onChange={(event) => setOnboarding({ ...onboarding, interpreterId: event.target.value })} options={interpreterOptions} /></Field>
            <div className="grid gap-3 sm:grid-cols-2"><Field name="Stage" required><SelectField value={onboarding.stage} onChange={(event) => setOnboarding({ ...onboarding, stage: event.target.value })} options={["application", "document_review", "ethics_screening", "performance_screening", "interview", "agreement", "compliance", "approved", "active", "on_hold", "declined"]} /></Field><Field name="Status"><SelectField value={onboarding.status} onChange={(event) => setOnboarding({ ...onboarding, status: event.target.value })} options={["active", "waiting", "completed", "declined", "on_hold"]} /></Field></div>
            <div className="grid gap-3 sm:grid-cols-2"><Field name="Reviewer"><input className={INPUT} value={onboarding.assignedReviewer} onChange={(event) => setOnboarding({ ...onboarding, assignedReviewer: event.target.value })} /></Field><Field name="Due Date"><input className={INPUT} type="date" value={onboarding.dueDate} onChange={(event) => setOnboarding({ ...onboarding, dueDate: event.target.value })} /></Field><Field name="Score"><input className={INPUT} type="number" step="0.01" value={onboarding.score} onChange={(event) => setOnboarding({ ...onboarding, score: event.target.value })} /></Field></div>
            <Field name="Recommendation" group><ChoiceSelect label="Recommendation" value={onboarding.recommendation} options={["Approve", "Proceed to next stage", "Additional documentation", "Additional screening", "Hold", "Decline"]} onChange={(value) => setOnboarding((current) => ({ ...current, recommendation: value }))} /></Field>
            <Field name="Notes"><textarea className={INPUT} rows={3} value={onboarding.notes} onChange={(event) => setOnboarding({ ...onboarding, notes: event.target.value })} /></Field>
            <ActionButton type="submit" disabled={saving || !onboarding.interpreterId}>Update onboarding</ActionButton>
          </form>
      </Modal>
    </div>
  );
}
