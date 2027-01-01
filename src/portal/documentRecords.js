export function isSubmittedDocument(doc) {
  return Boolean(doc && ["uploaded","approved"].includes(doc.status));
}

function recordTimestamp(record) {
  const value = record?.updated_at || record?.uploaded_at || record?.created_at || "";
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function newestRecordsByDocumentType(records = [], { excludeStatuses = [] } = {}) {
  const excluded = new Set(excludeStatuses.map((value) => String(value || "").toLowerCase()));
  const seen = new Set();

  return [...records]
    .filter(Boolean)
    .sort((left, right) => recordTimestamp(right) - recordTimestamp(left))
    .filter((record) => {
      const type = String(record.document_type || "").trim();
      const status = String(record.status || "").trim().toLowerCase();
      if (!type || excluded.has(status) || seen.has(type)) return false;
      seen.add(type);
      return true;
    });
}

function normalizeWorkspaceView(view) {
  if (!view) return view;
  return {
    ...view,
    documents: newestRecordsByDocumentType(view.documents || []),
    documentRequests: newestRecordsByDocumentType(view.documentRequests || [], {
      excludeStatuses: ["cancelled"],
    }),
  };
}

export function normalizeWorkspaceDocumentRecords(workspace) {
  if (!workspace) return workspace;
  return {
    ...workspace,
    admin: workspace.admin && {
      ...workspace.admin,
      interpreters: (workspace.admin.interpreters || []).filter(row=>row.roster_status!=="removed").map(row=>({
        ...row, interpreter_documents: newestRecordsByDocumentType(row.interpreter_documents || [])
      })),
      clients: (workspace.admin.clients || []).map(row=>({...row,client_documents:newestRecordsByDocumentType(row.client_documents || [])})),
    },
    client: normalizeWorkspaceView(workspace.client),
    interpreter: normalizeWorkspaceView(workspace.interpreter),
  };
}

export const INTERPRETER_REQUIRED_DOCUMENTS = [
  ["resume", "Résumé"],
  ["w9", "W-9"],
  ["credential_proof", "Credentials"],
  ["liability_insurance", "Liability insurance"],
  ["ic_agreement", "IC Agreement"],
];

// Roster decisions stay manual. Only derive the paperwork label from uploads.
export function rosterLabel(profile, documents = profile?.interpreter_documents) {
  const status = profile?.roster_status || "pending_profile";
  if (!["pending_documentation", "pending_documents"].includes(status) || !Array.isArray(documents)) return status;
  const latest = newestRecordsByDocumentType(documents);
  const required = INTERPRETER_REQUIRED_DOCUMENTS.map(([type]) => latest.find(doc => doc.document_type === type));
  if (required.every(isSubmittedDocument)) {
    return required.every(doc => doc.status === "approved") ? "documents_approved" : "documents_received";
  }
  return required.some(doc => doc?.status === "rejected") ? "replacement_needed" : "pending_documents";
}
