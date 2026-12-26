import test from "node:test";
import assert from "node:assert/strict";
import { mappedPrefill } from "../../api/_shared/ops-v2-security-prefill.js";
import { sendPortalMessageWithMentions } from "../../api/_shared/ops-v2-conversation-features.js";
import { applicationFields, profileAvailabilityBlocks, validateApplicationDetails } from "../../src/lib/interpreterNetworkOptions.js";

test("network tracker applications retain evaluator answers, links, work preferences and exact windows", () => {
  const answers = {
    "Full Name": "Test Interpreter", "Email Address": "test@example.invalid",
    "Interpreter Evaluator": "Yes", "Evaluator Experience": "Training samples",
    "Contracted Evaluation Services Interest": "Let's discuss",
    "Open To Independent Contractor": "Maybe; I would like more information",
    "Resume Link": "https://example.invalid/resume",
    "Certifications Link": "https://example.invalid/certs",
    "Work Sample Link": "https://example.invalid/sample",
    "Certification Agreement": "Yes", "Technical Readiness Confirmed": "Yes",
    "Professional Liability Insurance": "Planning to obtain",
    "Monday Availability": "Afternoon (1PM-5PM EST), Evening (6PM-9PM EST)"
  };
  const prefill = mappedPrefill(Object.keys(answers), Object.values(answers));
  for (const field of applicationFields) assert.ok(prefill[field], field);
  assert.equal(prefill.interpreter_evaluation_services_interest, "Let's discuss");
  assert.equal(prefill.technical_readiness_confirmed, "Yes");
  assert.equal(prefill.professional_liability_insurance, "Planning to obtain");
  assert.equal(prefill.availability_monday, "Afternoon (1PM-5PM), Evening (6PM-9PM)");
  assert.ok(profileAvailabilityBlocks.includes("Afternoon (1PM-5PM)"));
  assert.equal(prefill.availability_timezone, "America/New_York");
  assert.equal(validateApplicationDetails(prefill), "");
  assert.ok(validateApplicationDetails({ resume_link: "javascript:alert(1)" }));
});

function fakeDatabase({ authorized = true, notifyFails = false } = {}) {
  const inserted = [];
  const role = "admin";
  const records = {
    portal_conversations: { id: "thread", conversation_type: "direct" },
    portal_conversation_members: authorized ? [{ clerk_user_id: "me", role, display_name: "Test admin" }, { clerk_user_id: "other", role: "interpreter", display_name: "Test recipient" }] : [],
  };
  const db = { from(table) {
    let mode = "read", value;
    const chain = {
      select() { return chain; }, eq() { return chain; }, neq() { return chain; }, is() { return chain; }, order() { return chain; },
      insert(v) { mode = "insert"; value = v; return chain; },
      upsert(v) { mode = "upsert"; value = v; return chain; },
      update(v) { mode = "update"; value = v; return chain; },
      maybeSingle() { return Promise.resolve(result()); }, single() { return Promise.resolve(result()); },
      then(resolve, reject) { return Promise.resolve(result()).then(resolve, reject); }
    };
    function result() {
      if (table === "notifications" && notifyFails) return { error: new Error("Synthetic notification failure") };
      if (table === "portal_direct_messages" && mode === "insert") {
        const message = { ...value, id: "message-1", created_at: new Date().toISOString() };
        inserted.push(message);
        return { data: message, error: null };
      }
      return { data: mode === "read" ? records[table] || null : null, error: null };
    }
    return chain;
  } };
  return { db, inserted };
}

test("stored message succeeds even if notification delivery fails", async () => {
  const { db, inserted } = fakeDatabase({ notifyFails: true });
  const result = await sendPortalMessageWithMentions(db, { id: "me", isAdmin: true, firstName: "Test" }, { conversationId: "thread", message: "Sample text", idempotencyKey: "unique" });
  assert.equal(result.status, 201);
  assert.equal(result.payload.message.body, "Sample text");
  assert.equal(inserted.length, 1);
  assert.equal(result.payload.email.status, "skipped");
});

test("non-members cannot send messages", async () => {
  const { db, inserted } = fakeDatabase({ authorized: false });
  const result = await sendPortalMessageWithMentions(db, { id: "me", isAdmin: true }, { conversationId: "thread", message: "Sample text" });
  assert.equal(result.status, 403);
  assert.equal(inserted.length, 0);
});

test("application import denies client and arbitrary interpreter targets", async () => {
  const { interpreterNetworkPrefill } = await import("../../api/_shared/ops-v2-security-prefill.js");
  const noDataAccess = { from() { throw new Error("Unauthorized request must not look up data"); } };
  assert.equal((await interpreterNetworkPrefill(noDataAccess, { isAdmin: false, metadataRole: "client" })).status, 403);
  assert.equal((await interpreterNetworkPrefill(noDataAccess, { isAdmin: false, metadataRole: "interpreter" }, { interpreterId: "different-id" })).status, 403);
  assert.equal((await interpreterNetworkPrefill(noDataAccess, { isAdmin: true }, {})).status, 400);
});
