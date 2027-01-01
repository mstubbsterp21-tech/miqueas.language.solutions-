import yearRoundAccessHtml from "./blog/no-access-without-sign-language-year-round-commitment.html?raw";
import mentalHealthHtml from "./blog/mental-health-interpreting-crisis-counseling-behavioral-health.html?raw";
import ndeamWorkplaceHtml from "./blog/ndeam-2026-communication-access-deaf-employees.html?raw";
import beyondWhiteCaneHtml from "./blog/beyond-white-cane-deafblind-communication-access-ssp.html?raw";
import emergencyAccessHtml from "./blog/emergency-communication-access-deaf-floridians-storm-planning.html?raw";
import frontDeskAccessHtml from "./blog/front-desk-communication-access-deaf-consumers.html?raw";
import deafAwarenessHtml from "./blog/deaf-awareness-month-florida-community-events-access-wins.html?raw";
import teamInterpretingHtml from "./blog/team-interpreting-deaf-interpreters-when-two-professionals-are-needed.html?raw";
import ongoingPartnerHtml from "./blog/ongoing-interpreting-partner-beyond-one-off-bookings.html?raw";
import englishAslVideoHtml from "./blog/english-to-asl-video-translation-digital-accessibility.html?raw";
import deafFestHtml from "./blog/deaf-fest-2026-community-connection-accessibility.html?raw";
import { blogPosts as baseBlogPosts, formatBlogDate } from "./blogPosts";
import { isBlogReviewApproved } from "../seo/blogReviewGate.js";
import whyVriBestFitHtml from "./blog/why-vri-is-not-always-the-best-fit.html?raw";
import whyVriBestFitPart2Html from "./blog/why-vri-is-not-always-the-best-fit-part2.html?raw";
import whyVriBestFitPart3Html from "./blog/why-vri-is-not-always-the-best-fit-part3.html?raw";
import whyVriBestFitPart4Html from "./blog/why-vri-is-not-always-the-best-fit-part4.html?raw";
import handsUpConferenceHtml from "./blog/asl-healthcare-community-hands-up-conference-2026-orlando.html?raw";
import juneteenthBlackDeafExcellenceHtml from "./blog/celebrating-black-deaf-excellence-juneteenth-2026-florida.html?raw";
import summerAccessibilityPlanningHtml from "./blog/summer-school-accessibility-professional-asl-support.html?raw";
import healthcareMistakesHtml from "./blog/7-mistakes-sign-language-services-healthcare.html?raw";
import hiringQualifiedInterpreterHtml from "./blog/how-to-hire-qualified-asl-interpreter-florida.html?raw";
import workplaceAccessHtml from "./blog/asl-access-workplace-employer-accommodations.html?raw";
import communicationBreakdownCostHtml from "./blog/cost-communication-breakdown-cheap-interpreting.html?raw";

export const FEATURED_BLOG_SLUG = "front-desk-communication-access-deaf-consumers";

const frontDeskAccessPost = {
  slug: "front-desk-communication-access-deaf-consumers",
  title: "The Front Desk Is Where Access Breaks: Customer Service for Deaf Consumers",
  excerpt: "How front desks can provide communication access at check-in, in waiting rooms, at kiosks and payment windows, and during unplanned requests.",
  publishDate: "2026-10-26",
  category: "Client Guidance",
  readTime: "8 min read",
  featured: false,
  html: frontDeskAccessHtml,
};

const emergencyAccessPost = {
  slug: "emergency-communication-access-deaf-floridians-storm-planning",
  title: "Emergency Communication Access for Deaf Floridians: Planning Before the Next Storm",
  excerpt: "A practical emergency access plan for Deaf Floridians covering alerts, evacuation and shelter information, 911 and dispatch, hospital intake, public briefings, and connectivity failures.",
  publishDate: "2026-10-19",
  category: "Emergency Access",
  readTime: "9 min read",
  featured: false,
  html: emergencyAccessHtml,
};

const beyondWhiteCanePost = {
  slug: "beyond-white-cane-deafblind-communication-access-ssp",
  title: "Beyond the White Cane: DeafBlind Communication Access and Support Service Providers",
  excerpt: "How organizations can plan DeafBlind communication access through tactile or close-vision interpreting, PT (ProTactile) approaches, Support Service Providers, and the right environment.",
  publishDate: "2026-10-12",
  category: "DeafBlind Access",
  readTime: "9 min read",
  featured: false,
  html: beyondWhiteCaneHtml,
};

const ndeamWorkplacePost = {
  slug: "ndeam-2026-communication-access-deaf-employees",
  title: "Beyond Onboarding: Everyday Communication Access for Deaf Employees",
  excerpt: "A practical guide to reliable workplace communication access for Deaf employees during recurring meetings, urgent conversations, internal training, and sensitive HR discussions.",
  publishDate: "2026-10-05",
  category: "Workplace Access",
  readTime: "9 min read",
  featured: false,
  html: ndeamWorkplaceHtml,
};

