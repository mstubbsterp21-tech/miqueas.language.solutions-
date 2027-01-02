import {adminRecordDeposit,adminCloseService,interpreterRespondOffer,clientRequestDraft,clientSetMeetingLink} from "./_shared/service-actions.js";
import { portalRoleMismatch } from "./_shared/portal-workflow-policy.js";
import { database, readBody, send, signedInUser } from "./_shared/ops-v2-core.js";
import submitMenteeInterest from "./_shared/mentee-interest.js";
import { loadOperationsV2 } from "./_shared/ops-v2-load.js";
import { adminCreateQuote, adminSendQuote, clientRespondQuote } from "./_shared/ops-v2-quotes.js";
import { adminLinkFoundInvoice } from "./_shared/ops-v2-found-invoices.js";
import { adminLinkFoundContractorPayment } from "./_shared/ops-v2-found-contractors.js";
import { interpreterSubmitInvoice, adminReviewContractorInvoice, openContractorInvoice } from "./_shared/ops-v2-contractor-invoices.js";
import { interpreterSubmitTime, adminReviewTime } from "./_shared/ops-v2-time.js";
import { interpreterSubmitExpense, adminReviewExpense } from "./_shared/ops-v2-expenses.js";
import { interpreterSaveAvailability, interpreterSaveWeeklyAvailability, interpreterDeleteAvailability } from "./_shared/ops-v2-availability.js";
import { adminSaveCredential, adminUpdateOnboarding } from "./_shared/ops-v2-compliance.js";
import { adminLinkBoldSignAgreement } from "./_shared/ops-v2-boldsign.js";
import { adminUpdateFullAssignment, adminSyncAssignmentWorkspaceRecord, adminDeleteAssignment } from "./_shared/ops-v2-assignments.js";
import { adminAssignInterpreterWithNotifications, adminRemoveInterpreterWithNotifications } from "./_shared/ops-v2-assignment-team.js";
import { saveInterpreterProfileDetails, adminUpdateInterpreterProfileDetails } from "./_shared/ops-v2-interpreter-profile.js";
import { adminUpdateInterpreterRates } from "./_shared/ops-v2-rates.js";
import { createRequestAssignment } from "./_shared/ops-v2-request-form.js";
import { portalDeviceStatus, beginPortalDeviceVerification, verifyPortalDevice, interpreterNetworkPrefill } from "./_shared/ops-v2-security-prefill.js";
import { savePortalLayoutV2 } from "./_shared/ops-v2-layout.js";
import {
  createCommunicationConversation,
  createCommunicationUploadUrl,
  publishPortalAnnouncement,
  markPortalAnnouncementRead,
  markPortalConversationRead,
  openCommunicationAttachment,
  deletePortalAnnouncement,
} from "./_shared/ops-v2-communications.js";
import {
  loadCommunicationsWithMentions,
  renamePortalConversation,
  sendPortalMessageWithMentions,
  clearPortalConversation,
  restoreClearedPortalConversation,
  deletePortalConversation,
  restoreDeletedPortalConversation,
  deletePortalDirectMessage,
  restorePortalDirectMessage,
} from "./_shared/ops-v2-conversation-features.js";
import {
  saveProfileCustomization,
  createProfileMediaUploadUrl,
  recordProfileMediaUpload,
  removeProfileMedia,
} from "./_shared/ops-v2-profiles.js";

const deviceAccessActions = new Set([
  "deviceStatus",
  "beginDeviceVerification",
  "verifyDevice",
]);

async function createAuthorizedCommunicationUpload(db, user, payload) {
  if (payload?.context === "announcement" && !user.isAdmin) {
    return { status: 403, payload: { error: "Admin access is required to upload announcement attachments." } };
  }
  return createCommunicationUploadUrl(db, user, payload);
}

