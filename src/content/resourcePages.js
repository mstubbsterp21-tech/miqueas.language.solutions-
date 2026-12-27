// Original MLS editorial resources, informed by published MLS policies,
// RID's practice papers (including the 2024 Deaf Interpreter P3), ADA guidance
// and NAIE educational guidelines. These are general guides, not legal advice.
const C = "/clients";
const D = "/deaf-and-hard-of-hearing";
const request = "/contact#request-form";
const meeting = "/contact#info-session";
const policy = "/policies/clients";
const consumerPolicy = "/policies/consumers";
const service = "/service-stories/";
const photo = (name, alt) => ({ src: service + name + ".webp", alt });
const newPhoto = (name, alt) => ({ src: "/resource-stories/" + name + ".webp", alt });
const action = (label, to) => ({ label, to });
const item = (icon, title, text, href) => ({ icon, title, text, href });
const section = (title, intro, type, items, image) => ({ title, intro, type, items, image });
const q = (question, answer) => ({ question, answer });
const link = (title, href, copy) => ({ title, href, copy });
const source = (title, href, description, category) => ({ title, href, description, category });

export const resources = {
  ada: source("ADA — Effective Communication", "https://www.ada.gov/resources/effective-communication/", "U.S. Department of Justice guidance on communication access and appropriate aids and services.", "Rights & advocacy"),
  adaHelp: source("ADA Information Line & support", "https://www.ada.gov/help/", "Official information about rights and responsibilities, including accessible ways to contact the ADA Information Line.", "Rights & advocacy"),
  adaComplaint: source("ADA — File a Complaint", "https://www.ada.gov/file-a-complaint/", "Find the appropriate federal agency and reporting process for an accessibility concern.", "Rights & advocacy"),
  nad: source("National Association of the Deaf (NAD)", "https://nad.org/what-we-do/", "Deaf-led advocacy, civil and language rights, education and guidance on accessing support.", "Rights & advocacy"),
  rid: source("Registry of Interpreters for the Deaf (RID)", "https://rid.org/resources/", "Professional resources, Standard Practice Papers and position statements about interpreting.", "Interpreting & education"),
  ethics: source("RID — Ethics & professional conduct", "https://rid.org/programs/ethics/", "The NAD–RID Code of Professional Conduct, practice papers and information about the ethical practices process.", "Interpreting & education"),
  di: source("RID — Deaf Interpreter Professional Practice Paper", "https://rid.org/wp-content/uploads/2025/01/RID-PPP-Deaf-Interpreter.pdf", "Explore the scope and contributions of Deaf interpreters and Deaf–hearing interpreter teams (PDF).", "Interpreting & education"),
  naie: source("National Association of Interpreters in Education (NAIE)", "https://naiedu.org/", "Educational interpreting resources for families, school teams and professionals.", "Interpreting & education"),
  naieGuide: source("NAIE — Educational interpreting guidelines", "https://naiedu.org/resource-center/guidelines/", "A practical professional framework for planning student-centered educational interpreting.", "Interpreting & education"),
  idea: source("U.S. Department of Education — IDEA", "https://www.ed.gov/laws-and-policy/individuals-disabilities/individuals-disabilities-education-act-idea", "Information for students, families and schools about special education and related services.", "Rights & advocacy"),
  eeoc: source("EEOC — Hearing Disabilities at Work", "https://www.eeoc.gov/laws/guidance/hearing-disabilities-workplace-and-americans-disabilities-act", "Guidance on accommodation and hearing-related disability rights in employment.", "Rights & advocacy"),
  hlaa: source("Hearing Loss Association of America (HLAA)", "https://www.hearingloss.org/resources/communication-tips/", "Communication strategies, resources and practical guidance for people with hearing loss.", "Community & connection"),
  hlaaPlan: source("HLAA — Healthcare Communication Access Plan", "https://www.hearingloss.org/resources/health-care-communication-access-plan/", "A practical plan for sharing communication preferences with healthcare teams.", "Community & connection"),
  flDeafBlind: source("Florida DeafBlind Association", "https://www.fldeafblind.org/resources.html", "Florida-based DeafBlind community resources, independent living and access support.", "Florida resources"),
  florida: source("Florida Coordinating Council for the Deaf and Hard of Hearing", "https://www.floridahealth.gov/about-us/boards-councils-and-committees/fccdhh/", "Statewide information and referrals for Deaf, DeafBlind, hard-of-hearing and late-deafened Floridians.", "Florida resources"),
  floridaDirectory: source("Florida Department of Health — Resource Directory", "https://www.floridahealth.gov/individual-family-health/disability-rehabilitation/general-information/", "Connections to Florida advocacy groups, relay, rehabilitation and accessibility organizations.", "Florida resources"),
  hknc: source("Helen Keller National Center — DeafBlind learning", "https://learn.helenkeller.org/", "Learning resources for DeafBlind individuals, families and professionals.", "Community & connection"),
};
export const directoryResources = Object.values(resources);
const professionalSources = [resources.rid, resources.ethics, resources.naieGuide];
const rightsSources = [resources.ada, resources.nad, resources.eeoc, resources.idea];
const clientLinks = [
  link("Booking & Preparation Guide", C + "/booking-guide", "Plan the details before the assignment."),
  link("Working with Interpreters", C + "/working-with-interpreters", "Create an environment where everyone can participate."),
  link("Pricing & Billing", C + "/pricing-billing", "Understand your quote and what happens when plans change."),
  link("Ongoing Partnerships", C + "/ongoing-partnerships", "Build reliable access into everyday operations."),
  link("Client Policies", policy, "Review MLS service and booking expectations."),
];
const communityLinks = [
  link("Know Your Rights", D + "/know-your-rights", "Find trusted sources for understanding communication access."),
  link("Requesting Communication Access", D + "/request-access", "Create an accommodation request that fits your situation."),
  link("Communication Options", D + "/communication-options", "Explore different ways to communicate."),
  link("Working with Your Interpreter", D + "/working-with-interpreters", "Make your preferences, comfort and participation count."),
  link("Community Resource Directory", D + "/resources", "Find organizations and practical tools beyond MLS."),
  link("Share Feedback", D + "/feedback", "Tell us what worked, what didn't and what you need."),
];

