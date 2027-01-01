import { resourcePages } from "../content/resourcePages.js";
import { audienceFAQPages } from "../content/sectionHubs.js";
import { interpreterHub } from "../content/interpreterResources.js";
import { blogFaqs } from "./blogFaqs.js";

export const SITE_URL = "https://miqueaslanguagesolutions.com";
export const DEFAULT_IMAGE = `${SITE_URL}/mls-social-preview-2026.png`;

const defaultDescription =
  "Professional ASL-English interpreting, VRI, and ASL video translation for Florida healthcare, education, business, and community organizations.";

export const siteMetadata = {
  "/": {
    title: "ASL Interpreting in Florida | Miqueas Language Solutions",
    description: defaultDescription,
    dateModified: "2026-11-19",
    priority: "1.0",
  },
  "/services": {
    title: "ASL Interpreting & Translation Services | MLS",
    description: "Explore on-site ASL interpreting, VRI, and English-ASL video translation services for organizations in Florida and nationwide remote settings.",
    schemaType: "Service",
    dateModified: "2026-11-19",
    priority: "0.9",
  },
  "/services/in-person-interpreting": {
    title: "In-Person ASL Interpreting Services in Florida | MLS",
    description: "Book professional on-site ASL-English interpreting for healthcare, education, legal, business, community, conference, and live event settings across Florida.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.9",
  },
  "/services/video-remote-interpreting": {
    title: "Video Remote ASL Interpreting Services | MLS",
    description: "Professional VRI for telehealth, virtual meetings, remote appointments, and organizations that need clear visual communication access.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.9",
  },
  "/services/video-remote-interpreting-nationwide": {
    title: "Nationwide Video Remote ASL Interpreting | MLS",
    description: "Request professional nationwide video remote ASL-English interpreting for virtual meetings, telehealth, training, appointments, and remote services.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.9",
  },
  "/services/english-asl-translation": {
    title: "English to ASL Video Translation Services | MLS",
    description: "Turn English scripts, documents, policies, training materials, and public information into clear, natural ASL video content.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.8",
  },
  "/services/asl-english-translation": {
    title: "ASL to English Translation Services | MLS",
    description: "Convert ASL video into polished English transcripts, captions, summaries, and documentation-ready written content.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.8",
  },
  "/settings/medical": {
    title: "Medical ASL Interpreting & Healthcare Access | MLS",
    description: "Learn how MLS supports ASL-English interpreting for medical appointments, specialist visits, telehealth, and patient communication with thoughtful coordination.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.8",
  },
  "/settings/educational": {
    title: "Educational ASL Interpreting & School Access | MLS",
    description: "Explore MLS support for classrooms, parent-teacher conferences, IEP meetings, training, and educational interpreting coordination.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.8",
  },
  "/settings/business": {
    title: "Workplace & Business ASL Interpreting | MLS",
    description: "See how MLS coordinates ASL-English communication access for interviews, HR conversations, team meetings, trainings, conferences, and hybrid workplaces.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.8",
  },
  "/settings/community": {
    title: "Community ASL Interpreting & Public Access | MLS",
    description: "Discover MLS interpreting support for public programs, nonprofits, social services, community meetings, local events, and everyday participation.",
    schemaType: "Service",
    dateModified: "2026-12-26",
    priority: "0.8",
  },
  "/locations/orlando": {
    title: "ASL Interpreting Services in Orlando, FL | MLS",
    description: "Professional in-person ASL-English interpreting in Orlando for healthcare, business, education, conferences, appointments, and community events.",
    schemaType: "Service",
    areaServed: "Orlando, Florida",
    dateModified: "2026-12-26",
    priority: "0.9",
  },
  "/locations/ocala": {
    title: "ASL Interpreting Services in Ocala, FL | MLS",
    description: "Professional in-person ASL-English interpreting in Ocala and Marion County for healthcare, education, business, legal, and community settings.",
    schemaType: "Service",
    areaServed: "Ocala, Florida",
    dateModified: "2026-12-26",
    priority: "0.9",
  },
  "/locations/central-florida": {
    title: "ASL Interpreting Services in Central Florida | MLS",
    description: "Professional ASL-English interpreting across Central Florida, with preparation-focused support for healthcare, education, business, legal, and community settings.",
    schemaType: "Service",
    areaServed: "Central Florida",
    dateModified: "2026-12-26",
    priority: "0.9",
  },
  "/about": {
    title: "About Miqueas Language Solutions | Professional ASL Access",
    description: "Meet Miqueas Language Solutions, a professional ASL-English interpreting and translation provider focused on preparation and communication access.",
    dateModified: "2026-11-19",
    priority: "0.7",
  },
  "/blog": {
    title: "ASL Access Blog | Miqueas Language Solutions",
    description: "Practical guidance on ASL interpreting, VRI, healthcare access, DeafBlind access, emergency preparation, and communication accessibility.",
    dateModified: "2026-11-19",
    priority: "0.8",
  },
  "/resources": {title:"Resources | Miqueas Language Solutions",description:"Explore MLS guidance for clients, Deaf, DeafBlind and hard-of-hearing communities, and interpreters.",priority:"0.7"},
  "/clients": {
    title: "Request ASL Interpreting Services | MLS Client Information",
    description: "Information for organizations requesting ASL-English interpreting, VRI, and ASL translation services through Miqueas Language Solutions.",
    dateModified: "2026-11-19",
    priority: "0.8",
  },
  "/interpreters": {
    title: "ASL Interpreter Resources | Miqueas Language Solutions",
    description: "Explore MLS interpreter network opportunities, preparation tools, mentorship, VRI setup and professional resources for ASL and Deaf interpreters.",
    dateModified: "2026-12-27",
    priority: "0.7",
  },
  "/deaf-and-hard-of-hearing": {
    title: "Deaf & Hard of Hearing Access Resources | MLS",
    description: "Information for Deaf, DeafBlind, hard-of-hearing, and hearing consumers about communication access and professional interpreting services.",
    dateModified: "2026-11-19",
    priority: "0.7",
  },
  "/mentorship": {
    title: "MLS Mentoring | ASL Interpreter Professional Development",
    description: "Book virtual ASL/English interpreter mentoring, recorded performance analysis and business consultations. Compare MLS Growth and Elevate with accessible sliding-scale pricing.",
    dateModified: "2026-12-24",
    priority: "0.7",
  },
  "/mentorship/mentor-profile": {
    title: "ASL Interpreting Mentor Profile | Micah Stubbs",
    description: "Meet Micah Stubbs, founder of MLS and ASL/English interpreter mentor. Learn about his interpreting experience, education and reflective mentoring approach.",
    dateModified: "2026-12-23",
    priority: "0.6",
  },
  "/mentorship/interest-form": {
    title: "MLS Mentoring Interest Form | Growth and Elevate",
    description: "Express interest in the MLS Growth or MLS Elevate structured ASL interpreting mentorship programs. Share your professional goals, experience and program preferences for an eligibility and fit review.",
    dateModified: "2026-12-25",
    priority: "0.5",
  },
  "/join-our-team": {
    title: "Join the MLS ASL Interpreter Network | Apply Today",
    description: "Apply to join the Miqueas Language Solutions network of ASL-English interpreters and Certified Deaf Interpreters.",
    dateModified: "2026-11-19",
    priority: "0.7",
  },
  "/contact": {
    title: "Request an ASL Interpreter | Miqueas Language Solutions",
    description: "Request professional ASL-English interpreting, VRI, or ASL translation services from Miqueas Language Solutions.",
    dateModified: "2026-11-19",
    priority: "0.9",
  },
  "/policies/clients": { title: "Client Policies | Miqueas Language Solutions", description: "Review MLS booking, reserved-time billing, Net 15 payment, cancellation, preparation and communication access expectations.", dateModified: "2026-12-27", priority: "0.4" },
  "/policies/consumers": { title: "Consumer Access Policies | Miqueas Language Solutions", description: "Review communication access policies for Deaf, DeafBlind, hard-of-hearing, and hearing consumers using MLS services.", dateModified: "2026-12-27", priority: "0.4" },
  "/policies/interpreters": { title: "Interpreter Policies | Miqueas Language Solutions", description: "Review MLS interpreter policies for credentials, screenings, professionalism, assignment expectations, and ethical practice.", dateModified: "2026-12-27", priority: "0.4" },
  "/privacy": { title: "Privacy Policy | Miqueas Language Solutions", description: "Learn how MLS handles website form submissions, communications, and personal information in its privacy policy.", dateModified: "2026-11-19", priority: "0.2" },
  "/terms": { title: "Terms & Conditions | Miqueas Language Solutions", description: "Review the terms and conditions for using the Miqueas Language Solutions website and services.", dateModified: "2026-11-19", priority: "0.2" },
  "/accessibility": { title: "Accessibility Statement | Miqueas Language Solutions", description: "Read the MLS website accessibility statement and learn how to request communication support.", dateModified: "2026-11-19", priority: "0.3" },
  "/interpreter-community": { title: "ASL Interpreter Community | Miqueas Language Solutions", description: "Connect with the MLS interpreter community and learn about professional collaboration, support, and ethical interpreting practice.", priority: "0.5" },
};