const actions = {
  adminRecordDeposit,adminCloseService,
  interpreterRespondOffer, clientRequestDraft, clientSetMeetingLink,
  adminCreateQuote,
  adminSendQuote,
  clientRespondQuote,
  adminLinkFoundInvoice,
  adminLinkFoundContractorPayment,
  interpreterSubmitInvoice,
  adminReviewContractorInvoice,
  openContractorInvoice,
  interpreterSubmitTime,
  adminReviewTime,
  interpreterSubmitExpense,
  adminReviewExpense,
  interpreterSaveAvailability,
  interpreterSaveWeeklyAvailability,
  interpreterDeleteAvailability,
  adminSaveCredential,
  adminUpdateOnboarding,
  adminLinkBoldSignAgreement,
  adminUpdateFullAssignment,
  adminSyncAssignmentWorkspaceRecord,
  adminDeleteAssignment,
  adminAssignInterpreter: adminAssignInterpreterWithNotifications,
  adminRemoveInterpreter: adminRemoveInterpreterWithNotifications,
  saveInterpreterProfileDetails,
  adminUpdateInterpreterProfileDetails,
  adminUpdateInterpreterRates,
  createRequestAssignment,
  interpreterNetworkPrefill,
  savePortalLayoutV2,
  createConversation: createCommunicationConversation,
  renameConversation: renamePortalConversation,
  createCommunicationUploadUrl: createAuthorizedCommunicationUpload,
  createUploadUrl: createAuthorizedCommunicationUpload,
  sendDirectMessage: sendPortalMessageWithMentions,
  clearConversation: clearPortalConversation,
  restoreClearedConversation: restoreClearedPortalConversation,
  deleteConversation: deletePortalConversation,
  restoreDeletedConversation: restoreDeletedPortalConversation,
  deleteDirectMessage: deletePortalDirectMessage,
  restoreDirectMessage: restorePortalDirectMessage,
  publishAnnouncement: publishPortalAnnouncement,
  markAnnouncementRead: markPortalAnnouncementRead,
  markConversationRead: markPortalConversationRead,
  openCommunicationAttachment,
  openAttachment: openCommunicationAttachment,
  deleteAnnouncement: deletePortalAnnouncement,
  saveProfileCustomization,
  createProfileMediaUploadUrl,
  recordProfileMediaUpload,
  removeProfileMedia,
};

export default async function handler(req, res) {
  try {
    const action = String(req.query?.action || "loadOperationsV2");
    // Public application route. Validate and persist within its own handler.
    if (action === "submitMenteeInterest") return submitMenteeInterest(req, res);
    const deviceAccessAction = deviceAccessActions.has(action);
    const user = await signedInUser(req, {
      allowUntrustedDevice: deviceAccessAction,
      allowInactiveInterpreter: deviceAccessAction,
    });
    if (!user) return send(res, 401, { error: "Sign in or device verification is required." });

    const readActions = new Set(["deviceStatus", "loadOperationsV2", "loadCommunications"]);
    const knownAction = readActions.has(action) || deviceAccessActions.has(action) || Object.hasOwn(actions, action);
    if (!knownAction) return send(res, 404, { error: "Unknown operations v2 action." });
    const expectedMethod = readActions.has(action) ? "GET" : "POST";
    if (req.method !== expectedMethod) {
      res.setHeader("Allow", expectedMethod);
      return send(res, 405, { error: `Use ${expectedMethod} for this portal action.` });
    }

    const db = database();
    if (action === "deviceStatus") {
      const result = await portalDeviceStatus(db, user, req);
      return send(res, result.status, result.payload);
    }
    if (action === "beginDeviceVerification") {
      const result = await beginPortalDeviceVerification(db, user, req, res, readBody(req));
      return send(res, result.status, result.payload);
    }
    if (action === "verifyDevice") {
      const result = await verifyPortalDevice(db, user, req, res, readBody(req));
      return send(res, result.status, result.payload);
    }
    if (action === "loadOperationsV2") return send(res, 200, await loadOperationsV2(db, user));
    if (action === "loadCommunications") return send(res, 200, await loadCommunicationsWithMentions(db, user));
    const fn = actions[action];
    if (typeof fn !== "function") return send(res, 404, { error: "Unknown operations v2 action." });
    const payload = readBody(req);
    if (portalRoleMismatch(user, action, payload)) return send(res, 403, { error: "This action is not available for your portal account type." });
    const result = await fn(db, user, payload);
    return send(res, result.status, result.payload);
  } catch (error) {
    console.error("MLS operations v2 API error", error);
    return send(res, 500, { error: "MLS operations are temporarily unavailable. Please try again or contact support." });
  }
}