export const resourcePages = {
  [C]: {
    title: "Client Resources", headline: "Make access part of the plan.", intro: "Coordinating interpreting should feel straightforward. Find the tools you need to plan an assignment, work with interpreters and build a more accessible organization.",
    hero: newPhoto("client-planning", "An accessibility coordinator and interpreter review a meeting agenda in a modern office."),
    primary: action("Plan your next assignment", C + "/booking-guide"), secondary: action("Request services", request),
    hub: true, navigation: clientLinks,
    sections: [
      section("Start with the people, not just the booking.", "The best service plan begins with the people who will actually use the interpreting service.", "split", [
        item("users", "Ask about preferences", "Find out how the participant communicates, which format works and whether specialist support is needed."),
        item("calendar", "Plan the real interaction", "Include questions, transitions, informal conversations and preparation time—not just the formal agenda."),
        item("check", "Confirm before the day", "Clear staffing, rates, logistics and responsibilities help avoid last-minute confusion."),
      ], photo("business", "An interpreter supports a discussion with an office team.")),
      section("Learn from trusted guidance.", "Professional standards and public access resources help teams make informed choices.", "cards", [
        item("book", "ADA effective communication", "Official guidance on access for different communication needs.", resources.ada.href),
        item("shield", "RID practice standards", "Learn more about the professional role and expectations.", resources.rid.href),
        item("graduation", "Educational interpreting", "NAIE guidance for schools, families and education teams.", resources.naieGuide.href),
      ]),
    ],
    faqs: [
      q("Who should coordinate access when several departments are involved?", "Choose one point of contact to collect participant preferences, share schedule updates and coordinate the quote. Other departments can still provide preparation materials and setting-specific requirements."),
      q("Can MLS help me plan before I have a confirmed event date?", "Yes. An information session can help identify likely staffing, setting and preparation requirements. Final coverage and pricing depend on the completed request and written confirmation."),
      q("Should I reuse the same service plan for every participant?", "Not automatically. Communication preferences, the purpose of the interaction and the environment may change even when the same organization is requesting coverage."),
      q("Can we use a purchase order instead of our usual payment method?", "Discuss your organization's procurement requirements with MLS before confirming the assignment. Billing arrangements may need to be established in writing."),
      q("How should we plan for an event that includes both remote and in-person participants?", "Share the format of each session, microphone and camera setup, remote access links and participant preferences. MLS can review whether on-site, remote or coordinated team coverage is suitable."),
    ],
    related: [link("Explore our services", "/services", "Find the right service type."), link("MLS Insights", "/blog", "Practical perspectives on communication access.")],
  },
  [C + "/booking-guide"]: {
    title: "Booking & Preparation Guide", headline: "A better assignment starts before the appointment.", intro: "Plan the interaction, not just the date. A little preparation helps MLS match the interpreter to the people, language, setting and actual demands of the assignment.",
    hero: photo("in-person", "An in-person interpreter facilitates a professional appointment."),
    primary: action("Use the planning checklist", "#resource-tool"), secondary: action("Request an interpreter", request), tool: "booking",
    sections: [
      section("From request to confirmation.", "Submitting a request starts the conversation. It is not a confirmed booking.", "steps", [
        item("calendar", "Share the basics", "Provide date, time zone, duration, setting, location or platform, participant needs and a contact."),
        item("users", "Review assignment fit", "MLS considers qualifications, communication preferences, complexity, travel, platform access and whether a team or specialist is needed."),
        item("file", "Agree on the details", "Review the quote, required deposit if applicable, preparation needs and written confirmation before services begin."),
      ]),
      section("Plan for the real conversation.", "A classroom discussion, specialist appointment and convention session each have different demands.", "split", [
        item("file", "Materials before arrival", "Share relevant agendas, slides, terminology and approved materials 24–48 hours beforehand whenever possible."),
        item("eye", "Space and visibility", "Plan seating, lighting, sound and sightlines; if remote, test the actual device and meeting layout."),
        item("users", "More than one interpreter?", "A long, dense, specialized or multi-speaker assignment may need team or Deaf interpreter support."),
      ], photo("educational", "A teacher, student and interpreter work in an educational setting.")),
    ],
    faqs: [
      q("Should I include arrival and setup time in the request?", "Yes, when the interpreter needs access to a rehearsal, technology check or venue briefing. Tell MLS so the time can be included in the planned schedule and quote."),
      q("What if I do not know the participant’s preferred accommodation?", "Ask the person directly rather than making assumptions. Share what you know, and MLS can discuss the options before staffing is confirmed."),
      q("Can I request coverage for an event with multiple simultaneous sessions?", "Share each session's time, location and anticipated access needs. One interpreter cannot cover separate simultaneous conversations; MLS will review staffing accordingly."),
      q("Can a booking be moved to a different location or time?", "Contact MLS promptly. A change may affect staffing, travel costs, cancellation terms and availability, so wait for the updated confirmation."),
      q("What happens if my request is urgent?", "MLS will review short-notice availability and assignment requirements. Rush charges or prepayment may apply; urgent coverage is not guaranteed."),
    ],
    sources: professionalSources, related: [link("Pricing & Billing", C + "/pricing-billing", "Plan for costs and schedule changes."), link("Working with Interpreters", C + "/working-with-interpreters", "Prepare the environment.")],
  },
  [C + "/working-with-interpreters"]: {
    title: "Working with Interpreters", headline: "Good communication is a shared effort.", intro: "The interpreter supports the conversation. The people in it make the decisions, ask the questions and build the relationship.",
    hero: photo("business", "An ASL interpreter facilitates a workplace discussion."),
    primary: action("See the preparation guide", C + "/booking-guide"), secondary: action("Explore our services", "/services"),
    sections: [
      section("Make room for direct communication.", "Small adjustments create smoother, more natural interactions.", "cards", [
        item("message", "Talk to the person", "Address the participant directly, using normal first-person language. Avoid asking the interpreter to speak on someone else's behalf."),
        item("eye", "Keep sightlines open", "Seat participants where the interpreter and relevant visuals can be seen; leave flexibility for repositioning."),
        item("clock", "Leave space to respond", "Use clear speaker turns, allow interpretation to finish and pause when a participant needs clarification."),
      ]),
      section("Understand the professional role.", "Interpreting requires language expertise, judgment and appropriate boundaries.", "split", [
        item("shield", "Confidentiality and discretion", "Share relevant information securely. Do not ask an interpreter to recap private interactions to someone who was not part of them."),
        item("users", "Teams support quality", "A second interpreter may monitor the message, provide terminology support or take over as needed. Both are contributing even when one is not signing."),
        item("check", "Keep responsibilities clear", "The interpreter facilitates communication; clinicians, teachers, decision-makers and participants retain their own responsibilities."),
      ], photo("medical", "An interpreter supports direct dialogue between a patient and healthcare provider.")),
      section("When the communication is not working.", "", "steps", [
        item("message", "Pause", "Do not move on while a participant cannot follow the exchange."),
        item("settings", "Adjust", "Ask the participant what would help: a different position, a break, improved lighting or another approach."),
        item("phone", "Contact MLS", "If the concern continues, contact MLS to discuss changes to coverage or format."),
      ]),
    ],
    faqs: [
      q("Why is the interpreter sometimes a few seconds behind?", "Interpretation involves listening or watching, understanding meaning and expressing it in another language. Allow a moment for the complete thought to be conveyed."),
      q("What if the interpreter asks a speaker to clarify something?", "It is a normal way to resolve ambiguous information. Give the speaker a chance to clarify so the intended meaning can be accurately interpreted."),
      q("Can we ask the interpreter to summarize rather than interpret everything?", "Do not assume a shortened recap meets participants' needs. Discuss the communication goal and agreed role in advance; direct access to the actual discussion matters."),
      q("Is it appropriate to ask the interpreter to help with unrelated administrative tasks?", "No, unless a separate, appropriate arrangement has been agreed. Extra duties can distract from interpretation or create conflicts with professional responsibilities."),
      q("Can meeting software automatically record or summarize interpretation?", "MLS requires prior written consent for recording, reproduction, transcription and AI use of interpreted content. Raise the intended use before enabling these features."),
    ],
    sources: professionalSources, related: [link("Client Policies", policy, "Review professional and service expectations."), link("Communication Options", D + "/communication-options", "Understand different access approaches.")],
  },
  [C + "/pricing-billing"]: {
    title: "Pricing & Billing", headline: "Clear expectations. No unnecessary guesswork.", intro: "MLS prepares assignment-specific quotes. Understand what contributes to the cost, what is included in the confirmed service terms and how schedule changes can affect billing.",
    hero: photo("asl-english", "A professional reviews project materials and deliverables at a workstation."),
    primary: action("Request a customized quote", request), secondary: action("Review client policies", policy),
    pricing: true,
    sections: [
      section("What makes up your quote?", "", "cards", [
        item("clock", "Scheduled coverage", "Duration, number of interpreters, the assignment type and the applicable minimum determine the base service."),
        item("users", "Staffing and complexity", "Technical content, specialized qualifications, team interpreting or Deaf interpreter support may affect the quote."),
        item("map", "Travel and additional time", "Approved travel, preparation and other agreed expenses are considered where relevant."),
        item("calendar", "Notice and timing", "Rush, evening, weekend, holiday or other applicable differentials may affect the confirmed price."),
      ]),
      section("What you can expect after the service.", "", "steps", [
        item("check", "Review the quote", "Confirm the scope, applicable minimums, staffing, approved additions and any prepayment requirement."),
        item("clock", "Verify time", "MLS uses approved time records. Waiting, late starts, technical failures and participant unavailability may remain billable under our policies."),
        item("file", "Receive your invoice", "Invoices are due within 30 days unless otherwise agreed. Raise any questions in writing within the policy's stated dispute period."),
      ]),
    ],
    faqs: [
      q("Is the minimum charged per assignment or per interpreter?", "The minimum applies per assigned interpreter: two hours for in-person and one hour for VRI, unless different written terms apply."),
      q("How are multiple short appointments handled?", "Share the complete schedule and locations. MLS will review whether the appointments can be staffed as one arrangement or require separate bookings."),
      q("Will I be charged if a participant arrives late?", "Waiting time and late starts remain billable under MLS client policies. Notify MLS early if a delay affects the requested coverage."),
      q("Do travel charges automatically apply to all in-person requests?", "No. MLS makes reasonable efforts to arrange local coverage. Any required non-local travel expenses are reviewed and approved in writing before confirmation."),
      q("How are video translation projects different from hourly interpreting?", "Translation projects are quoted after reviewing the source, complexity, production, delivery format and revision scope. Ask for a project-specific quote."),
    ],
    sources: [resources.rid], related: [link("Client Policies", policy, "Full terms, including booking, cancellations and invoices."), link("Ongoing Partnerships", C + "/ongoing-partnerships", "Discuss recurring service needs.")],
  },
  [C + "/ongoing-partnerships"]: {
    title: "Ongoing Partnerships", headline: "Build communication access into the way you work.", intro: "For organizations that need more than one interpreting assignment, an ongoing relationship can make planning and coordination more consistent. Let's build a service arrangement around your actual needs.",
    hero: newPhoto("client-planning", "An accessibility coordinator reviews planning materials with an interpreting professional."),
    primary: action("Discuss a partnership", meeting), secondary: action("Request services", request),
    sections: [
      section("Access shouldn't start from scratch each time.", "", "split", [
        item("calendar", "Recurring schedules", "Plan regular classes, appointments, training, staff meetings and recurring events together rather than treating each as a surprise."),
        item("users", "Continuity and preferences", "Share participant communication preferences and interpreter continuity needs. MLS considers qualification and availability for each assignment."),
        item("file", "Clear operations", "Discuss authorized requesters, facility onboarding, billing contacts, communication and agreed cancellation terms."),
      ], photo("business-remote", "Coworkers participate in a hybrid meeting with a remote interpreter.")),
      section("Start with a service conversation.", "", "steps", [
        item("message", "Tell us about your organization", "Describe your locations, typical requests, communication needs and frequency."),
        item("settings", "Design the arrangement", "MLS reviews modality, availability, staffing, scheduling and administration; agree on scope and expectations."),
        item("check", "Review and adapt", "Share feedback as needs evolve so we can refine the approach together."),
      ]),
      section("Support across your organization.", "", "cards", [
        item("heart", "Healthcare", "Support recurring appointments, intake and care conversations.", "/settings/medical"),
        item("graduation", "Education", "Plan classroom, family and school communication.", "/settings/educational"),
        item("briefcase", "Business", "Build access into meetings, training and onboarding.", "/settings/business"),
        item("users", "Community", "Coordinate public programs and recurring events.", "/settings/community"),
      ]),
    ],
    faqs: [
      q("Do we need an ongoing agreement to book a single assignment?", "No. MLS can review individual requests. A recurring arrangement may make sense when your needs repeat or involve multiple departments."),
      q("Can several departments request services under one arrangement?", "Discuss authorized contacts, locations and billing procedures with MLS. Each request is still reviewed for appropriate staffing and confirmation."),
      q("Will the same interpreter be available every time?", "Continuity is a preference MLS considers when possible. Qualifications, availability, assignment demands and potential conflicts still matter."),
      q("Can an agreement include both in-person and remote services?", "Yes, we can discuss a mixture based on your communication needs and the suitability of each setting. A remote option is not assumed to be appropriate for every interaction."),
      q("Can we change the arrangement as our needs grow?", "Yes, discuss changes to locations, frequency, staffing or service scope. Updated service terms and availability must be confirmed."),
    ],
    sources: [resources.rid, resources.ada], related: [link("Booking & Preparation Guide", C + "/booking-guide", "Plan your day-to-day requests."), link("Client Policies", policy, "Understand the service relationship.")],
  },
  [D]: {
    title: "Community Resources", headline: "Your communication. Your choices.", intro: "For Deaf, DeafBlind, DeafDisabled, hard-of-hearing and late-deafened people. Explore practical access tools, learn about communication choices and find resources to support your own decisions.",
    hero: newPhoto("community-access", "Adults with diverse communication needs connect in a welcoming community space."),
    primary: action("Create an access request", D + "/request-access"), secondary: action("Explore resources", D + "/resources"),
    hub: true, navigation: communityLinks,
    sections: [
      section("Access begins with you.", "No one communication approach fits everyone. Your preferences deserve a place in the conversation.", "split", [
        item("message", "Choose how you communicate", "ASL, tactile or close-vision signing, captions, spoken communication or another method may work differently for each person."),
        item("users", "Share your preferences", "Tell MLS what works for you, whether you are booking services or someone else is arranging them."),
        item("heart", "Speak up when access breaks down", "You can ask to pause, request a change or share concerns directly with MLS."),
      ], photo("community", "A visitor communicates through an interpreter with a community resource coordinator.")),
      section("More than MLS.", "", "cards", [
        item("shield", "Know your rights", "Start with the ADA and NAD's advocacy resources.", D + "/know-your-rights"),
        item("book", "Find your community", "Explore DeafBlind, hard-of-hearing and Florida organizations.", D + "/resources"),
        item("message", "Tell us how we did", "Share feedback in a format that works for you.", D + "/feedback"),
      ]),
    ],
    faqs: [
      q("What if my preferred way of communicating changes from one setting to another?", "That is completely reasonable. You may prefer different support for a medical appointment, a work meeting or a casual conversation. Let the organization know what works in that particular situation."),
      q("Can I ask questions before an interpreter is assigned?", "Yes. Contact the organization arranging the service or MLS if MLS is coordinating the assignment. You can discuss language, visibility, interpreter preferences and other access considerations before the booking is confirmed."),
      q("What if the interpreter is someone I know personally?", "You can raise concerns about privacy, comfort or conflicts of interest with the organizer or MLS. Alternative staffing depends on availability and assignment requirements."),
      q("Can someone help me request access without speaking for me?", "Yes. A trusted person can help you write or send a request if you want that support, while keeping your communication choices and decisions at the center."),
      q("What if I need an access service MLS does not currently offer?", "The resource directory connects you with organizations that may help you explore other communication accommodations. MLS can discuss the scope of its services without guaranteeing a referral or coverage."),
    ],
    related: [link("Consumer Access Guide", consumerPolicy, "MLS policies on preferences, feedback and confidentiality."), link("MLS Insights", "/blog", "Stories and practical access guidance.")],
  },
  [D + "/know-your-rights"]: {
    title: "Know Your Rights", headline: "Being present is not the same as having access.", intro: "Communication access looks different in different places. Learn where to find trusted information and how to start a conversation about what you need. This general resource is not legal advice.",
    hero: photo("community", "A Deaf visitor communicates with a community service professional through an interpreter."),
    primary: action("Create an access request", D + "/request-access"), secondary: action("Explore advocacy resources", D + "/resources"),
    sections: [
      section("Find information for your situation.", "The organization, setting and type of interaction matter. Start with the guidance that fits your situation.", "cards", [
        item("heart", "Healthcare and public services", "The Department of Justice explains effective communication for state and local government services and businesses serving the public.", resources.ada.href),
        item("briefcase", "Hiring and employment", "The EEOC provides guidance on requesting workplace accommodations and understanding disability discrimination.", resources.eeoc.href),
        item("graduation", "School and education", "IDEA information and NAIE guidance can help families and school teams understand education-specific access questions.", resources.idea.href),
        item("shield", "Advocacy and next steps", "NAD offers information about civil rights, language access and places to find additional guidance.", resources.nad.href),
      ]),
      section("If access isn't working.", "", "steps", [
        item("message", "Explain what needs to change", "Describe the barrier and your preferred communication option. Ask who coordinates accessibility."),
        item("file", "Keep a record", "Save dates, correspondence and responses if you need to follow up. Avoid sharing more private information than necessary."),
        item("arrow", "Find the right support", "Contact the organization's access contact or an appropriate advocacy or government resource. Complaint options vary by setting."),
      ]),
    ],
    faqs: [
      q("Does the same access option work for every Deaf or hard-of-hearing person?", "No. Effective access depends on the person, the interaction and the communication method that works for them."),
      q("What if a business offers written notes when I need an interpreter?", "Explain what makes written communication insufficient for the interaction and communicate your preferred option. The ADA's effective communication guidance explains relevant considerations."),
      q("Where can I ask about access at work?", "Start with the employer's accommodation or HR contact. The EEOC's hearing-disability guidance explains workplace situations and available complaint channels."),
      q("Can MLS determine whether a specific organization violated the law?", "No. MLS can discuss interpreting and access planning, but does not provide legal advice or determine legal liability. Consult official guidance or an appropriate advocate or attorney."),
      q("What if I need to file a complaint outside MLS?", "ADA.gov provides a directory of complaint channels for different settings. NAD and state advocacy organizations can also help you identify resources."),
    ],
    sources: [...rightsSources, resources.adaComplaint, resources.adaHelp], related: [link("Requesting Communication Access", D + "/request-access", "Make your needs clear in writing or another preferred format."), link("Resource Directory", D + "/resources", "Find additional organizations.")],
  },
  [D + "/request-access"]: {
    title: "Requesting Communication Access", headline: "Ask for the access that works for you.", intro: "Your needs are your own. Use a customizable message to explain how you communicate and what would help you participate. Send it to the organization arranging the appointment, meeting or event.",
    hero: photo("medical-remote", "A patient and clinician use a video interpreter during a healthcare visit."),
    primary: action("Build your request", "#resource-tool"), secondary: action("Explore communication options", D + "/communication-options"), tool: "access",
    sections: [
      section("Make your request specific.", "", "steps", [
        item("calendar", "Name the interaction", "Include the appointment, activity, date or timeframe and a point of contact if known."),
        item("message", "Describe what works", "Tell the organizer your preferred communication method and any practical needs, without feeling pressured to share private details."),
        item("check", "Ask for confirmation", "Request the arrangement in writing, including the modality, timing and who to contact if access changes."),
      ]),
      section("You can adapt your request.", "An access request is a conversation, not a one-size-fits-all letter.", "split", [
        item("users", "Interpreter preferences", "You may request a specific interpreter, continuity, a Deaf interpreter or an alternative to someone assigned."),
        item("eye", "Visual or tactile access", "Describe close-vision, tactile, positioning, lighting or other access needs that make communication effective."),
        item("video", "Remote or in-person", "Explain why an in-person or remote format works—or doesn't work—for your situation."),
      ], photo("community-remote", "A person communicates with a remote interpreter at a community resource center.")),
    ],
    faqs: [
      q("Does the template send my information to MLS?", "No. It creates a message in your browser. Copy it and send it to the organization you choose. Nothing is submitted from the template."),
      q("Do I need to write a long explanation of my disability?", "Focus on your communication needs and the interaction. You can ask the organizer what information is necessary for the particular request."),
      q("What if the organization says it already booked VRI?", "Explain whether VRI meets your needs. If there is a barrier, describe it and ask to discuss an effective alternative."),
      q("Can I change my preference after an interpreter has been assigned?", "Yes, contact the organizer and MLS as soon as you can. MLS considers preferences, qualifications and availability before confirming a change."),
      q("Can I use this tool to book an MLS interpreter?", "The tool drafts a request for communication access. To book MLS services, use our separate service request form or contact MLS."),
    ],
    sources: [resources.ada, resources.nad, resources.hlaaPlan], related: [link("Know Your Rights", D + "/know-your-rights", "Find setting-specific guidance."), link("Share Feedback", D + "/feedback", "Tell MLS about an access issue.")],
  },
  [D + "/communication-options"]: {
    title: "Communication Options", headline: "Access has more than one form.", intro: "Whether you sign, use speech, read captions or communicate through touch, the right approach is the one that supports your participation. These are options to discuss, not a list of services all offered by MLS.",
    hero: photo("vri", "Participants communicate through a remote ASL interpreter during a video meeting."),
    primary: action("Build an access request", D + "/request-access"), secondary: action("Find community resources", D + "/resources"),
    sections: [
      section("Explore interpreting approaches.", "MLS coordinates ASL–English interpretation and translation; specialist language or tactile support is reviewed individually for availability and fit.", "cards", [
        item("hands", "ASL–English interpreting", "Live visual-language communication between ASL and English, in person or by an appropriate video setup.", "/services/in-person-interpreting"),
        item("users", "Deaf interpreter support", "A Deaf interpreter can bring additional linguistic and cultural expertise, independently or as part of a team depending on the assignment."),
        item("eye", "Close-vision and tactile access", "Some DeafBlind people use close-range visual signing, tactile signing, Protactile or another preferred approach. Ask the individual about their needs and discuss specialist coordination."),
        item("video", "Video remote interpreting", "Visual interpreting at a distance may work if the person, setting and technology support participation.", "/services/video-remote-interpreting"),
      ]),
      section("Other communication supports.", "These are useful options to discuss with your service provider; they are not advertised as MLS services.", "cards", [
        item("file", "CART and captions", "Real-time text, including professional captioning where needed, can support people who prefer written language."),
        item("ear", "Assistive listening", "Some people benefit from equipment that improves access to spoken sound, in conjunction with their own preferences."),
        item("message", "Oral or cued communication", "Some people use speechreading, oral transliteration or cued language; trained support may be appropriate."),
        item("file", "Accessible written or electronic materials", "Screen-reader-compatible documents, large print, Braille or other formats can make shared information accessible."),
      ]),
      section("DeafBlind communication is individual.", "", "split", [
        item("hands", "Ask about preferences", "Do not assume sight, hearing or tactile access needs from the identity alone."),
        item("users", "Plan the environment", "Lighting, seating, movement, tactile access and a co-navigator or support service provider may be important."),
        item("check", "Confirm specialist fit", "Ask about the actual communication approach and interpreter experience. Remote coverage may not meet tactile or other access needs."),
      ], newPhoto("community-access", "Adults connect in a welcoming community space.")),
    ],
    faqs: [
      q("Does every Deaf person use American Sign Language?", "No. People use different languages and communication approaches. Ask the person rather than assuming based on hearing status."),
      q("Is a Deaf interpreter only for people who are DeafBlind?", "No. Deaf interpreters work across a range of language, cultural and communication needs. Team composition depends on the interaction."),
      q("Is DeafBlind support the same as interpreting?", "Not necessarily. Co-navigation and support services can help someone access their surroundings, while interpreting focuses on communication between languages or people. Discuss the roles separately."),
      q("Can remote interpreting work for someone with low vision?", "Sometimes, but the actual screen, visual field, signing approach and participant preference matter. Tactile and other access needs may require in-person specialist support."),
      q("Can a person use more than one accommodation at an event?", "Yes, different moments and tasks may benefit from different supports. Discuss the person's preferences and how the options will work together."),
    ],
    sources: [resources.ada, resources.di, resources.rid, resources.hlaa, resources.flDeafBlind], related: [link("Working with Your Interpreter", D + "/working-with-interpreters", "Make your preferences known."), link("Resource Directory", D + "/resources", "Explore organizations beyond MLS.")],
  },
  [D + "/working-with-interpreters"]: {
    title: "Working with Your Interpreter", headline: "You're the person in the conversation.", intro: "You know what helps you communicate. An interpreter can support access without replacing your ideas, questions, choices or preferences.",
    hero: photo("educational-remote", "Participants in an education meeting communicate with a remote ASL interpreter."),
    primary: action("Share a preference or concern", D + "/feedback"), secondary: action("Explore communication options", D + "/communication-options"),
    sections: [
      section("Before the assignment.", "", "cards", [
        item("users", "Share preferences", "Tell MLS if you prefer a particular interpreter, need continuity, or would rather not work with someone."),
        item("eye", "Plan the setup", "Ask for a position, lighting, screen size, tactile approach or additional interpreter support that works for you."),
        item("lock", "Respect your privacy", "You can communicate comfort-related preferences confidentially. MLS reviews them with qualifications, conflicts and availability in mind."),
      ]),
      section("During the conversation.", "", "split", [
        item("message", "Take your turn", "Speak or sign to the person you are addressing. Ask your questions and make your own decisions."),
        item("clock", "Pause when needed", "Ask the speaker or interpreter to pause if the message is unclear or the pace makes it difficult to participate."),
        item("check", "Say what is not working", "If access is still ineffective after an adjustment, contact MLS. Your concern matters even when someone else booked the service."),
      ], photo("in-person", "An in-person interpreter supports a two-way consultation.")),
      section("After the assignment.", "", "cards", [
        item("heart", "Share what helped", "Positive feedback can help MLS learn which approaches support you."),
        item("message", "Raise a concern", "You can report a concern about language, visibility, interpreter fit or professional boundaries.", D + "/feedback"),
        item("shield", "Review consumer preferences", "MLS considers your preferences and protects feedback information according to its policies.", consumerPolicy),
      ]),
    ],
    faqs: [
      q("Can I ask for a Deaf interpreter or a team?", "Yes. Share your communication needs. MLS reviews the request, assignment fit and the availability of appropriately skilled interpreters."),
      q("What if a specific interpreter makes me uncomfortable?", "You may request that the person not be assigned. MLS considers these preferences confidentially and may ask for information necessary to resolve the concern."),
      q("Can I ask for a different position or a closer view during an assignment?", "Yes. Tell participants what helps you see, understand or communicate. An adjustment can make the interaction more accessible."),
      q("Who decides the outcome of my meeting?", "You and the other people involved do. The interpreter facilitates communication rather than making decisions, providing advice or speaking for you."),
      q("Do I need permission from the paying client to give MLS feedback?", "No. MLS considers consumer feedback directly even when someone else is paying for services. You can contact MLS about your experience."),
    ],
    sources: [resources.rid, resources.ethics, resources.di], related: [link("Consumer Access Guide", consumerPolicy, "MLS preferences and access policies."), link("Share Feedback", D + "/feedback", "Contact MLS directly.")],
  },
  [D + "/resources"]: {
    title: "Community Resource Directory", headline: "Find support beyond the next appointment.", intro: "Explore trusted organizations, practical tools and official information for Deaf, DeafBlind and hard-of-hearing people, families and the professionals who support access.",
    hero: newPhoto("community-access", "People of varied ages and communication preferences connect in a community setting."),
    primary: action("Explore the directory", "#resource-tool"), secondary: action("Know your rights", D + "/know-your-rights"), tool: "directory",
    sections: [
      section("Not sure where to start?", "", "cards", [
        item("shield", "Rights and advocacy", "Look to official public guidance or Deaf-led organizations when you need help understanding access rights."),
        item("users", "Community and connection", "Find peer support, practical communication tools and Florida-area organizations."),
        item("graduation", "Professional and educational resources", "Explore RID and NAIE guidance for interpreting, school teams and professional practice."),
      ]),
    ],
    faqs: [
      q("Where should I start if I am not sure which access law applies?", "Start with the ADA's official information service or NAD advocacy resources. They can help identify the relevant setting and where to find more specific information; the directory itself does not provide legal advice."),
      q("Are these organizations part of MLS?", "No. The directory links to independent public agencies, professional associations and community organizations. Their services, eligibility requirements and contact methods are their own."),
      q("Where can I learn more about DeafBlind communication access?", "Explore the Helen Keller National Center learning resources and Florida DeafBlind Association links. These offer starting points for learning and finding community support."),
      q("Which resources are most useful for a school team?", "NAIE provides practice guidance for educational interpreters and school teams, while IDEA resources help families and educators understand special education processes and related services."),
      q("What if a listed organization cannot address my concern?", "Ask whether they can refer you to an organization that serves your location or type of concern. For a specific MLS assignment, use our feedback page or contact us directly."),
    ],
    related: [link("Communication Options", D + "/communication-options", "Explore access approaches."), link("Requesting Communication Access", D + "/request-access", "Put your preferences into a message.")],
  },
  [D + "/feedback"]: {
    title: "Share Feedback", headline: "Your experience helps us improve.", intro: "Tell MLS what worked well, what could be better or what needs attention. Your feedback matters whether or not you were the person who booked the service.",
    hero: photo("community-remote", "A community resource consultation takes place with remote ASL interpreting."),
    primary: action("Prepare feedback", "#resource-tool"), secondary: action("Read our consumer policies", consumerPolicy), tool: "feedback",
    sections: [
      section("Choose the way that works for you.", "", "cards", [
        item("message", "Written feedback", "Create a short email draft below and review it before sending to MLS."),
        item("video", "ASL video or another format", "Contact MLS to arrange a secure and accessible method for sharing a video or another preferred format. You are not limited to written English."),
        item("lock", "Signed-in portal", "If you have an MLS account, you may also use the secure portal to contact MLS or provide feedback.", "/login"),
      ]),
      section("For a concern happening right now.", "", "split", [
        item("clock", "Pause the interaction", "If communication is ineffective, let participants know and ask for time to address the barrier."),
        item("phone", "Contact MLS directly", "Email or call MLS about the active assignment and explain what needs to change. Do not rely on a feedback draft alone for a time-sensitive issue."),
        item("shield", "Share only what is needed", "MLS treats feedback confidentially and prohibits retaliation for good-faith concerns. Avoid sending unnecessary sensitive records or publicly sharing videos."),
      ], photo("medical-remote", "An appointment relies on a visible video interpretation setup.")),
    ],
    faqs: [
      q("Can I share feedback if another organization paid for the interpreter?", "Yes. MLS values the experience of the people using interpreting services, regardless of who made the booking."),
      q("Do I need to submit feedback in English?", "No. Contact MLS for an appropriate ASL video or another accessible submission method. Avoid posting confidential recordings publicly."),
      q("Will the form send my message automatically?", "No. It builds a feedback email draft for you to review. Your email application opens when you choose to send it, and you decide whether to send it."),
      q("What if I want to talk about a particular interpreter privately?", "Contact MLS directly and provide only necessary assignment details. MLS reviews feedback under its confidentiality and quality-review policies."),
      q("How can I report a concern that is not about MLS?", "Use the resource directory for authoritative information and relevant complaint channels. MLS cannot resolve concerns about services it did not arrange."),
    ],
    sources: [resources.ethics, resources.nad, resources.adaComplaint], related: [link("Consumer Access Guide", consumerPolicy, "Review confidentiality and preference policies."), link("Resource Directory", D + "/resources", "Find support outside MLS.")],
  },
};