const blogArticles = [
  ["front-desk-communication-access-deaf-consumers", "The Front Desk Is Where Access Breaks: Customer Service for Deaf Consumers", "How front desks can provide communication access at check-in, in waiting rooms, at kiosks and payment windows, and during unplanned requests.", "2026-10-26"],
  ["emergency-communication-access-deaf-floridians-storm-planning", "Emergency Communication Access for Deaf Floridians: Planning Before the Next Storm", "A practical emergency access plan for Deaf Floridians covering alerts, evacuation and shelter information, 911 and dispatch, hospital intake, public briefings, and connectivity failures.", "2026-10-19"],
  ["beyond-white-cane-deafblind-communication-access-ssp", "Beyond the White Cane: DeafBlind Communication Access and Support Service Providers", "How organizations can plan DeafBlind communication access through tactile or close-vision interpreting, PT (ProTactile) approaches, Support Service Providers, and the right environment.", "2026-10-12"],
  ["ndeam-2026-communication-access-deaf-employees", "Beyond Onboarding: Everyday Communication Access for Deaf Employees", "A practical guide to reliable workplace communication access for Deaf employees during recurring meetings, urgent conversations, internal training, and sensitive HR discussions.", "2026-10-05"],
  ["mental-health-interpreting-crisis-counseling-behavioral-health", "Mental Health Interpreting: Preparing for Crisis, Counseling, and Behavioral Health Settings", "A practical planning guide for behavioral health providers arranging ASL communication access for crisis intervention, psychiatric evaluation, counseling, and inpatient care.", "2026-09-28"],
  ["no-access-without-sign-language-year-round-commitment", "No Access Without Sign Language: Building a Year-Round Communication Access Plan", "A practical framework for Florida organizations to turn Deaf awareness into year-round communication access through ownership, budgeting, provider partnerships, accessible procedures, and measurable targets.", "2026-09-21"],
  ["deaf-awareness-month-florida-community-events-access-wins", "Deaf Awareness Month in Florida: A Calendar of Community Events and Access Wins", "A Florida-focused September calendar and practical communication access improvements for healthcare, education, business, and community organizations.", "2026-09-14"],
  ["team-interpreting-deaf-interpreters-when-two-professionals-are-needed", "Team Interpreting and Deaf Interpreters: Why Some Assignments Need More Than One Professional", "How team interpreting, planned rotations, support roles, and Deaf interpreters can meet the demands of complex assignments.", "2026-09-07"],
  ["ongoing-interpreting-partner-beyond-one-off-bookings", "Moving Beyond One-Off Bookings: Why Your Organization Needs an Ongoing Interpreting Partner", "How an ongoing interpreting partnership supports preparation, scheduling continuity, professional standards, and consistent communication access.", "2026-08-17"],
  ["english-to-asl-video-translation-digital-accessibility", "English-to-ASL Video Translation: Making Your Digital Content Accessible", "A practical guide to English-to-ASL video translation, from script preparation and linguistic quality to accessible video integration and content updates.", "2026-08-10"],
  ["deaf-fest-2026-community-connection-accessibility", "Deaf Fest 2026 and Community Connection: Why Local Events Matter for Accessibility", "How Florida’s Deaf Fest strengthens community connection—and how organizations can support accessible local events through preparation, partnership, and professional interpreting.", "2026-08-03"],
  ["cost-communication-breakdown-cheap-interpreting", "The Cost of Communication Breakdown: Why Cheap Interpreting Costs More", "Why interpreter value should be measured by readiness, fit, reliability, and risk—not just the lowest hourly rate.", "2026-07-27"],
  ["asl-access-workplace-employer-accommodations", "ASL Access in the Workplace: An Employer Accommodation Guide", "A practical guide for employers and HR teams planning ASL access for interviews, onboarding, meetings, training, and everyday workplace communication.", "2026-07-20"],
  ["how-to-hire-qualified-asl-interpreter-florida", "How to Hire a Qualified ASL Interpreter in Florida", "A practical credential-review guide for Florida organizations evaluating interpreter qualifications, assignment fit, preparation, and professional readiness.", "2026-07-13"],
  ["7-mistakes-sign-language-services-healthcare", "7 Healthcare Sign Language Service Mistakes", "Seven common healthcare communication-access mistakes—and practical ways to improve ASL interpreting quality, safety, and patient experience.", "2026-07-06"],
  ["summer-school-accessibility-professional-asl-support", "Summer Accessibility Planning with Professional ASL Support", "Why summer is the right time for organizations to review accessibility plans, ASL support, and professional communication access standards.", "2026-06-25"],
  ["celebrating-black-deaf-excellence-juneteenth-2026-florida", "Celebrating Black Deaf Excellence in Florida", "A reflection on Black Deaf Excellence, Juneteenth celebrations in Florida, and why professional ASL communication access matters at cultural events.", "2026-06-22"],
  ["asl-healthcare-community-hands-up-conference-2026-orlando", "ASL, Healthcare & the Hands Up Conference 2026 in Orlando", "A practical look at communication access, healthcare readiness, and professional ASL interpreting around the Hands Up Conference 2026 in Orlando.", "2026-06-15"],
  ["why-vri-is-not-always-the-best-fit", "Why VRI Is Not Always the Answer", "Video Remote Interpreting can be useful, but some situations need on-site support, better setup, or a different access plan.", "2026-06-08"],
  ["asl-access-florida-hurricane-prep-guide", "ASL Access: Florida Hurricane Preparedness Guide", "A practical emergency-readiness guide for organizations planning ASL access during Florida hurricane season.", "2026-06-02"],
  ["ai-vs-human-asl-interpreters", "AI vs. Human ASL Interpreters", "Why AI tools cannot replace qualified human ASL interpreters in high-stakes communication access settings.", "2026-06-02"],
  ["deafblind-asl-interpreting-effective-access", "DeafBlind ASL Interpreting and Effective Access", "A practical guide to DeafBlind interpreting access, tactile communication, environmental information, and readiness.", "2026-06-02"],
  ["vri-vs-in-person-asl-interpreting-healthcare", "VRI vs. In-Person ASL Interpreting in Healthcare", "A practical healthcare access guide for choosing between Video Remote Interpreting and in-person ASL interpreting.", "2026-06-01"],
];

