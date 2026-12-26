import { Navigate, useParams } from "react-router-dom";
import ClientServicePage from "../components/ClientServicePage";
import { locationStories, nationwideStory } from "../content/serviceMarketing";
import { serviceFinderRequestPath } from "../lib/serviceFinder";
export function NationwideVri() {
  return <ClientServicePage story={nationwideStory} requestPath={serviceFinderRequestPath({ id: "video-remote-interpreting" })} />;
}
export default function LocationService() {
  const { locationId } = useParams();
  const story = Object.hasOwn(locationStories, locationId) ? locationStories[locationId] : null;
  if (!story) return <Navigate to="/services" replace />;
  return <ClientServicePage story={story} requestPath="/contact#request-form" />;
}