const mentalHealthPost = {
  slug: "mental-health-interpreting-crisis-counseling-behavioral-health",
  title: "Mental Health Interpreting: Preparing for Crisis, Counseling, and Behavioral Health Settings",
  excerpt: "A practical planning guide for behavioral health providers arranging ASL communication access for crisis intervention, psychiatric evaluation, counseling, and inpatient care.",
  publishDate: "2026-09-28",
  category: "Healthcare Access",
  readTime: "9 min read",
  featured: false,
  html: mentalHealthHtml,
};

const yearRoundAccessPost = {
  slug: "no-access-without-sign-language-year-round-commitment",
  title: "No Access Without Sign Language: Building a Year-Round Communication Access Plan",
  excerpt: "A practical framework for Florida organizations to turn Deaf awareness into year-round communication access through ownership, budgeting, provider partnerships, accessible procedures, and measurable targets.",
  publishDate: "2026-09-21",
  category: "Accessibility Planning",
  readTime: "10 min read",
  featured: false,
  html: yearRoundAccessHtml,
};

const deafAwarenessPost = {
  slug: "deaf-awareness-month-florida-community-events-access-wins",
  title: "Deaf Awareness Month in Florida: A Calendar of Community Events and Access Wins",
  excerpt: "A Florida-focused September calendar and practical communication access improvements for healthcare, education, business, and community organizations.",
  publishDate: "2026-09-14",
  category: "Community Access",
  readTime: "10 min read",
  featured: false,
  html: deafAwarenessHtml,
};

const teamInterpretingPost = {
  slug: "team-interpreting-deaf-interpreters-when-two-professionals-are-needed",
  title: "Team Interpreting and Deaf Interpreters: Why Some Assignments Need More Than One Professional",
  excerpt: "How team interpreting, planned rotations, support roles, and Deaf interpreters can meet the demands of complex assignments.",
  publishDate: "2026-09-07",
  category: "Access Planning",
  readTime: "9 min read",
  featured: false,
  html: teamInterpretingHtml,
};

const ongoingPartnerPost = {
  slug: "ongoing-interpreting-partner-beyond-one-off-bookings",
  title: "Moving Beyond One-Off Bookings: Why Your Organization Needs an Ongoing Interpreting Partner",
  excerpt: "How an ongoing interpreting partnership supports preparation, scheduling continuity, professional standards, and consistent communication access.",
  publishDate: "2026-08-17",
  category: "Client Guidance",
  readTime: "7 min read",
  featured: false,
  html: ongoingPartnerHtml,
};

const englishAslVideoPost = {
  slug: "english-to-asl-video-translation-digital-accessibility",
  title: "English-to-ASL Video Translation: Making Your Digital Content Accessible",
  excerpt: "A practical guide to English-to-ASL video translation, from script preparation and linguistic quality to accessible video integration and content updates.",
  publishDate: "2026-08-10",
  category: "Digital Accessibility",
  readTime: "6 min read",
  featured: false,
  html: englishAslVideoHtml,
};

const deafFestPost = {
  slug: "deaf-fest-2026-community-connection-accessibility",
  title: "Deaf Fest 2026 and Community Connection: Why Local Events Matter for Accessibility",
  excerpt: "How Florida’s Deaf Fest strengthens community connection—and how organizations can support accessible local events through preparation, partnership, and professional interpreting.",
  publishDate: "2026-08-03",
  category: "Community Access",
  readTime: "6 min read",
  featured: false,
  html: deafFestHtml,
};

const communicationBreakdownCostPost = {
  slug: "cost-communication-breakdown-cheap-interpreting",
  title: "The Cost of Communication Breakdown: Why Cheap Interpreting Costs More in the Long Run",
  excerpt: "Why interpreter value should be measured by readiness, fit, reliability, and risk—not just the lowest hourly rate.",
  publishDate: "2026-07-27",
  category: "Client Guidance",
  readTime: "7 min read",
  featured: false,
  html: communicationBreakdownCostHtml,
};

const workplaceAccessPost = {
  slug: "asl-access-workplace-employer-accommodations",
  title: "ASL Access in the Workplace: What Employers Need to Know About Accommodations",
  excerpt: "A practical guide for employers and HR teams planning ASL access for interviews, onboarding, meetings, training, and everyday workplace communication.",
  publishDate: "2026-07-20",
  category: "Workplace Access",
  readTime: "6 min read",
  featured: false,
  html: workplaceAccessHtml,
};

const hiringQualifiedInterpreterPost = {
  slug: "how-to-hire-qualified-asl-interpreter-florida",
  title: "How to Hire a Qualified ASL Interpreter: A Credential-Review Guide for Florida Organizations",
  excerpt: "A practical credential-review guide for Florida organizations evaluating interpreter qualifications, assignment fit, preparation, and professional readiness.",
  publishDate: "2026-07-13",
  category: "Client Guidance",
  readTime: "7 min read",
  featured: false,
  html: hiringQualifiedInterpreterHtml,
};

const healthcareMistakesPost = {
  slug: "7-mistakes-sign-language-services-healthcare",
  title: "7 Mistakes You're Making with Sign Language Services for Healthcare (And How to Fix Them)",
  excerpt: "Seven common healthcare communication-access mistakes—and practical ways to improve ASL interpreting quality, safety, and patient experience.",
  publishDate: "2026-07-06",
  category: "Healthcare Access",
  readTime: "6 min read",
  featured: false,
  html: healthcareMistakesHtml,
};

