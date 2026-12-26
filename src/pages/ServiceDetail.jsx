import { Link, useParams } from "react-router-dom";
import ClientServicePage from "../components/ClientServicePage";
import { serviceStories } from "../content/serviceMarketing";
import { serviceFinderRequestPath } from "../lib/serviceFinder";
export default function ServiceDetail() {
  const { serviceId } = useParams();
  const story = Object.hasOwn(serviceStories, serviceId) ? serviceStories[serviceId] : null;
  if (!story) return <div className="mx-auto max-w-6xl px-5 py-20"><h1 className="text-3xl font-bold">Service not found</h1><Link className="mls-premium-button mt-6" to="/services">Back to Services</Link></div>;
  return <ClientServicePage story={story} requestPath={serviceFinderRequestPath({ id: serviceId })} />;
}
