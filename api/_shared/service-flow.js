import {
  authorizationIssue,
  acceptedTeam,
} from "../../src/portal/servicePolicy.js";
export const conflict = (error) => ({ status: 409, payload: { error } });
export async function service(db, id) {
  const { data, error } = await db
    .from("assignments")
    .select(
      "*,assignment_interpreters(id,interpreter_id,status,agreed_rate,role,contractor_payment_status)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}
export async function guardStaffing(db, id, rate) {
  const a = await service(db, id);
  const issue = authorizationIssue(a);
  if (issue) return conflict(issue);
  if (rate !== undefined && (!Number.isFinite(+rate) || +rate <= 0))
    return conflict("Enter a positive hourly rate.");
  if (acceptedTeam(a)) return conflict("The team is already confirmed.");
  if (Date.parse(a.end_at) <= Date.now())
    return conflict("This service has ended.");
  return null;
}
export async function guardStatus(db, id, status) {
  if (!["confirmed", "completed"].includes(status)) return null;
  const a = await service(db, id);
  if (a?.status === status) return null;
  const issue = authorizationIssue(a);
  if (issue) return conflict(issue);
  if (!acceptedTeam(a))
    return conflict(
      "Every required interpreter must accept a rate before confirmation.",
    );
  if (
    status === "completed" &&
    (a.status !== "confirmed" || !(Date.parse(a.end_at) <= Date.now()))
  )
    return conflict("Complete a confirmed service after its scheduled end.");
  return null;
}
export async function reconcileTeam(db, id) {
  const a = await service(db, id);
  if (
    authorizationIssue(a) ||
    [
      "time_submitted",
      "client_verified",
      "invoice_sent",
      "paid",
      "in_progress",
    ].includes(a.lifecycle_status)
  )
    return;
  const ready = acceptedTeam(a);
  const update = await db
    .from("assignments")
    .update({
      status: ready ? "confirmed" : "pending_confirmation",
      confirmed_at: ready ? a.confirmed_at || new Date().toISOString() : null,
      lifecycle_status: ready
        ? "confirmed"
        : a.assignment_interpreters.some((l) => l.status === "invited")
          ? "interpreter_invited"
          : "staffing",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("quote_status", "approved")
    .neq("status", "cancelled");
  if (update.error) throw update.error;
}
export async function approvedActuals(db, id, linkId) {
  const a = await service(db, id);
  if (
    !a ||
    !["confirmed", "completed"].includes(a.status) ||
    !(Date.parse(a.end_at) <= Date.now())
  )
    return false;
  const links = a.assignment_interpreters.filter(
    (l) =>
      ["accepted", "completed"].includes(l.status) &&
      (!linkId || l.id === linkId),
  );
  const { data, error } = await db
    .from("time_entries")
    .select("interpreter_id")
    .eq("assignment_id", id)
    .in("status", ["approved", "client_verified", "paid"]);
  if (error) throw error;
  return (
    links.length > 0 &&
    links.every((l) => data.some((t) => t.interpreter_id === l.interpreter_id))
  );
}
