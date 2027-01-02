export function participantSummary(a) {
  const total = a.request_form_data?.participantCount;
  if (a.deaf_participants == null && a.hearing_participants == null)
    return total ? total + " total · breakdown unknown" : "Count not provided";
  return (
    (a.deaf_participants ?? "Unknown") +
    " Deaf · " +
    (a.hearing_participants ?? "unknown") +
    " hearing"
  );
}
export function authorizationIssue(a) {
  if (
    !a ||
    ["cancelled", "completed"].includes(a.status) ||
    ["cancelled", "closed"].includes(a.lifecycle_status)
  )
    return "This service is no longer open.";
  if (a.quote_status !== "approved") return "Client quote approval required.";
  if (!["signed", "completed"].includes(a.agreement_status))
    return "Signed agreement required.";
  if (a.deposit_required && !["paid", "waived"].includes(a.deposit_status))
    return "Resolve the deposit first.";
  return "";
}
export function acceptedTeam(a, links = a.assignment_interpreters || []) {
  const accepted = links.filter(
    (l) =>
      ["accepted", "completed"].includes(l.status) && Number(l.agreed_rate) > 0,
  );
  return (
    accepted.length >=
      Math.max(
        Number(a.required_interpreter_count) || 1,
        a.team_requested ? 2 : 1,
      ) &&
    accepted.filter((l) => l.role === "cdi").length >=
      Math.max(Number(a.required_cdi_count) || 0, a.cdi_requested ? 1 : 0)
  );
}
export function canLogTime(a, link, now = Date.now()) {
  return (
    ["confirmed", "completed"].includes(a?.status) &&
    !["cancelled", "closed"].includes(a.lifecycle_status) &&
    Date.parse(a.end_at) <= now &&
    ["accepted", "completed"].includes(link?.status) &&
    +link.agreed_rate > 0
  );
}
export function paymentPending(item) {
  return ["ready", "scheduled", "processing"].includes(
    item.contractor_payment_status,
  );
}
