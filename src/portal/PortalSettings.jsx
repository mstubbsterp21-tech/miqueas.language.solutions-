import { useState } from "react";
import {
  Bell,
  Building2,
  FileSignature,
  Landmark,
  LayoutPanelTop,
  MapPinned,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import GmailIntegrationCard from "./GmailIntegrationCard";
import ProfileStudio from "./ProfileStudio";
import LayoutCustomizer from "./LayoutCustomizer";
import PushNotificationButton from "./PushNotificationButton";
import TimeZoneSelect from "./TimeZoneSelect";
import { Badge, Modal, Card, Hero, InstallAppButton, SectionHeader } from "./ui";
import { getPortalTimeZone } from "./timezones";

function SettingsButton({ children, onClick }) {
  return <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-[#721100] px-4 py-3 text-sm font-black text-white transition hover:-translate-y-0.5">{children}</button>;
}

function SettingsCard({ icon: Icon, title, children }) {
  return <Card><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#721100]/10 text-[#721100]"><Icon size={21} /></span><h2 className="mt-5 text-xl font-black text-slate-950">{title}</h2><div className="mt-4">{children}</div></Card>;
}

export default function PortalSettings({ role, layout, saveLayout, timeZone, onTimeZoneChange, savingTimeZone = false, v2, actions, workspace }) {
  const [customizing, setCustomizing] = useState(false);
  const [appearance,setAppearance] = useState(false);
  const profileType=role==="client"?"client":"interpreter";
  const profile=(role==="admin" ? v2?.personalInterpreter : null) || workspace?.[profileType]?.profile || {first_name:workspace?.user?.firstName,last_name:workspace?.user?.lastName,email:workspace?.user?.email};
  const customization=role==="admin"?v2?.personalProfileCustomization:v2?.profileCustomization;
  const integrations = new Map((v2?.integrations || []).map((item) => [item.integration_key, item]));
  const adminConnections = [
    ["found", Landmark, "Found Business Banking", "active"],
    ["boldsign", FileSignature, "BoldSign", "active"],
    ["google_drive", ShieldCheck, "Google Drive archive", integrations.get("google_drive")?.is_enabled ? "active" : "planned"],
  ];

  return <div className="space-y-6">
    <Hero title="Settings" />
    <div className="grid gap-5 xl:grid-cols-2">
      <SettingsCard icon={LayoutPanelTop} title="Workspace Layout">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-slate-600">Home sections, widgets, navigation, and card layout.</p>
          <SettingsButton onClick={() => setCustomizing(true)}>Edit layout</SettingsButton>
        </div>
      </SettingsCard>

      <SettingsCard icon={role === "client" ? Building2 : UserRound} title="Portal Appearance">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-slate-600">Colors, background, card style, profile photos and sections.</p>
          <SettingsButton onClick={() => setAppearance(true)}>Edit appearance</SettingsButton>
        </div>
      </SettingsCard>
      <SettingsCard icon={MapPinned} title="Time & Location">
        <label className="block text-sm font-black text-slate-700">
          Schedule time zone
          <TimeZoneSelect value={timeZone || getPortalTimeZone()} onChange={onTimeZoneChange} disabled={savingTimeZone} className="mt-2 w-full" />
        </label>
        <p className="mt-3 text-sm">Clock, weather and maps use your approximate IP location. Your schedule keeps the time zone you select here.</p>
      </SettingsCard>

      <SettingsCard icon={Bell} title="Notifications & App">
        <div className="space-y-3">
          <PushNotificationButton variant="light" />
          <InstallAppButton variant="light" />
        </div>
      </SettingsCard>


    </div>

    {role === "admin" && <>
      <SectionHeader title="Agency Connections" />
      <div className="grid gap-5 xl:grid-cols-2">
        <GmailIntegrationCard />
        {adminConnections.map(([key, Icon, name, status]) => <Card key={key}><div className="flex items-start justify-between gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#721100]/10 text-[#721100]"><Icon size={21} /></span><Badge value={status} /></div><h2 className="mt-5 text-xl font-black text-slate-950">{name}</h2></Card>)}
      </div>
    </>}

    <Card>
      <SectionHeader title="Privacy & Security" />
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {["Secure Clerk sign-in", "Role-based portal access", "Protected MLS records"].map((item) => <div key={item} className="rounded-2xl bg-emerald-50 p-4 text-sm font-black text-emerald-800">✓ {item}</div>)}
      </div>
    </Card>

    <Modal wide open={appearance} close={()=>setAppearance(false)} title="Portal Appearance">
      {appearance && <ProfileStudio profileType={profileType} profile={profile} customization={customization} actions={actions} ownerId={profile.id} settings onClose={()=>setAppearance(false)}/>}
    </Modal>
    <LayoutCustomizer open={customizing} close={() => setCustomizing(false)} role={role} layout={layout} save={saveLayout} />
  </div>;
}
