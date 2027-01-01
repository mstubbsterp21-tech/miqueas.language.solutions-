import test from "node:test";
import assert from "node:assert/strict";
import { rosterLabel, INTERPRETER_REQUIRED_DOCUMENTS } from "../src/portal/documentRecords.js";
const docs = INTERPRETER_REQUIRED_DOCUMENTS.map(([document_type]) => ({document_type, status:"uploaded", uploaded_at:"2026-01-01"}));
const profile = {roster_status:"pending_documentation", w9_status:"missing", insurance_status:"missing", interpreter_documents:docs};
test("receipt and approval remain separate from screening and roster", () => {
  assert.equal(rosterLabel(profile), "documents_received");
  assert.equal(rosterLabel(profile, docs.slice(1)), "pending_documents");
  assert.equal(rosterLabel(profile, docs.map(d=>({...d,status:"approved"}))), "documents_approved");
  assert.equal(rosterLabel({...profile, roster_status:"inactive"}), "inactive");
  assert.equal(rosterLabel(profile,[...docs,{...docs[0],status:"rejected",uploaded_at:"2026-02-01"}]), "replacement_needed");
});
