// Role gates complement ownership checks in individual operations.
const interpreterActions = new Set([
  "interpreterRespondOffer", "interpreterSubmitTime", "interpreterSubmitExpense", "interpreterSubmitInvoice",
  "interpreterSaveAvailability", "interpreterSaveWeeklyAvailability", "interpreterDeleteAvailability",
  "openContractorInvoice", "saveInterpreterProfileDetails", "interpreterNetworkPrefill",
]);
const clientActions = new Set(["clientRequestDraft","clientSetMeetingLink", "clientRespondQuote", "createRequestAssignment", "adminSyncAssignmentWorkspaceRecord"]);
const profileActions = new Set(["saveProfileCustomization", "createProfileMediaUploadUrl", "recordProfileMediaUpload", "removeProfileMedia"]);

export function portalRoleMismatch(user, action, body = {}) {
  if (user?.isAdmin) return false;
  const role = String(user?.metadataRole || "").trim().toLowerCase();
  // Legacy users without declared roles still face record ownership checks.
  if (!role) return false;
  if (interpreterActions.has(action)) return role !== "interpreter";
  if (clientActions.has(action)) return role !== "client";
  if (profileActions.has(action)) return role !== body?.profileType;
  return false;
}

export function validPortalTimeRange(start, end) {
  if (typeof start !== "string" || typeof end !== "string" || !start.trim() || !end.trim()) return false;
  const startMs = Date.parse(start);
  const endMs = Date.parse(end);
  return Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs;
}

export function validPortalBillableHours(start, end, breakMinutes = 0) {
  if (!validPortalTimeRange(start, end)) return 0;
  const minutes = Number(breakMinutes ?? 0);
  const totalMinutes = (Date.parse(end) - Date.parse(start)) / 60_000;
  if (!Number.isFinite(minutes) || minutes < 0 || minutes >= totalMinutes) return 0;
  return Math.round(((totalMinutes - minutes) / 60) * 100) / 100;
}

export function canRespondToPortalQuote(quote, now = Date.now()) {
  if (quote?.status !== "sent") return false;
  if (!quote.expires_at) return true;
  const expiration = Date.parse(quote.expires_at);
  return Number.isFinite(expiration) && expiration > now;
}
