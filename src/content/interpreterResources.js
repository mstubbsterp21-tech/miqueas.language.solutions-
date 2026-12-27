// Original public copy based on MLS's interpreter policies and existing
// professional-resource directory. No private screening or contractor data.
import { resources } from "./resourcePages.js";

export const interpreterHub = {
  title: "Interpreter Resources",
  headline: "Practice with purpose.",
  intro: "Find professional resources, grow your skills and explore a network that values preparation, ethical judgment and the people who rely on your work.",
  pathways: [
    {title:"Interpreter Policies", text:"Review professional expectations, onboarding and assignment responsibilities.", to:"/policies/interpreters", icon:"policies"},
    {title:"MLS Mentorship", text:"Develop your skills through reflection, feedback and professional growth.", to:"/mentorship", icon:"mentor"},
    {title:"Interpreter Community", text:"Explore professional connection and collegial support.", to:"/interpreter-community", icon:"community"},
  ],
  steps:[
    {title:"Introduce your practice", text:"Submit your application with credentials, modalities, settings, experience, availability and service preferences."},
    {title:"Review & screening", text:"MLS reviews your materials and confirms any verification, performance or ethics screening that applies to you."},
    {title:"Onboarding & assignment fit", text:"Complete the required documents and discuss the work you are prepared to accept. Roster approval does not guarantee assignments."},
  ],
  standards:[
    {title:"Ethical judgment", text:"Protect confidentiality, respect participant autonomy, and recognize conflicts and role boundaries."},
    {title:"Competence & preparation", text:"Accept work that fits your language skills, credentials, setting-specific experience and readiness."},
    {title:"Collaboration", text:"Coordinate with fellow interpreters, honor access preferences and ask for a Deaf interpreter or team support when appropriate."},
    {title:"Reliability", text:"Communicate changes early, follow through on accepted assignments and maintain accurate service documentation."},
  ],
  readiness:[
    "I have reviewed the setting, communication needs and scope of the assignment.",
    "I can interpret the content competently and have requested relevant preparation materials.",
    "I have considered conflicts, teaming needs, breaks and access or safety concerns.",
    "I know the location, platform, time zone and confirmed assignment details.",
    "I understand the booking terms, time verification and any required documentation.",
  ],
  remote:[
    {title:"Visibility",text:"Use even lighting, an eye-level camera and enough space to keep face, shoulders and hands in frame."},
    {title:"Connection",text:"Test the actual platform and internet connection; have a practical reconnection plan."},
    {title:"Audio",text:"Check microphone and listening equipment before the session. Confirm that all speakers can be heard."},
    {title:"Privacy",text:"Work in a quiet private environment with a neutral background and appropriate permissions."},
  ],
  sources:[
    {title:"RID — Professional Practice Papers",href:"https://rid.org/resources/#spp",description:"Explore setting-specific practice guidance and professional resources."},
    {title:"NAD–RID Code of Professional Conduct",href:resources.ethics.href,description:"Reflect on ethical decisions and professional responsibilities."},
    {title:"NAIE — Educational Interpreting",href:resources.naieGuide.href,description:"Review educational interpreting guidelines and student-centered practice."},
    {title:"RID — Deaf Interpreter Practice Paper",href:resources.di.href,description:"Learn more about effective Deaf and hearing interpreter collaboration."},
    {title:"National Association of the Deaf",href:resources.nad.href,description:"Stay connected to Deaf-led advocacy and language access perspectives."},
    {title:"ADA — Effective Communication",href:resources.ada.href,description:"Understand access guidance from the U.S. Department of Justice."},
  ],
  faqs:[
    {question:"Can I apply if I am not nationally certified?",answer:"MLS considers approved qualification pathways, documented experience and screening. Approval depends on the assignment category and applicable setting-specific requirements; one credential or screening does not qualify someone for every assignment."},
    {question:"Can I accept work in one setting while developing skills in another?",answer:"Yes. Be transparent about the settings and modalities you are ready to work in. Update your MLS profile as experience, credentials or training change, and discuss new categories with MLS before accepting work outside your approved scope."},
    {question:"What if the assignment is different from what I was told?",answer:"Notify MLS promptly, reassess your ability to perform the assignment and discuss any needed preparation, staffing or changes. If continuing would be unsafe, unethical or outside your competence, coordinate next steps with MLS."},
    {question:"How should I handle a request that requires more than one interpreter?",answer:"Raise team, Deaf interpreter or specialized access needs during the review. Coordinate roles and preparation with your team, and let MLS know if the confirmed staffing is not sufficient for effective communication."},
    {question:"Can I use assignment recordings for mentoring or performance review?",answer:"Not without the appropriate prior permissions from MLS and the parties involved. Protect confidentiality and follow the applicable recording and use restrictions; discuss safe alternatives with your mentor."},
  ],
};
