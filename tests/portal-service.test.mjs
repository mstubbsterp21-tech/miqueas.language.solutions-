import test from "node:test";
import assert from "node:assert/strict";
import {
  quoteDefaults,
  calculateAssignmentQuote as calc,
} from "../src/content/assignmentQuote.js";
import { estimateInterpreting } from "../src/content/clientRateGuide.js";
import {
  authorizationIssue,
  acceptedTeam,
  participantSummary,
  canLogTime,
  paymentPending,
} from "../src/portal/servicePolicy.js";
import {
  guardStaffing,
  guardStatus,
  reconcileTeam,
  approvedActuals,
} from "../api/_shared/service-flow.js";
import { portalRoleMismatch } from "../api/_shared/portal-workflow-policy.js";
const a = {
  id: "a",
  specialty: "Business",
  service_type: "Video Remote Interpreting",
  delivery_mode: "VRI",
  start_at: "2027-01-05T15:00Z",
  end_at: "2027-01-05T16:00Z",
  created_at: "2027-01-02T12:55Z",
  timezone: "America/New_York",
  status: "pending_confirmation",
};
const q = quoteDefaults(a);
test("January 5 remote business audit case", () => {
  assert.equal(q.rate, 100);
  assert.equal(calc(q).total, 200);
  assert.equal(calc({ ...q, remoteOneHour: true }).total, 100);
  assert.equal(calc({ ...q, rate: 75 }), null);
  assert.equal(
    calc({ ...q, modality: "inPerson", rate: 115, remoteOneHour: true }).total,
    230,
  );
  assert.equal(calc({ ...q, rate: 0 }), null);
});
for (const [specialty, remote, onsite] of [
  ["General / Community", 65, 75],
  ["Edu. K-12", 65, 75],
  ["Edu. Post Secondary", 90, 100],
  ["Business", 100, 115],
  ["Medical", 105, 120],
  ["Mental Health", 115, 130],
  ["Platform / Conference", 120, 140],
  ["Legal", 130, 150],
]) {
  test(
    specialty +
      " matches both modalities and all public surcharge combinations",
    () => {
      for (const delivery_mode of ["VRI", "On-site"]) {
        const d = quoteDefaults({ ...a, specialty, delivery_mode });
        assert.equal(d.rate, delivery_mode === "VRI" ? remote : onsite);
        for (const timeId of [
          "standard",
          "early",
          "evening",
          "weekend",
          "holiday",
        ])
          for (const rushId of ["standard", "24-48", "4-24", "under4"]) {
            const input = {
              ...d,
              timeId,
              rushId,
              duration: 3.5,
              interpreters: 2,
            };
            assert.equal(
              calc(input).total,
              estimateInterpreting(input).lower.total,
            );
          }
      }
    },
  );
}
test("notice cutoffs and emergency fees", () => {
  for (const [hours, rushId] of [
    [49, "standard"],
    [48, "24-48"],
    [24, "24-48"],
    [23, "4-24"],
    [4, "4-24"],
    [3.99, "under4"],
  ])
    assert.equal(
      quoteDefaults({
        ...a,
        created_at: new Date(
          Date.parse(a.start_at) - hours * 3600000,
        ).toISOString(),
      }).rushId,
      rushId,
    );
  assert.equal(
    calc({
      ...q,
      timeId: "holiday",
      rushId: "under4",
      emergency: 100,
      travel: 15,
      prep: 10,
      interpreters: 2,
    }).total,
    1025,
  );
  assert.equal(calc({ ...q, rushId: "under4", emergency: 110 }), null);
  assert.equal(calc(quoteDefaults({ ...a, cdi_requested: true })), null);
});
test("roles, participants and payments", () => {
  assert.equal(
    portalRoleMismatch({ metadataRole: "interpreter" }, "clientSetMeetingLink"),
    true,
  );
  assert.equal(
    portalRoleMismatch({ metadataRole: "client" }, "interpreterRespondOffer"),
    true,
  );
  assert.equal(
    participantSummary({ request_form_data: { participantCount: 3 } }),
    "3 total · breakdown unknown",
  );
  assert.equal(
    paymentPending({ contractor_payment_status: "not_ready" }),
    false,
  );
  assert.equal(
    paymentPending({ contractor_payment_status: "scheduled" }),
    true,
  );
});
test("enforce agreement, rate, complete acceptance, actual end and approved time", async () => {
  const row = {
    ...a,
    end_at: new Date(Date.now() + 86400000).toISOString(),
    assignment_interpreters: [],
  };
  const times = [];
  const db = {
    from: (table) => ({
      eq() {
        return this;
      },
      neq() {
        return this;
      },
      select() {
        return this;
      },
      in() {
        return { data: times };
      },
      maybeSingle: () => ({ data: row }),
      update(v) {
        assert.equal(table, "assignments");
        Object.assign(row, v);
        return this;
      },
    }),
  };
  assert.ok(await guardStaffing(db, "a", 65));
  row.quote_status = "approved";
  assert.ok(authorizationIssue(row));
  row.agreement_status = "signed";
  row.deposit_required = true;
  assert.ok(authorizationIssue(row));
  row.deposit_status = "paid";
  assert.ok(await guardStaffing(db, "a", 0));
  assert.equal(await guardStaffing(db, "a", 65), null);
  const one = {
    id: "1",
    interpreter_id: "i",
    status: "invited",
    agreed_rate: 65,
  };
  row.assignment_interpreters = [one];
  await reconcileTeam(db, "a");
  assert.equal(row.lifecycle_status, "interpreter_invited");
  assert.ok(await guardStatus(db, "a", "confirmed"));
  one.status = "accepted";
  assert.ok(!acceptedTeam({ ...row, team_requested: true }));
  await reconcileTeam(db, "a");
  assert.equal(row.status, "confirmed");
  assert.equal(canLogTime(row, one), false);
  assert.ok(await guardStatus(db, "a", "completed"));
  row.end_at = new Date(Date.now() - 60000).toISOString();
  assert.ok(canLogTime(row, one));
  assert.equal(await approvedActuals(db, "a"), false);
  times.push({ interpreter_id: "i" });
  assert.ok(await approvedActuals(db, "a"));
  one.status = "declined";
  assert.equal(canLogTime(row, one), false);
});
test("Itemized quote keeps interpreter hours, hourly rate and fee categories", () => {
  const price = calc({
    ...q,
    interpreters: 2,
    timeId: "evening",
    rushId: "24-48",
    travel: 30,
    prep: 60,
  });
  assert.equal(price.total, 630);
  assert.deepEqual(
    price.items.map((i) => i.itemType),
    ["service", "differential", "rush", "travel", "preparation"],
  );
  assert.equal(price.items[0].quantity, 4);
  assert.equal(price.items[0].unitRate, 100);
  assert.equal(price.items[2].amount, 100);
});
test("Local day and time, ranged pricing and manual services", () => {
  assert.equal(
    quoteDefaults({ ...a, start_at: "2027-01-04T02:00Z" }).timeId,
    "weekend",
  );
  assert.equal(
    quoteDefaults({ ...a, start_at: "2027-01-05T12:59Z" }).timeId,
    "early",
  );
  assert.equal(
    quoteDefaults({ ...a, start_at: "2027-01-05T13:00Z" }).timeId,
    "standard",
  );
  assert.equal(
    quoteDefaults({ ...a, start_at: "2027-01-05T23:01Z" }).timeId,
    "evening",
  );
  const community = quoteDefaults({ ...a, specialty: "General / Community" });
  assert.equal(calc({ ...community, rate: 90 }).total, 180);
  assert.equal(calc({ ...community, rate: 64 }), null);
  assert.equal(calc(quoteDefaults({ ...a, specialty: "Cruise" })), null);
  assert.equal(
    calc(
      quoteDefaults({ ...a, specialty: "Legal", description: "Court hearing" }),
    ),
    null,
  );
});
