import PortalEntryFrame from "../components/PortalEntryFrame";
import { useEffect, useMemo, useRef } from "react";
import { useSession } from "@clerk/clerk-react";
import { AlertCircle, RefreshCw } from "lucide-react";
import PortalSetupNotice from "../components/PortalSetupNotice";
import { isSupabaseConfigured } from "../lib/env";
import AppShell from "../portal/shell";
import BidModal from "../portal/BidModal";
import CommunicationsCenter from "../portal/CommunicationsCenter";
import FirstLoginSetupWizard, { needsFirstLoginSetup } from "../portal/ClerkFirstLoginSetupWizard";
import { normalizeWorkspaceDocumentRecords } from "../portal/documentRecords";
import IOSNotificationCenter from "../portal/IOSNotificationCenter";
import PortalHomeSnapshot from "../portal/PortalHomeSnapshot";
import PortalFeedback from "../portal/PortalFeedback";
import PortalRealtimeBridge from "../portal/PortalRealtimeBridge";
import PortalRoleSelection from "../portal/PortalRoleSelection";
import ProfileMessageShortcut from "../portal/ProfileMessageShortcut";
import ProfileModals from "../portal/ProfileModals";
import ProfileStudio from "../portal/ProfileStudio";
import PortalSettings from "../portal/PortalSettings";
import WorkflowModals from "../portal/WorkflowModals";
import useMLSController from "../portal/useMLSController";
import useOperationsV2 from "../portal/useOperationsV2";
import usePortalRoleSelection from "../portal/usePortalRoleSelection";
import { EmptyState, Toast } from "../portal/ui";
import { ClientWorkspace, InterpreterWorkspace } from "../portal/views";
import AdminV2Workspace from "../portal/v2/admin";
import ClientV2Workspace from "../portal/v2/client";
import InterpreterV2Workspace from "../portal/v2/interpreter";
import { navBadgesFor, notificationSection } from "../portal/notificationRouting";
import { portalDisplayName } from "../portal/portalIdentity";

const allowedSections = {
  admin: new Set(["home", "assignments", "communications", "people", "finance", "compliance", "reports", "feedback", "profile", "settings", "notifications"]),
  client: new Set(["home", "requests", "assignments", "communications", "billing", "documents", "feedback", "profile", "settings", "notifications"]),
  interpreter: new Set(["home", "work", "payments", "communications", "schedule", "documents", "feedback", "profile", "settings", "notifications"]),
};

const legacySectionMap = {
  admin: { overview: "home", schedule: "assignments", clients: "people", interpreters: "people", documents: "compliance", bids: "assignments", messages: "communications" },
  client: { overview: "home", request: "requests", schedule: "assignments", messages: "communications" },
  interpreter: { overview: "home", opportunities: "work", messages: "communications" },
};

function normalizeSection(role, section) {
  const mapped = legacySectionMap[role]?.[section] || section;
  return allowedSections[role]?.has(mapped) ? mapped : "home";
}

function PortalLoading({ title = "Preparing your secure workspace" }) {
  return <PortalEntryFrame label={title} />;
}

