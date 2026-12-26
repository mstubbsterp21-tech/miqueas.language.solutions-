import { Navigate, useParams } from "react-router-dom";
import ClientServicePage from "../components/ClientServicePage";
import { settingStories } from "../content/serviceMarketing";
import { serviceFinderRequestPath } from "../lib/serviceFinder";
export default function SettingDetail() {
  const { settingId } = useParams();
  const story = Object.hasOwn(settingStories, settingId) ? settingStories[settingId] : null;
  if (!story) return <Navigate to="/services" replace />;
  const requestSetting = { medical: "Medical", business: "Business", community: "General / Community" }[settingId];
  return <ClientServicePage story={story} requestPath={serviceFinderRequestPath({ requestSetting })} />;
}