const handsUpConferencePost = {
  slug: "asl-healthcare-community-hands-up-conference-2026-orlando",
  title: "ASL, Healthcare, and Community: Navigating the Hands Up Conference 2026 in Orlando",
  excerpt: "A practical look at communication access, healthcare readiness, and professional ASL interpreting around the Hands Up Conference 2026 in Orlando.",
  publishDate: "2026-06-15",
  category: "Healthcare Access",
  readTime: "7 min read",
  featured: true,
  html: handsUpConferenceHtml,
};

const juneteenthBlackDeafExcellencePost = {
  slug: "celebrating-black-deaf-excellence-juneteenth-2026-florida",
  title: "Celebrating Black Deaf Excellence: Reflections on Juneteenth 2026 in Florida",
  excerpt: "A reflection on Black Deaf Excellence, Juneteenth celebrations in Florida, and why professional ASL communication access matters at cultural events.",
  publishDate: "2026-06-22",
  category: "Community Access",
  readTime: "7 min read",
  featured: false,
  html: juneteenthBlackDeafExcellenceHtml,
};

const summerAccessibilityPlanningPost = {
  slug: "summer-school-accessibility-professional-asl-support",
  title: "Summer School for Accessibility: Why Your Organization Needs Professional ASL Support This Season",
  excerpt: "Why summer is the right time for organizations to review accessibility plans, ASL support, and professional communication access standards.",
  publishDate: "2026-06-25",
  category: "Accessibility Planning",
  readTime: "8 min read",
  featured: false,
  html: summerAccessibilityPlanningHtml,
};

const updatedVriPost = {
  slug: "why-vri-is-not-always-the-best-fit",
  title: "Why VRI Isn’t Always the Answer: Choosing the Right Access for Every Setting",
  excerpt: "Video Remote Interpreting can be useful, but some situations need on-site support, better setup, or a different access plan.",
  publishDate: "2026-06-08",
  category: "Access Planning",
  readTime: "9 min read",
  featured: false,
  html: [whyVriBestFitHtml, whyVriBestFitPart2Html, whyVriBestFitPart3Html, whyVriBestFitPart4Html].join("\n"),
};

const postOverrides = new Map([[updatedVriPost.slug, updatedVriPost]]);

const removedPostSlugs = new Set(["how-to-prepare-for-an-interpreted-meeting"]);

const allBlogPosts = [
  frontDeskAccessPost,
  emergencyAccessPost,
  beyondWhiteCanePost,
  ndeamWorkplacePost,
  mentalHealthPost,
  yearRoundAccessPost,
  deafAwarenessPost,
  teamInterpretingPost,
  ongoingPartnerPost,
  englishAslVideoPost,
  deafFestPost,
  communicationBreakdownCostPost,
  workplaceAccessPost,
  hiringQualifiedInterpreterPost,
  healthcareMistakesPost,
  handsUpConferencePost,
  juneteenthBlackDeafExcellencePost,
  summerAccessibilityPlanningPost,
  ...baseBlogPosts
    .filter((post) => !removedPostSlugs.has(post.slug))
    .map((post) => ({
      ...post,
      ...(postOverrides.get(post.slug) || {}),
    })),
];

// Use the article's own image for every featured/article-card display.
// Editors may provide an explicit image, otherwise the first image in the article HTML is used.
export const getBlogPostImage = (post) => {
  if (!post) return null;

  const explicitImage = post.image || post.coverImage;
  if (typeof explicitImage === "string" && explicitImage.trim()) {
    return { src: explicitImage.trim(), alt: post.imageAlt || `${post.title} article image` };
  }
  if (explicitImage?.src) {
    return { src: explicitImage.src, alt: explicitImage.alt || `${post.title} article image` };
  }

  const imageTag = (post.html || "").match(/<img\b[^>]*>/i)?.[0];
  if (!imageTag) return null;

  const src = imageTag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
  const alt = imageTag.match(/\balt\s*=\s*["']([^"']*)["']/i)?.[1];
  return src ? { src, alt: alt || `${post.title} article image` } : null;
};

// Single source of truth used by both the homepage and blog page.
export const blogPosts = allBlogPosts.map((post) => ({
  ...post,
  featured: post.slug === FEATURED_BLOG_SLUG,
}));

const todayInNewYork = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "America/New_York",
  });

export const getPublishedBlogPosts = () => {
  const today = todayInNewYork();
  return blogPosts
    .filter((post) => post.publishDate <= today && isBlogReviewApproved(post))
    .sort((a, b) => {
      const dateSort = b.publishDate.localeCompare(a.publishDate);
      if (dateSort !== 0) return dateSort;
      return Number(b.featured) - Number(a.featured);
    });
};

export const getPublishedBlogPostBySlug = (slug) =>
  getPublishedBlogPosts().find((post) => post.slug === slug);

export const getFeaturedBlogPost = () =>
  getPublishedBlogPosts().find((post) => post.featured) || getPublishedBlogPosts()[0];

export { formatBlogDate };
