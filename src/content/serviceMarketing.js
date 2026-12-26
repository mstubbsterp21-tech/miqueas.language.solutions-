// Client-centered editorial content for MLS service and setting detail pages.
// Images are illustrative, not photographs of actual MLS clients or interpreters.
import { settingPages } from "./settingPages.js";

const image = (name) => "/service-stories/" + name + ".webp";
const step = (icon, title, text) => ({ icon, title, text });
const question = (question, answer) => ({ question, answer });
const link = (title, href, copy) => ({ title, href, copy });

export const serviceStories = {
  "in-person-interpreting": {
    name: "In-person interpreting",
    headline: "Be part of the whole conversation.",
    subtitle: "In-person ASL–English interpreting for appointments, meetings and events where being in the same room makes a difference.",
    hero: image("in-person"),
    heroAlt: "An ASL interpreter facilitates a face-to-face consultation between a client and a service professional.",
    cta: "Request in-person interpreting",
    situation: "A conversation is more than the words being exchanged.",
    story: "Imagine a meeting where questions come from different sides of the room, materials are passed around, and the topic changes without warning. An interpreter needs to see, hear and adapt to what is happening—not just translate a script.",
    payoff: "Everybody can ask, respond and contribute in real time.",
    journey: [
      step("people", "People meet", "Participants bring different communication preferences, roles and goals."),
      step("eye", "Access is planned", "Interpreter placement, preparation and sightlines match the interaction."),
      step("message", "A two-way exchange", "Each person can follow the conversation and share their own perspective."),
    ],
    momentsTitle: "When being there matters",
    moments: [
      step("medical", "Healthcare appointments", "Talk through concerns, treatment options and follow-up instructions directly with the care team."),
      step("education", "School and college", "Support lessons, family meetings, group discussions and specialized instruction."),
      step("briefcase", "Workplace conversations", "Make interviews, training, meetings and conferences accessible to attendees."),
      step("community", "Events and community services", "Plan for audience participation, movement, multiple speakers and everyday interactions, including conferences and cruise assignments."),
    ],
    processTitle: "From your request to the room",
    process: [
      step("calendar", "Share the details", "Tell us the date, location, duration, people involved and communication preferences."),
      step("clipboard", "Plan the assignment", "We review interpreter fit, preparation, travel, rates and whether a team or specialist is appropriate."),
      step("check", "Confirm the service", "Once availability and terms are agreed, we coordinate on-site delivery. Documentation and invoicing follow the agreed terms."),
    ],
    faqs: [
      question("How much does in-person interpreting cost?", "Rates vary by assignment type, duration and setting. A two-hour minimum applies per interpreter. Applicable evening, early-morning, weekend, holiday, rush, travel and preparation charges may apply. MLS confirms a customized quote before booking."),
      question("What should I provide in advance?", "An agenda or appointment purpose, participant roles, relevant vocabulary or materials, address and parking/access instructions are helpful."),
      question("Can I request legal or other specialized interpreting?", "Share the details of the assignment and any applicable venue or qualification requirements. MLS reviews specialized settings individually for interpreter fit and availability before confirming coverage."),
      question("Will one interpreter be sufficient?", "It depends on duration, complexity, language preferences and the demands of the assignment. MLS may recommend team interpreting, a Deaf interpreter or additional supports after reviewing the request."),
    ],
    related: [link("Medical", "/settings/medical", "Healthcare communication"), link("Education", "/settings/educational", "Learning and family participation"), link("Business", "/settings/business", "Workplace access"), link("Community", "/settings/community", "Events and public services")],
    finalHeadline: "Make the next conversation accessible.",
  },
  "video-remote-interpreting": {
    name: "Video remote interpreting (VRI)",
    headline: "Distance shouldn't get in the way of understanding.",
    subtitle: "Live ASL–English interpreting by video for appropriate remote meetings, telehealth and virtual appointments.",
    hero: image("vri"),
    heroAlt: "Two colleagues participate in a virtual meeting with an ASL interpreter on a laptop.",
    cta: "Request video remote interpreting",
    situation: "A meeting link doesn't automatically create access.",
    story: "Imagine joining a video appointment and losing sight of the interpreter the moment someone shares a screen. Even with a good interpreter, poor framing, audio or connectivity can prevent full participation.",
    payoff: "Well-planned technology makes space for clear, direct communication.",
    journey: [
      step("video", "People connect", "Participants join from one or more locations."),
      step("eye", "Sight and sound work", "Clear video, usable audio and consistent interpreter visibility support access."),
      step("message", "Everyone participates", "People can follow the discussion without being forced to choose between the interpreter and shared information."),
    ],
    momentsTitle: "Virtual doesn't have to mean disconnected",
    moments: [
      step("medical", "Telehealth and suitable appointments", "Connect with a clinician when the remote environment meets the person's communication needs."),
      step("briefcase", "Remote team meetings", "Bring distributed coworkers into updates, training, discussions and decisions."),
      step("education", "Virtual learning and workshops", "Support appropriate online meetings and instructional sessions with accessible layouts."),
      step("calendar", "Short-notice requests", "Ask about remote availability when time or distance is a consideration; coverage is not guaranteed."),
    ],
    processTitle: "A smoother remote session starts before the call",
    process: [
      step("calendar", "Send the request", "Share the date, time zone, platform, duration, participants and service context."),
      step("video", "Review the setup", "We discuss video, audio, privacy, visibility, interpreter fit and whether VRI is appropriate."),
      step("check", "Confirm and connect", "We coordinate the interpreter and meeting link after availability and terms are confirmed."),
    ],
    guide: true,
    faqs: [
      question("When might in-person interpreting be a better option?", "VRI may be unsuitable when unreliable technology, complex interactions, privacy, sightlines or a participant’s communication needs prevent effective access. MLS reviews the actual context."),
      question("How much does VRI cost?", "Remote hourly rates, applicable minimums and differentials depend on the assignment. MLS confirms rates and availability before booking."),
      question("Can we use our own meeting platform?", "Share the meeting platform and link. The setup must provide adequate video, audio, visibility and privacy. We may discuss a different arrangement if needed."),
    ],
    related: [link("In-person interpreting", "/services/in-person-interpreting", "When physical presence matters"), link("Nationwide VRI", "/services/video-remote-interpreting-nationwide", "Remote access across the United States"), link("Find the right service", "/services#service-finder", "Guidance for your situation")],
    finalHeadline: "Connect people, not just devices.",
  },
  "english-asl-translation": {
    name: "English to ASL video translation",
    headline: "Make important information accessible in ASL.",
    subtitle: "Transform written or spoken English into natural, purpose-built American Sign Language video that your audience can watch and revisit.",
    hero: image("english-asl"),
    heroAlt: "An ASL presenter records a signed video translation in a professionally lit production studio.",
    cta: "Request an ASL video",
    situation: "If essential information exists only in English, it may not reach everyone.",
    story: "Imagine a new patient guide, employee training video or public update. English captions and written materials can be useful, but they are not the same as an ASL-language version. Translation creates a deliverable designed for a signed-language audience.",
    payoff: "Your information becomes a reusable visual-language resource.",
    journey: [
      step("file", "English source", "A script, document, recording or approved public message."),
      step("message", "Meaning into ASL", "Review audience, purpose, terminology, and how to communicate the message naturally."),
      step("video", "Recorded ASL video", "A visually clear deliverable in the agreed format for posting, sharing or internal use."),
    ],
    momentsTitle: "Turn everyday content into accessible resources",
    moments: [
      step("medical", "Patient and client education", "Make instructions, program explanations and educational information available in signed video."),
      step("briefcase", "Onboarding and staff training", "Use ASL video for orientation, policies and recurring learning materials."),
      step("globe", "Public-facing information", "Prepare accessible announcements, website content and organizational updates."),
      step("education", "Learning materials", "Support training modules and educational resources intended for ASL audiences."),
    ],
    processTitle: "A translation project, not a word-for-word recording",
    process: [
      step("file", "Review the source", "Share your script, audience, timeline, terminology and preferred output."),
      step("video", "Translate and produce", "We confirm scope, translate for natural ASL delivery, record and prepare the video."),
      step("check", "Review and deliver", "Agreed revision rounds are incorporated, then the finished deliverable is supplied in the agreed format."),
    ],
    faqs: [
      question("Can you work from an unfinished script?", "A final or near-final source is best. If material is still developing, we can review the project timeline and clarify how updates affect scope."),
      question("How are video translation projects priced?", "Projects are individually quoted after source review, considering length, terminology, production, revisions, delivery format and turnaround."),
      question("Does the video need captions as well?", "Tell us about the audience and posting environment. Captioning or additional formats can be discussed as part of the agreed project scope."),
    ],
    related: [link("ASL to English translation", "/services/asl-english-translation", "Translate an existing ASL recording"), link("Find the right service", "/services#service-finder", "Choose live interpreting or recorded translation")],
    finalHeadline: "Give your message another way to reach people.",
  },
  "asl-english-translation": {
    name: "ASL to English translation",
    headline: "Make signed information usable in English.",
    subtitle: "Translate existing ASL recordings into English transcripts, captions, summaries or written deliverables suited to your audience and purpose.",
    hero: image("asl-english"),
    heroAlt: "A translator reviews a signed video at a workstation and prepares English written content.",
    cta: "Request ASL to English translation",
    situation: "A video is valuable. But how will the information be used?",
    story: "Imagine receiving an ASL interview, presentation or recorded submission that your team needs to review, archive or publish. The goal is to preserve meaning and context in English—not merely list individual signs.",
    payoff: "A usable English deliverable supports review, documentation and reuse.",
    journey: [
      step("video", "ASL recording", "Existing visual-language content with a specific audience or purpose."),
      step("message", "Meaning and context", "Review the recording, language, terminology and the intended English use."),
      step("file", "Agreed English output", "Receive a transcript, captions, summary or polished translation according to scope."),
    ],
    momentsTitle: "Choose an output that works for your project",
    moments: [
      step("file", "Transcripts and documentation", "Translate signed content for reading, internal review or recordkeeping."),
      step("video", "Captions and publication", "Prepare caption-ready English content for an existing ASL video, as scoped."),
      step("message", "Interviews and messages", "Convert recorded insights, submissions or statements into usable English."),
      step("education", "Learning and archival content", "Support research, educational resources and accessible internal reuse."),
    ],
    processTitle: "From source video to a usable deliverable",
    process: [
      step("video", "Share the recording", "Provide the source securely, with context, preferred format and timeline."),
      step("file", "Confirm the output", "We review content density and terminology, then agree on scope, format and revision expectations."),
      step("check", "Translate, review and deliver", "Meaning, readability and formatting are reviewed before the agreed English files are delivered."),
    ],
    faqs: [
      question("Is a summary the same as a full translation?", "No. A summary condenses information, while a full translation aims to convey the complete message. MLS reviews intended use before agreeing on the output."),
      question("How do I get a quote?", "Pricing follows source review and depends on video length, density, terminology, output type, revisions and turnaround."),
      question("What if the recording contains confidential information?", "Tell us the confidentiality requirements before sharing files. Collect and share only what is necessary through an agreed transfer method."),
    ],
    related: [link("English to ASL video translation", "/services/english-asl-translation", "Create a signed version of English content"), link("Find the right service", "/services#service-finder", "Choose the right communication solution")],
    finalHeadline: "Turn signed content into the English format you need.",
  },
};