export default function MLSWebAppHub() {
  const { session } = useSession();
  const controller = useMLSController();
  const v2 = useOperationsV2({ initialData: controller.operationsV2, deferInitialLoad: true, refreshWorkspace: controller.load });
  const {
    isLoaded, workspace: rawWorkspace, operations, app, role, section, setSection,
    loading, refreshing, saving, savingTimeZone, busyDoc, message, error, setMessage, setError,
    load, actions, setModal,
  } = controller;
  const workspace = useMemo(() => normalizeWorkspaceDocumentRecords(rawWorkspace), [rawWorkspace]);
  const roleSelection = usePortalRoleSelection({ enabled: Boolean(isLoaded && session) });
  const activeSection = normalizeSection(role, section);
  const markingRead = useRef(new Set());

  const unreadNotifications = useMemo(
    () => (app?.notifications || []).filter((item) => !item.is_read),
    [app?.notifications],
  );
  const navBadges = useMemo(() => navBadgesFor(role, app?.notifications || []), [app?.notifications, role]);

  useEffect(() => {
    if (!session || !app) return;
    const candidates = ["home", "communications"].includes(activeSection)
      ? []
      : unreadNotifications.filter((item) => notificationSection(role, item) === activeSection);
    const ids = candidates.map((item) => item.id).filter((id) => id && !markingRead.current.has(id));
    if (!ids.length) return;
    ids.forEach((id) => markingRead.current.add(id));

    let cancelled = false;
    (async () => {
      try {
        const bearer = await session.getToken();
        const response = await fetch("/api/portal-app?action=markNotificationRead", {
          method: "POST",
          headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
          body: JSON.stringify({ notificationIds: ids }),
        });
        if (!response.ok) throw new Error(`Notification update failed (${response.status}).`);
        if (!cancelled) await load(true);
      } catch (readError) {
        console.warn("MLS notification acknowledgement failed", readError);
      } finally {
        ids.forEach((id) => markingRead.current.delete(id));
      }
    })();

    return () => { cancelled = true; };
  }, [activeSection, app, load, role, session, unreadNotifications]);

  if (!isSupabaseConfigured) return <PortalSetupNotice />;
  if (!isLoaded || (loading && !workspace)) return <PortalLoading />;
  if (!workspace || !app) return <div className="flex min-h-[100dvh] items-center justify-center bg-[#f7f3ef] p-5"><div className="w-full max-w-xl"><EmptyState icon={AlertCircle} title="Workspace unavailable" text={error || "MLS could not load your workspace."} action={<button type="button" onClick={() => load()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-3 text-sm font-black text-white"><RefreshCw size={17} />Try again</button>} /></div></div>;
  if (!workspace.user?.isAdmin && roleSelection.loading) return <PortalLoading title="Checking your account type" text="Preparing the correct MLS profile setup." />;
  if (!workspace.user?.isAdmin && roleSelection.error && !roleSelection.selectionRequired) return <div className="flex min-h-[100dvh] items-center justify-center bg-[#f7f3ef] p-5"><div className="w-full max-w-xl"><EmptyState icon={AlertCircle} title="Account check unavailable" text={roleSelection.error} action={<button type="button" onClick={roleSelection.load} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-3 text-sm font-black text-white"><RefreshCw size={17} />Try again</button>} /></div></div>;
  if (!workspace.user?.isAdmin && roleSelection.selectionRequired) return <PortalRoleSelection user={workspace.user} saving={roleSelection.saving} error={roleSelection.error} onSelect={async (selectedRole) => { await roleSelection.selectRole(selectedRole); setModal(""); await load(true); }} />;
  if (needsFirstLoginSetup(role, workspace)) {
    const profile = role === "client" ? workspace.client?.profile : workspace.interpreter?.profile;
    return <FirstLoginSetupWizard role={role} profile={profile} user={workspace.user} onComplete={async () => { setModal(""); await load(true); }} />;
  }

  const refreshAll = () => load(true);
  const combinedActions = { ...actions, ...v2.actions, refreshPortal: refreshAll,
    async createAssignment(payload) {
      const result = await v2.actions.createAssignment(payload);
      if (role === "admin" && result?.assignment?.id) actions.openAssignment(result.assignment);
      return result;
    },
  };
  const personalization = role === "admin" ? v2.data?.personalProfileCustomization : v2.data?.profileCustomization;
  const signedInName = portalDisplayName({ role, workspace, personalization });


  return <>
    <PortalRealtimeBridge topic={v2.data?.realtimeTopic} refresh={refreshAll} />
    <AppShell searchData={{workspace,app,actions:combinedActions}} role={role} section={activeSection} setSection={setSection} user={workspace.user} personalization={personalization} accountName={signedInName} layout={app.layout} unread={app.unreadCount || 0} navBadges={navBadges} refreshing={refreshing || v2.loading} refresh={refreshAll} timeZone={workspace.preferences?.timeZone} onTimeZoneChange={actions.saveTimeZone} savingTimeZone={savingTimeZone} overlays={<><ProfileModals controller={{ ...controller, workspace }} v2={v2.data} profileActions={combinedActions} /><WorkflowModals controller={controller} actions={combinedActions} /><BidModal controller={controller} /></>}>
      {message && <Toast message={message} dismiss={() => setMessage("")} />}
      {error && <Toast message={error} type="error" dismiss={() => setError("")} />}
      {v2.message && <Toast message={v2.message} dismiss={() => v2.setMessage("")} />}
      {v2.error && <Toast message={v2.error} type="error" dismiss={() => v2.setError("")} />}

      {activeSection === "home" && <PortalHomeSnapshot role={role} workspace={workspace} operations={operations} app={app} v2={v2.data} actions={combinedActions} layout={app.layout} identityName={signedInName || personalization?.display_name} />}
      {activeSection === "feedback" && <PortalFeedback onMessage={() => setSection("communications")} role={role} saving={saving} submit={actions.submitPortalFeedback} />}
      {activeSection === "settings" && <PortalSettings actions={combinedActions} workspace={workspace} role={role} layout={app.layout} saveLayout={actions.savePortalLayout} timeZone={workspace.preferences?.timeZone} onTimeZoneChange={actions.saveTimeZone} savingTimeZone={savingTimeZone} v2={v2.data} onNavigate={setSection} />}

      {role === "admin" && !["home", "feedback", "settings", "notifications"].includes(activeSection) && <AdminV2Workspace section={activeSection} workspace={workspace} operations={operations} app={app} v2={v2.data} loading={v2.loading} saving={v2.saving} actions={combinedActions} />}
      {activeSection === "notifications" && <IOSNotificationCenter app={app} actions={{ ...combinedActions, openNotification: (notification) => {
        if (!notification.is_read) void actions.markNotificationRead(notification.id);
        setSection(notificationSection(role, notification));
      } }} />}

      {role === "client" && ["requests", "assignments", "communications", "billing"].includes(activeSection) && <ClientV2Workspace section={activeSection} workspace={workspace} operations={operations} app={app} v2={v2.data} loading={v2.loading} saving={v2.saving} actions={combinedActions} />}
      {role === "client" && activeSection === "profile" && <div className="space-y-6"><ProfileStudio messageAction={<ProfileMessageShortcut profileType="client" profile={workspace.client?.profile || {}} selfService onNavigate={setSection} />} profileType="client" profile={workspace.client?.profile || {}} customization={v2.data?.profileCustomization} actions={combinedActions} ownerId={workspace.client?.profile?.id} /></div>}
      {role === "client" && activeSection === "documents" && <ClientWorkspace section={activeSection} workspace={workspace} operations={operations} app={app} actions={combinedActions} busyDoc={busyDoc} />}

      {role === "interpreter" && ["work", "payments", "schedule"].includes(activeSection) && <InterpreterV2Workspace section={activeSection} workspace={workspace} operations={operations} app={app} v2={v2.data} loading={v2.loading} saving={v2.saving} actions={combinedActions} />}
      {role === "interpreter" && activeSection === "communications" && <CommunicationsCenter assignments={app?.assignments} openAssignment={combinedActions.openAssignment} workspace={workspace} onRefresh={refreshAll} />}
      {role === "interpreter" && activeSection === "profile" && <div className="space-y-6"><ProfileStudio messageAction={<ProfileMessageShortcut profileType="interpreter" profile={workspace.interpreter?.profile || {}} selfService onNavigate={setSection} />} documents={workspace.interpreter?.documents || []} profileType="interpreter" profile={workspace.interpreter?.profile || {}} customization={v2.data?.profileCustomization} actions={combinedActions} ownerId={workspace.interpreter?.profile?.id} /></div>}
      {role === "interpreter" && activeSection === "documents" && <InterpreterWorkspace section={activeSection} workspace={workspace} operations={operations} app={app} actions={combinedActions} busyDoc={busyDoc} />}
    </AppShell>

  </>;
}