for (const [slug, title, description, publishDate] of blogArticles) {
  siteMetadata[`/blog/${slug}`] = {
    title: `${title} | MLS`, description, publishDate, schemaType: "BlogPosting", priority: "0.8", faq: blogFaqs[slug],
  };
}

for (const [path, page] of Object.entries(resourcePages)) {
  siteMetadata[path] = { title: page.title + " | MLS", description: page.intro, dateModified: page.hub || path === "/clients/pricing-billing" ? "2026-12-27" : "2026-12-26", priority: page.hub ? "0.8" : "0.7", ...(page.hub ? {} : { faq: page.faqs }) };
}

for (const [path, page] of Object.entries(audienceFAQPages)) {
  siteMetadata[path] = { title:page.title + " | MLS", description:page.intro, dateModified:"2026-12-27", priority:"0.6", faq:page.faqs };
}
siteMetadata["/interpreters/practice-guide"] = {title:"Interpreter Practice Guide | MLS", description:"Assignment readiness, VRI preparation, professional practice resources and common interpreter questions.", dateModified:"2026-12-27", priority:"0.7", faq:interpreterHub.faqs};

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE_URL}/#organization`,
  name: "Miqueas Language Solutions",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
  image: DEFAULT_IMAGE,
  telephone: "+1-321-379-8010",
  email: "m.stubbs@miqueaslanguagesolutions.com",
  areaServed: ["Florida", "United States"],
  sameAs: [
    "https://www.instagram.com/miqueas.language.solutions/",
    "https://www.facebook.com/profile.php?id=61573286078153",
    "https://www.linkedin.com/company/miqueas-language-solutions/",
  ],
};