const marketingSettings = {
  medical: {
    name: "Medical ASL interpreting",
    headline: "A patient's voice belongs in every care decision.",
    subtitle: "ASL–English interpreting coordination for healthcare organizations, from check-in and clinical discussions to discharge and follow-up.",
    hero: image("medical"),
    heroAlt: "A patient communicates with a healthcare provider through an in-person ASL interpreter in an exam room.",
    situation: "An appointment is more than an exam.",
    story: "Imagine a patient arriving with questions and leaving with new instructions. They need to be able to describe symptoms, ask about options, raise concerns and discuss next steps directly with their care team—not depend on someone else’s recap.",
    payoff: "Communication access lets patients participate in their own care.",
    journey: [
      step("clipboard", "Before the visit", "Intake, history, preferences, logistics and preparation."),
      step("medical", "During the visit", "Questions, explanations and decisions with the clinical team."),
      step("file", "After the visit", "Instructions, referrals, follow-up and opportunities to ask questions."),
    ],
    momentsTitle: "Access matters at every stage of care",
    processTitle: "Plan for the patient, not just the appointment.",
    finalHeadline: "Make the next care conversation accessible.",
  },
  educational: {
    name: "Educational ASL interpreting",
    headline: "Learning means more than being in the room.",
    subtitle: "ASL–English interpreting for educational settings, supporting access to instruction, discussions, family meetings and campus participation.",
    hero: image("educational"),
    heroAlt: "An ASL interpreter supports a Deaf student in a classroom alongside the teacher.",
    situation: "Access is the opportunity to learn, ask and contribute.",
    story: "Picture a student in a fast-moving classroom or a parent at an IEP meeting. The most important moment may be an unexpected question, a discussion with classmates or a concern a family needs to raise. Access supports participation—not just listening to a presentation.",
    payoff: "Students, families and educators have a way into the conversation.",
    journey: [
      step("book", "Understand", "Follow the lesson, meeting, instructions and context."),
      step("message", "Participate", "Ask questions, share ideas, clarify and contribute."),
      step("education", "Connect learning", "Receive feedback and take part in decisions and next steps."),
    ],
    momentsTitle: "Support access across the learning experience",
    processTitle: "An interpreter matched to the educational environment.",
    finalHeadline: "Build access into the learning experience.",
  },
  business: {
    name: "Business & workplace ASL interpreting",
    headline: "Great ideas deserve to be understood.",
    subtitle: "ASL–English interpreting for interviews, onboarding, meetings, training and events, with communication access built into the way your organization works.",
    hero: image("business"),
    heroAlt: "An ASL interpreter supports communication during a meeting with a diverse office team.",
    situation: "Work doesn't stop while someone catches up.",
    story: "Imagine a project meeting where decisions change rapidly, jokes and side conversations happen, and teammates build on each other’s ideas. If access is planned only at the last minute, people may miss the chance to contribute when it counts.",
    payoff: "An accessible meeting creates room for everyone’s contribution.",
    journey: [
      step("briefcase", "Join the conversation", "Recruitment, introductions, onboarding and day-to-day meetings."),
      step("message", "Contribute in real time", "Follow discussions, share ideas, ask questions and clarify."),
      step("check", "Move forward together", "Understand decisions, action items and shared next steps."),
    ],
    momentsTitle: "Make communication part of your workplace plan",
    processTitle: "Access that fits the way your people work.",
    finalHeadline: "Make accessibility part of how you do business.",
  },
  community: {
    name: "Community ASL interpreting",
    headline: "Everyone should have a place in the conversation.",
    subtitle: "ASL–English interpreting for public programs, nonprofits, services, events and the everyday interactions that build stronger communities.",
    hero: image("community"),
    heroAlt: "A Deaf visitor communicates with a community resource coordinator through an ASL interpreter.",
    situation: "Being welcomed isn't the same as being included.",
    story: "Imagine someone attending a public workshop or visiting a local service desk. The information may be available—but can that person ask questions, respond, share feedback and make choices in the moment?",
    payoff: "A welcoming space becomes a space where people can participate.",
    journey: [
      step("community", "Show up", "A person attends an event or seeks a community service."),
      step("message", "Take part", "Meaningful questions, discussions, announcements and responses."),
      step("heart", "Stay connected", "Understand resources, opportunities and next steps."),
    ],
    momentsTitle: "Access in the places where life happens",
    processTitle: "Coordinate access around real participation.",
    finalHeadline: "Make your next community gathering welcoming and accessible.",
  },
};

