import { preloadable } from "./lib/preloadRoute";

export const Home = preloadable(() => import("./pages/Home"));
export const Services = preloadable(() => import("./pages/Services"));
export const ServiceDetail = preloadable(() => import("./pages/ServiceDetail"));
export const SettingDetail = preloadable(() => import("./pages/SettingDetail"));
export const About = preloadable(() => import("./pages/About"));
export const Blog = preloadable(() => import("./pages/Blog"));
export const BlogPost = preloadable(() => import("./pages/BlogPost"));
export const Resources = preloadable(() => import("./pages/Resources"));
export const ResourceHub = preloadable(() => import("./pages/ResourceHub"));
export const ResourcesInterpreters = preloadable(() => import("./pages/ResourcesInterpreters"));
export const PoliciesLayout = preloadable(() => import("./pages/PoliciesLayout"));
export const PoliciesClients = preloadable(() => import("./pages/PoliciesClients"));
export const PoliciesConsumers = preloadable(() => import("./pages/PoliciesConsumers"));
export const PoliciesInterpreters = preloadable(() => import("./pages/PoliciesInterpreters"));
export const Contact = preloadable(() => import("./pages/Contact"));
export const PrivacyPolicy = preloadable(() => import("./pages/PrivacyPolicy"));
export const Terms = preloadable(() => import("./pages/Terms"));
export const Accessibility = preloadable(() => import("./pages/Accessibility"));
export const InterpreterCommunity = preloadable(() => import("./pages/InterpreterCommunity"));
export const LocationService = preloadable(() => import("./pages/LocationService"));
export const NationwideVri = preloadable(() => import("./pages/LocationService"), module => module.NationwideVri);
export const InterpreterNetworkApplication = preloadable(() => import("./pages/InterpreterNetworkApplication"));
export const Mentorship = preloadable(() => import("./pages/Mentorship"));
export const MentorProfile = preloadable(() => import("./pages/MentorProfile"));
export const MentoringInterestPage = preloadable(() => import("./pages/MentoringInterestPage"));

const exact = {
  "/": [Home], "/services": [Services], "/about": [About],
  "/blog": [Blog], "/clients": [ResourceHub], "/resources": [Resources],
  "/resources/clients": [ResourceHub], "/interpreters": [ResourcesInterpreters],
  "/interpreters/practice-guide": [ResourcesInterpreters], "/resources/interpreters": [ResourcesInterpreters], "/deaf-and-hard-of-hearing": [ResourceHub], "/consumers": [ResourceHub],
  "/policies": [PoliciesLayout, PoliciesClients], "/policies/clients": [PoliciesLayout, PoliciesClients],
  "/policies/consumers": [PoliciesLayout, PoliciesConsumers], "/policies/interpreters": [PoliciesLayout, PoliciesInterpreters],
  "/contact": [Contact], "/privacy": [PrivacyPolicy], "/terms": [Terms], "/accessibility": [Accessibility],
  "/interpreter-community": [InterpreterCommunity], "/join-our-team": [InterpreterNetworkApplication],
  "/mentorship": [Mentorship], "/mentorship/mentor-profile": [MentorProfile], "/mentor-profile": [MentorProfile],
  "/mentorship/interest-form": [MentoringInterestPage], "/mentee-interest": [MentoringInterestPage],
  "/services/video-remote-interpreting-nationwide": [NationwideVri],
};

export function preloadPublicRoute(pathname) {
  const path = pathname.replace(/\/$/, "") || "/";
  const pages = exact[path] || (path.startsWith("/clients/") || path.startsWith("/deaf-and-hard-of-hearing/") ? [ResourceHub]
    : path.startsWith("/blog/") ? [BlogPost]
    : path.startsWith("/services/") ? [ServiceDetail]
    : path.startsWith("/settings/") ? [SettingDetail]
    : path.startsWith("/locations/") ? [LocationService] : []);
  return Promise.all(pages.map(page => page.preload()));
}