export function schemaForRoute(path, meta) {
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: path === "/" ? [] : [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      ...(path === "/mentorship/mentor-profile" ? [{ "@type": "ListItem", position: 2, name: "Mentorship Program", item: `${SITE_URL}/mentorship` }] : []),
      { "@type": "ListItem", position: path === "/mentorship/mentor-profile" ? 3 : 2, name: meta.title.split("|")[0].trim(), item: url },
    ],
  };
  if (meta.schemaType === "Service") {
    return [organizationSchema, breadcrumb, {
      "@context": "https://schema.org",
      "@type": "Service",
      name: meta.title.split("|")[0].trim(),
      description: meta.description,
      url,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: meta.areaServed || ["Florida", "United States"],
      serviceType: "ASL-English interpreting and translation",
    }];
  }
  if (meta.schemaType === "BlogPosting" || meta.schemaType === "Article") {
    return [organizationSchema, breadcrumb, {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: meta.title.split("|")[0].trim(),
      description: meta.description,
      datePublished: meta.publishDate,
      dateModified: meta.dateModified || meta.publishDate,
      mainEntityOfPage: url,
      image: DEFAULT_IMAGE,
      author: { "@type": "Person", name: "Micah Stubbs", url: `${SITE_URL}/` },
      publisher: { "@type": "Organization", name: "Miqueas Language Solutions LLC", url: `${SITE_URL}/` },
    }, ...(meta.faq?.length ? [{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: meta.faq.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    }] : [])];
  }
  return path === "/" ? [organizationSchema] : [organizationSchema, breadcrumb];
}