// Curated published articles. The component resolves these against the live
// publication gate, so draft or unavailable content is never promoted.
export const settingInsights = {
  medical: [
    "7-mistakes-sign-language-services-healthcare",
    "vri-vs-in-person-asl-interpreting-healthcare",
    "mental-health-interpreting-crisis-counseling-behavioral-health",
  ],
  educational: [
    "summer-school-accessibility-professional-asl-support",
    "team-interpreting-deaf-interpreters-when-two-professionals-are-needed",
    "no-access-without-sign-language-year-round-commitment",
  ],
  business: [
    "asl-access-workplace-employer-accommodations",
    "ndeam-2026-communication-access-deaf-employees",
    "ongoing-interpreting-partner-beyond-one-off-bookings",
  ],
  community: [
    "deaf-fest-2026-community-connection-accessibility",
    "deaf-awareness-month-florida-community-events-access-wins",
    "emergency-communication-access-deaf-floridians-storm-planning",
  ],
};
const settingRemotePhoto = {
  medical: { alt: "A clinician and patient communicate with a remote ASL interpreter on a tablet in a clinical setting.", caption: "A healthcare visit with remote interpreting, when the clinical environment and patient needs support it." },
  educational: { alt: "A parent and teacher take part in a school meeting with a remote ASL interpreter on screen.", caption: "A virtual family–school meeting with appropriate interpreter visibility." },
  business: { alt: "Coworkers take part in a hybrid workplace meeting with a remote ASL interpreter on a display.", caption: "Remote interpreting for a workplace meeting or training session." },
  community: { alt: "A visitor and community resource coordinator consult a remote ASL interpreter on a tablet at a library or resource center.", caption: "Remote communication access at a community resource desk." },
};

