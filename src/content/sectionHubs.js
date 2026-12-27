// Landing-page destinations and the separate FAQ pages share the same content.
import { resourcePages } from "./resourcePages.js";

export const audienceFAQPages = {
  "/clients/faqs": {
    parent: "/clients", title: "Client FAQs", headline: "Questions before you book.",
    intro: "Answers to common planning and coordination questions that come up before an assignment.",
    faqs: resourcePages["/clients"].faqs,
  },
  "/deaf-and-hard-of-hearing/faqs": {
    parent: "/deaf-and-hard-of-hearing", title: "Communication Access FAQs", headline: "Questions about communication access.",
    intro: "Practical answers for situations that are not always straightforward.",
    faqs: resourcePages["/deaf-and-hard-of-hearing"].faqs,
  },
};

export const audienceHubLinks = (path) => [
  ...resourcePages[path].navigation,
  ...(path === "/deaf-and-hard-of-hearing" ? [{title:"Consumer Access Guide", href:"/policies/consumers", copy:"Review MLS expectations for access, preferences and feedback."}] : []),
  {title:audienceFAQPages[path + "/faqs"].title, href:path + "/faqs", copy:"Find answers to common questions."},
];

export const interpreterLanding = {
  title: "Interpreter Resources",
  headline: "Practice with purpose.",
  intro: "Find your next step with MLS: join our network, develop your skills, or find practical resources for your work.",
  hero: {src:"/interpreter-resources-hero.webp", alt:"An interpreter prepares at a professional home workspace.", width:1440, height:960},
  primary: {label:"Join Our Network", to:"/join-our-team"},
  secondary: {label:"Interpreter Login", to:"/login"},
  links: [
    {title:"Join Our Network", to:"/join-our-team", text:"Apply to work with MLS.", icon:"network"},
    {title:"MLS Mentorship", to:"/mentorship", text:"Build your skills with tailored professional development.", icon:"mentor"},
    {title:"Interpreter Practice Guide", to:"/interpreters/practice-guide", text:"Preparation, assignment readiness, VRI and professional resources.", icon:"practice"},
    {title:"Interpreter Policies", to:"/policies/interpreters", text:"Review professional and assignment expectations.", icon:"policies"},
    {title:"Interpreter Community", to:"/interpreter-community", text:"Explore professional connection and collegial support.", icon:"community"},
  ],
};
