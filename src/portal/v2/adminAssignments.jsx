import { DataTable } from "../DataTable";
import { formatDate } from "../ui";
import { useMemo, useState } from "react";
import { AlertCircle, CalendarDays, CheckCircle2, Filter, Search, Users } from "lucide-react";
import { NewAssignmentControl } from "../AssignmentAdminControls";
import { staffingCount, requiredCount, AdminOperationsCard, adminAssignmentMeta, recordsForAssignment } from "../agencyWorkflowExperience";
import { Card, EmptyState, Hero, Metric, SectionHeader } from "../ui";
import { ActionButton, usePortalNow } from "./shared";

const FILTERS = [
  ["action", "Needs action"],
  ["authorization", "Authorization"],
  ["staffing", "Staffing"],
  ["service", "Service"],
  ["closeout", "Closeout"],
  ["archive", "Archive"],
  ["all", "All"],
];

function filterStage(meta, value) {
  if (value === "all") return true;
  if (value === "action") return meta.stage !== 3 && meta.title !== "Archived";
  if (value === "authorization") return meta.stage <= 1;
  if (value === "staffing") return meta.stage === 2;
  if (value === "service") return meta.stage === 3;
  if (value === "closeout") return meta.stage >= 4 && meta.title !== "Archived";
  if (value === "archive") return meta.title === "Archived";
  return true;
}

export default function AdminAssignmentsV2({ workspace, app, v2, actions }) {
  const assignments = useMemo(() => app?.assignments || workspace.admin?.assignments || [], [app?.assignments, workspace.admin?.assignments]);
  const clients = workspace.admin?.clients || [];

  const now = usePortalNow();
  const [table,setTable]=useState(false);
  const [view, setView] = useState("action");
  const [query, setQuery] = useState("");
  const prepared = useMemo(() => assignments.map((assignment) => {
    const records = recordsForAssignment(v2, assignment.id);
    return { assignment, records, meta: adminAssignmentMeta(assignment, records, now) };
  }), [assignments, v2, now]);
  const visible = useMemo(() => prepared.filter(({ assignment, meta }) => {
    const haystack = [assignment.service_type, assignment.clients?.organization_name, assignment.clients?.primary_contact_name, assignment.delivery_mode, assignment.city, assignment.state, assignment.lifecycle_status, meta.title].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(query.trim().toLowerCase()) && filterStage(meta, view);
  }).sort((a, b) => {
    if (view === "archive") return new Date(b.assignment.start_at) - new Date(a.assignment.start_at);
    const actionSort = a.meta.stage - b.meta.stage;
    return actionSort || new Date(a.assignment.start_at) - new Date(b.assignment.start_at);
  }), [prepared, query, view]);
  return <div className="space-y-6">
    <Hero title="Operations" actions={<div className="flex flex-wrap gap-3"><NewAssignmentControl clients={clients} actions={actions} /><ActionButton tone="soft" onClick={actions.openOpportunity}>Publish opportunity</ActionButton></div>} />
    <Card><div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between"><button className="desk-search" type="button" onClick={()=>setTable(!table)}>{table?"Show list":"Show table"}</button><div className="flex min-w-0 flex-col gap-2 lg:flex-row"><label className="flex min-h-11 min-w-0 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 lg:w-72"><Search size={16} className="shrink-0 text-[#dd7d00]" /><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search client or service" placeholder="Search client or service" className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" /></label><select className="min-h-11 rounded-xl border bg-transparent px-3 text-sm" aria-label="Filter by stage" value={view} onChange={e=>setView(e.target.value)}>{FILTERS.map(([value,label])=><option key={value} value={value}>{label} ({prepared.filter(row=>filterStage(row.meta,value)).length})</option>)}</select></div></div><div className="mt-5 space-y-3">{table ? <DataTable label="Service queue" owner={workspace.user?.id} rows={visible} rowKey={row=>row.assignment.id} onOpen={row=>actions.openAssignment(row.assignment)} columns={[
      {key:"service",label:"Service",required:true,pinned:"start",width:210,value:r=>r.assignment.service_type},
      {key:"client",label:"Client",width:210,value:r=>r.assignment.clients?.organization_name},
      {key:"date",label:"Starts",width:240,value:r=>Date.parse(r.assignment.start_at)||0,render:r=>formatDate(r.assignment.start_at)},
      {key:"mode",label:"Delivery",width:150,value:r=>r.assignment.delivery_mode},
      {key:"status",label:"Next action",width:200,value:r=>r.meta.title},
      {key:"team",label:"Team",width:115,value:r=>staffingCount(r.assignment)+"/"+requiredCount(r.assignment)},
      {key:"open",label:"Details",width:108,pinned:"end",required:true,render:r=><button type="button" className="mls-table-open" onClick={()=>actions.openAssignment(r.assignment)}>Open</button>}
    ]}/> : visible.map(({ assignment, records }) => <AdminOperationsCard key={assignment.id} assignment={assignment} records={records} onOpen={actions.openAssignment} />)}{!table && !visible.length && <EmptyState icon={Search} title="No Services Match" />}</div></Card>
  </div>;
}