export const settingStories = Object.fromEntries(Object.entries(marketingSettings).map(([id, base]) => {
  const info = settingPages[id];
  return [id, {
    ...base,
    cta: "Request an interpreter",
    moments: info.moments,
    process: info.supports.map((item, i) => ({ ...item, icon: ["clipboard","people","check"][i] })),
    modality: { ...info.mode, photo: image(id + "-remote"), ...settingRemotePhoto[id] },
    insights: settingInsights[id],
    faqs: [...info.faqs, question("What information should I share when requesting services?", info.prep.map(item => item.title + ": " + item.text).join(" "))],
    related: [...Object.entries(marketingSettings).filter(([key]) => key !== id).map(([key, entry]) => link(entry.name, "/settings/" + key, "Explore this setting"))],
  }];
}));

export const nationwideStory = {
  ...serviceStories["video-remote-interpreting"],
  name: "Nationwide video remote interpreting",
  headline: "Accessible conversations, wherever you meet.",
  subtitle: "MLS coordinates video remote ASL–English interpreting across the United States for suitable virtual meetings, telehealth, training and appointments.",
  situation: "Your team can be in different places without leaving anyone out.",
  story: "When people meet across cities and time zones, preparing the technology, interpretation and meeting layout in advance matters. A remote interpreter can support the conversation when video, audio, privacy and the participant’s needs align.",
  payoff: "Location becomes less of a barrier when the communication setup works.",
  cta: "Request nationwide VRI",
  related: [link("In-person interpreting", "/services/in-person-interpreting", "When physical presence matters"), link("Video remote interpreting", "/services/video-remote-interpreting", "The remote interpreting experience"), link("Find the right service", "/services#service-finder", "Guidance for your situation")],
  finalHeadline: "Plan accessible remote communication across locations.",
};
const places = {
  orlando: ["Orlando", "Orlando and nearby Central Florida communities"],
  ocala: ["Ocala", "Ocala, Marion County and nearby communities"],
  "central-florida": ["Central Florida", "Central Florida, including Orlando and the Ocala area"],
};
export const locationStories = Object.fromEntries(Object.entries(places).map(([id,[place,area]]) => [id,{
  ...serviceStories["in-person-interpreting"],
  name: "ASL interpreting in " + place,
  headline: "Bring accessible communication closer to home.",
  subtitle: "MLS coordinates professional ASL–English interpreting for organizations in " + area + ", subject to interpreter availability and assignment fit.",
  hero: image("in-person"),
  heroAlt: "A face-to-face interpreting session in a professional setting.",
  cta: "Request services in " + place,
  situation: "Every local interaction is a chance to make access matter.",
  story: "From a healthcare appointment to a workplace meeting or community event, participants need to understand and be understood. We review the actual setting, communication preferences, preparation and interpreter availability rather than treating every request the same.",
  payoff: "A service plan matched to the people, place and conversation.",
  finalHeadline: "Discuss your communication needs in " + place + ".",
}]));
