import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cwd } from "node:process";
import { settingInsights } from "../src/content/serviceMarketing.js";
import { resourcePages, directoryResources } from "../src/content/resourcePages.js";
import { clientRateGuide, individualQuote, timeDifferentials, rushDifferentials, formatRate, formatTimeDifferential, formatRush } from "../src/content/clientRateGuide.js";
import { interpreterHub } from "../src/content/interpreterResources.js";
import { audienceFAQPages, audienceHubLinks, interpreterLanding } from "../src/content/sectionHubs.js";
import { clientPolicyFacts, cancellationTerms, bookingSteps, clientPolicySections, clientPolicyDisclaimer } from "../src/content/clientPolicies.js";
import { serviceFaqs } from "../src/content/serviceFaqs.js";

// This is the no-JavaScript version of the public marketing site, not a bot-only
// page. React replaces it with the interactive equivalent when it mounts.
// Its text and links are usable by visitors whose browsers do not run JS.
const serviceLinks = [
  ["/services/in-person-interpreting", "In-person ASL interpreting"],
  ["/services/video-remote-interpreting", "Video remote interpreting"],
  ["/services/english-asl-translation", "English to ASL video translation"],
  ["/services/asl-english-translation", "ASL to English translation"],
];
const areaLinks = [
  ["/locations/orlando", "Orlando"],
  ["/locations/ocala", "Ocala and Marion County"],
  ["/locations/central-florida", "Central Florida"],
  ["/services/video-remote-interpreting-nationwide", "Nationwide remote interpreting"],
];
const globalLinks = [
  ["/", "Home"], ["/services", "Services"], ["/about", "About MLS"],
  ["/clients", "Client resources"], ["/deaf-and-hard-of-hearing", "Community resources"], ["/blog", "Communication access blog"], ["/contact", "Request services"],
  ["/mentorship", "Mentorship Program"], ["/mentorship/mentor-profile", "ASL interpreter mentor profile"],
];

const specificCopy = {
  "/": [
    "Miqueas Language Solutions coordinates professional ASL-English interpreting and ASL video translation. Services include on-site interpreting for live settings, video remote interpreting for suitable online encounters, English-to-ASL video translation, and ASL-to-English translation.",
    "MLS works with healthcare, education, business, and community organizations. Each service request is reviewed for setting, participant needs, timing, preparation materials, and appropriate interpreter fit before confirming next steps.",
  ],
  "/services": [
    "Choose between live on-site interpreting, video remote interpreting, and recorded ASL translation. Different settings require different planning, technology, preparation, and service approaches.",
    "MLS coordinates local Florida assignments and remote interpreting throughout the United States, subject to interpreter availability and whether the communication needs can be effectively met through the requested modality.",
  ],
  "/services/in-person-interpreting": [
    "In-person ASL-English interpreting can support medical appointments, school meetings, legal consultations, workplace discussions, conferences, and community events where the interpreter's physical presence is important.",
    "MLS reviews participants, location, preparation needs, required qualifications, visibility, travel, and possible team interpreting before confirming on-site coverage.",
  ],
  "/services/video-remote-interpreting": [
    "Video Remote Interpreting, or VRI, connects participants and a qualified ASL-English interpreter through live video. It may suit telehealth, virtual meetings, distributed teams, and other remote conversations.",
    "Effective VRI requires a reliable connection, clear audio, adequate video quality, appropriate framing, and a communication environment that supports signed language. An in-person interpreter may be more appropriate for some encounters.",
  ],
  "/services/video-remote-interpreting-nationwide": [
    "MLS provides video remote ASL-English interpreting for virtual appointments, telehealth, team meetings, training, and other appropriate encounters throughout the United States.",
    "Each request is reviewed for interpreter availability, platform accessibility, participant needs, time zone, and preparation before confirming service.",
  ],
  "/services/english-asl-translation": [
    "English-to-ASL translation transforms scripts, documents, policies, educational information, and training materials into recorded American Sign Language video content.",
    "MLS reviews audience, terminology, source material, recording format, and any agreed revision steps so the final ASL communication is natural and appropriate for its purpose.",
  ],
  "/services/asl-english-translation": [
    "ASL-to-English translation converts signed video into English text, captions, summaries, transcripts, or other agreed written formats.",
    "A project begins with a review of the source material, intended audience, required terminology, confidentiality, format, and scope of quality review.",
  ],
  "/locations/orlando": [
    "MLS supports Orlando organizations arranging ASL-English interpreting for scheduled healthcare encounters, business meetings, training, education, conferences, and community events.",
    "Interpreting requests are reviewed for assignment fit, credentials, logistics, preparation, and availability in Orlando and nearby Central Florida communities.",
  ],
  "/locations/ocala": [
    "MLS provides ASL-English interpreting coordination for organizations in Ocala, Marion County, and surrounding Florida communities.",
    "Services may support appointments, consultations, workplace meetings, school activities, and planned community access, depending on interpreter availability and assignment requirements.",
  ],
  "/locations/central-florida": [
    "MLS coordinates professional ASL-English interpreting across Central Florida, including Orlando and Ocala-area requests.",
    "Coverage for healthcare, educational, business, legal, and community settings is reviewed based on availability, required credentials, location, and the communication needs of everyone involved.",
  ],
  "/about": [
    "Miqueas Language Solutions is an ASL-English interpreting and translation provider focused on preparation, thoughtful coordination, professional judgment, and meaningful communication access.",
  ],
  "/contact": [
    "Organizations can request ASL-English interpreting or video translation by sharing the setting, requested date and time, location or platform, expected duration, and relevant preparation information. MLS reviews the request and follows up with availability and next steps.",
  ],
};


const supplementalCopy = {
  "/": [
    "Planning communication access starts before the meeting or appointment. Details such as the subject matter, communication preferences, schedule, setting, and whether a team or Deaf Interpreter is appropriate all inform the assignment review. MLS works with requesters to clarify these details rather than treating every interpreting request as interchangeable.",
    "Organizations can explore service-specific information for in-person assignments, video remote interpreting, and recorded ASL translation. The site also provides service-area information, public policy guides, and articles about preparing effective access for Deaf, DeafBlind, and hard-of-hearing participants."
  ],
  "/services": [
    "Choosing the right service depends on whether communication is happening live or through pre-recorded materials. On-site interpreting supports shared physical environments, while VRI requires accessible technology and an encounter appropriate for remote delivery. Translation projects instead involve source materials, recording or transcription, review, and an agreed deliverable.",
    "Requesters should share the purpose of the communication, participant preferences, duration, language needs, and relevant materials. For complex or high-stakes settings, MLS may review whether specialized skills, team interpreting, or Deaf Interpreter involvement are needed before accepting an assignment."
  ],
  "/about": [
    "MLS approaches interpreting as more than assigning a person to a time slot. Effective service requires attention to setting, language, preparation, technology, and the choices of the people participating in the communication. An assignment is reviewed for a suitable interpreter fit before coverage is confirmed.",
    "The company coordinates both live ASL-English interpreting and translation projects involving ASL video or written English. Services are organized around access needs in healthcare, education, workplaces, and the community, including remote encounters when the format supports effective communication.",
    "To learn how that planning works in practice, review the service descriptions and client information before submitting a request. Interpreters interested in professional collaboration can also explore the interpreter resources and application pages."
  ],
  "/join-our-team": [
    "MLS welcomes inquiries from professional ASL-English interpreters and Deaf Interpreters who are interested in contract opportunities. Applicants should be prepared to share relevant experience, settings of practice, qualifications, and geographic or remote-service availability.",
    "Interpreter placement depends on each assignment's requirements rather than a one-size-fits-all roster. Credentials, language competencies, preparation, professional conduct, consumer preferences, and specialized experience may be considered before a potential assignment is offered.",
    "Joining an interpreter network does not guarantee assignments. The interpreter resources page provides additional context, and applicants can use the team application process to begin a conversation about whether the work is a good professional fit."
  ],
  "/clients": [
    "When requesting an interpreter, specify the date, time zone, expected duration, in-person location or online platform, and the purpose of the interaction. Include relevant communication preferences and any need for specialized qualifications, team interpreting, or Deaf Interpreter support.",
    "Preparation can include agendas, slides, vocabulary, participant roles, and instructions about sight lines, lighting, and sound. For video remote services, the platform, camera setup, and reliability of the connection matter as much as scheduling.",
    "Submitting a request begins an assignment review; it is not a guarantee of staffing. The service pages and public client policies explain more about coordination, expectations, and the steps toward confirmation."
  ],
  "/interpreters": [
    "Interpreter work calls for linguistic skill, ethical judgment, cultural responsiveness, and the ability to assess whether an assignment is within one's competencies. MLS considers professional preparation, service format, setting, and consumer needs when coordinating assignments.",
    "Interpreters can explore professional collaboration and potential contract opportunities through the MLS network. Information about qualifications, experience, availability, and relevant specialties helps determine whether an assignment is a suitable match.",
    "Review the interpreter community, team application, and interpreter policy pages for more about professional expectations and how to express interest in the network."
  ],
  "/deaf-and-hard-of-hearing": [
    "Communication access should reflect the preferences and actual language needs of the people participating. Deaf, DeafBlind, and hard-of-hearing individuals may use different signed, spoken, tactile, or other communication approaches, and a single service format will not fit every interaction.",
    "Consumers may have preferences regarding interpreter qualifications, language variety, interpreter teaming, placement, and whether remote video works for their situation. Those preferences are important information when services are planned.",
    "This site provides descriptions of interpreting and translation services, a way to contact MLS, and information about communication access expectations. Individuals can share access concerns or questions before an assignment is finalized."
  ],
  "/settings/medical": [
    "Medical encounters can involve complex terminology, informed decisions, sensitive information, and rapid changes in the conversation. Planning should consider the type of appointment, expected participants, patient communication preferences, and whether on-site interpreting or accessible video remote interpreting is appropriate.",
    "For VRI, the team should check video quality, audio, lighting, camera position, and whether the patient can comfortably see and engage with the interpreter. Some situations require on-site support, specialized skills, or a Deaf Interpreter.",
    "Requesting staff can provide appointment details and relevant terminology in advance, while keeping confidential information limited to what is necessary for effective service planning."
  ],
  "/settings/educational": [
    "Educational communication access can include classroom instruction, parent and teacher conferences, planning meetings, staff development, and school activities. These contexts differ in pace, terminology, interaction patterns, and the support needed for effective participation.",
    "Before requesting coverage, schools can describe the students or participants involved, communication preferences, the duration and format of the activity, and any relevant educational interpreting requirements. Preparation materials and the opportunity to coordinate with the educational team may be important.",
    "MLS reviews assignment requirements and interpreter qualifications rather than assuming that experience in one setting automatically transfers to every educational encounter."
  ],
  "/settings/business": [
    "Workplace communication access may be needed for job interviews, onboarding, team meetings, disciplinary discussions, trainings, presentations, and everyday collaboration. Each setting has different confidentiality, vocabulary, and participation requirements.",
    "Organizations should plan interpreting access early, clarify whether events are on-site or virtual, and share agendas or presentation materials when available. For longer, high-density, or multi-speaker events, interpreter team support may be appropriate.",
    "MLS reviews workplace assignment details to determine whether available interpreting resources are suitable for the participants and format."
  ],
  "/settings/community": [
    "Community interpreting may support social services, public programs, nonprofit events, local meetings, workshops, and other occasions where people need to participate in shared conversations. Clear access planning should account for the environment, number of participants, and nature of the interaction.",
    "Organizers can prepare by identifying sight lines, lighting, microphones, speaker positions, schedules, and materials that interpreters will need. Consumer preferences and any requests for specialized language access should be shared before confirming coverage.",
    "MLS can review on-site and suitable remote options based on available qualified interpreters and the setting's communication demands."
  ],
  "/services/english-asl-translation": [
    "A translation request can begin with public information, policy documents, training scripts, educational materials, or another approved English source. The project review considers the intended Deaf audience, purpose, clarity of the source text, specialized terminology, and preferred video format.",
    "English-to-ASL translation is not simply replacing one word with one sign. Decisions about organization, visual delivery, cultural and linguistic equivalence, and revisions help create understandable signed content. Final scope and production expectations should be agreed on before work begins."
  ],
  "/services/asl-english-translation": [
    "ASL-to-English translation involves interpreting the meaning of recorded signed material and producing an agreed English deliverable. This might be a transcript, summary, caption-ready text, or a document prepared for a defined audience and purpose.",
    "Project details should identify the source video's length, language variety, any specialist vocabulary, confidentiality requirements, output format, and review expectations. Complex material may require additional consultation or careful terminology verification."
  ],
  "/services/in-person-interpreting": [
    "Useful assignment details include the venue, expected duration, number and roles of participants, topic, anticipated pace, and information about sight lines and acoustics. The location should support safe and effective communication for everyone involved.",
    "Long meetings, specialized settings, or dense interactive discussions may require more than one interpreter or the involvement of a Deaf Interpreter. MLS considers these factors and consumer preferences when evaluating staffing rather than treating every hour of interpreting as identical."
  ],
  "/services/video-remote-interpreting": [
    "Remote interpreting is not automatically appropriate just because a video platform is available. Participants need a clear view of signing, functional audio for the interpreter, adequate lighting, privacy, and enough bandwidth for continuous visual communication.",
    "When participants cannot use the technology effectively, or when the setting calls for tactile communication or other specialized access, on-site arrangements may be more suitable. MLS evaluates the communication circumstances and platform before confirming VRI."
  ],
  "/services/video-remote-interpreting-nationwide": [
    "Nationwide requests should identify each participant's location and time zone, the online platform, the type of encounter, expected length, and any accessibility requirements. Virtual availability still depends on interpreter skills and whether remote delivery fits the situation.",
    "Preparation materials and a technical contact can help a remote session begin smoothly. If the platform does not provide stable audio and video, or if remote delivery would prevent effective participation, an alternative approach may be needed."
  ],
  "/locations/orlando": [
    "Orlando requests can involve healthcare facilities, educational institutions, corporate meetings, conferences, and community programs. Organizations should send the specific venue, schedule, accessibility requirements, and preparation information so the interpreting assignment can be evaluated.",
    "Coverage in Orlando and nearby communities depends on availability and appropriate qualifications. MLS may recommend team interpreting or specialized support based on complexity and duration."
  ],
  "/locations/ocala": [
    "Organizations in Ocala and Marion County may need interpreting for appointments, school meetings, public services, trainings, and community activities. Early requests help clarify location, duration, language preferences, and the qualifications relevant to the situation.",
    "MLS coordinates service according to interpreter availability and the practical needs of each encounter, including preparation and the possibility of additional interpreter support."
  ],
  "/locations/central-florida": [
    "Central Florida assignments can differ significantly between healthcare, school, workplace, and community settings. Requesters should identify the precise city and venue, the expected schedule, and whether a specialized interpreting background is necessary.",
    "Service coverage is reviewed case by case, including travel logistics, consumer preferences, preparation, and the availability of appropriately qualified interpreters."
  ],
  "/blog": [
    "The MLS communication access blog offers educational articles for organizations, interpreters, and community members. Topics include video remote interpreting, DeafBlind communication, healthcare and workplace access, emergency planning, and preparation for interpreted interactions.",
    "Browse the published articles below for practical considerations, common access barriers, and questions to raise when arranging interpreting services. Articles provide general information rather than replacing an individual assessment of communication needs."
  ],
  "/interpreter-community": [
    "Professional collaboration includes sharing resources, discussing work thoughtfully, reflecting on ethical practice, and staying engaged in ongoing learning. An effective interpreter community also respects the experiences and perspectives of Deaf consumers and colleagues.",
    "Explore MLS interpreter resources, the team application page, and current communication access articles for opportunities to learn and connect."
  ],
  "/contact": [
    "Requests are easier to evaluate when they include the setting, requested dates and times, participants' communication preferences, location or virtual platform, and materials that might require advance preparation.",
    "If the details are still being determined, explain what is known and what remains undecided. MLS can review the request and communicate next steps without assuming that submitting an inquiry guarantees an interpreter."
  ]
};

const settingLinks = [
  ["/settings/medical", "Medical and healthcare interpreting"],
  ["/settings/educational", "Educational interpreting"],
  ["/settings/business", "Workplace and business interpreting"],
  ["/settings/community", "Community interpreting"],
];
const audienceLinks = [
  ["/clients", "Information for organizations"],
  ["/deaf-and-hard-of-hearing", "Information for Deaf and hard-of-hearing consumers"],
  ["/interpreters", "Interpreter resources"],
  ["/join-our-team", "Join the interpreter network"],
];


const resourceDepthCopy = {
  "/clients": [
    "For reliable planning, designate a contact person who can answer questions about the event or appointment and communicate any schedule changes. Requests involving multiple participants, specialized subject matter, or a long duration may need extra coordination before the right staffing plan can be confirmed."
  ],
  "/contact": [
    "If an event includes multiple speakers, a presentation, sensitive subject matter, or a request for a Deaf Interpreter, include that detail in the initial message. It can help MLS identify possible preparation and staffing needs and avoid preventable follow-up delays."
  ],
  "/deaf-and-hard-of-hearing": [
    "A consumer's ability to participate independently matters throughout an interpreted interaction, not only at the initial request. Preferences may change depending on the subject, environment, technology, or available language options, so requesting organizations should be ready to revisit their access plan when needed."
  ],
  "/interpreter-community": [
    "Mentoring, skills development, and collegial consultation can support professional growth, provided that consumer confidentiality and professional boundaries are maintained. Interpreters can benefit from reflecting on assignment fit, language choices, ethical decisions, and the impact of their work on communication access.",
    "The broader interpreting profession also depends on continued engagement with Deaf communities and recognition that accessibility planning should center the communication needs and preferences of the people being served."
  ],
  "/interpreters": [
    "Assignment preparation may include reviewing terminology, clarifying the purpose of an interaction, coordinating with a team interpreter, and assessing whether the physical or virtual environment supports effective service. Maintaining appropriate boundaries and confidentiality is essential across service formats."
  ],
  "/join-our-team": [
    "Applicants can strengthen their introduction by describing the kinds of assignments they are equipped to accept, areas they are actively developing, and the accommodations or working conditions they may need to perform effectively. Honest self-assessment supports appropriate staffing and protects consumers."
  ],
  "/settings/medical": [
    "Healthcare teams should consider access throughout check-in, consent, consultations, instructions, and follow-up rather than assuming interpreting is needed only during the central medical conversation. Clear communication at every stage can affect how well participants understand and act on information."
  ],
  "/settings/educational": [
    "Educational interpreting needs can change across academic subjects, student age groups, meetings, and extracurricular activities. A thoughtful request identifies the specific setting and how the interpreter will interact with students, staff, and family members."
  ],
  "/settings/business": [
    "Communication planning should also address unscheduled questions and interactive portions of the workday, not solely formal presentations. A recurring meeting may require different preparation from a confidential human-resources conversation or a multi-day conference."
  ],
  "/settings/community": [
    "For events open to the public, organizers should make access information easy to find and offer a clear way to communicate individual requirements. Accessible announcements and realistic lead times can help participants make informed decisions about attending."
  ]
};


const publicPolicyCopy = {
  "/policies/consumers": [
    "MLS recognizes that the paying client is not always the person most affected by interpreting quality. MLS considers the communication access, dignity, preferences, and needs of Deaf, DeafBlind, Hard-of-Hearing, and hearing consumers in assignment planning and quality review.",
    "Consumers can share preferred communication modes, language preferences, specific interpreter requests, or requests not to use a particular interpreter. Requests for a Deaf Interpreter, onsite rather than video remote service, or tactile and protactile communication can also be considered.",
    "MLS makes reasonable efforts to honor those preferences while considering availability, qualifications, conflicts, safety, and effective access. The complete consumer policy explains how to share feedback and raise immediate access concerns, including confidentiality and no-retaliation protections."
  ],
  "/policies/interpreters": [
    "MLS expects interpreters and contractors to follow the NAD-RID Code of Professional Conduct, applicable professional standards, client-specific requirements, and MLS policies for every assignment accepted through MLS.",
    "Interpreter matching considers credentials, documented experience, setting, language and communication needs, modality, risk, consumer preferences, conflicts, team or Deaf Interpreter support, working conditions, and specialized requirements.",
    "Interpreters must review their qualifications and availability before accepting an assignment. The interpreter policy addresses onboarding, credential accuracy, scope of practice, accepted assignments, confidentiality, recording, AI restrictions, payment documentation, complaints, and roster status.",
    "The MLS independent contractor agreement, assignment confirmation, applicable law, and any stricter setting-specific requirements remain relevant to each accepted assignment."
  ],
  "/privacy": [
    "Miqueas Language Solutions LLC respects personal privacy. The Privacy Policy explains how information may be collected when people visit the website, submit an inquiry, request interpreting services, or express interest in joining the interpreter roster.",
    "The policy covers use, storage, sharing, retention, website analytics, cookies, third-party platforms, safeguards, and ways to raise privacy questions. MLS states that it does not sell personal information, though service providers and authorized participants may receive information reasonably necessary to operate the business or respond to a request.",
    "No online transmission or storage system can be guaranteed to be completely secure. Information-retention periods depend on operational, legal, business, and security needs. Read the full Privacy Policy on this page for the current terms and contact information."
  ],
  "/terms": [
    "This site is provided for informational and business inquiry purposes. Accessing it constitutes agreement to the published website terms, and visitors who do not agree should not use the site.",
    "Submitting an inquiry does not guarantee availability or booking. Interpreting services remain subject to scheduling, qualification, availability, and a separate agreement where required.",
    "Website text, branding, and other materials belong to Miqueas Language Solutions LLC and may not be reused without permission. The terms also address site-related liability, third-party links, and Florida governing law. Read the full terms displayed on this page."
  ],
  "/accessibility": [
    "Miqueas Language Solutions is committed to providing a website that is accessible to as many people as possible, including Deaf and hard-of-hearing individuals and others with communication needs.",
    "MLS works to maintain a readable and usable experience across devices and assistive technologies. Accessibility improvements include reviewing layout, contrast, navigation, and general usability, and the process is ongoing.",
    "If an individual has trouble accessing the site or its content, MLS encourages them to contact the company. MLS will make reasonable efforts to provide information or services in an accessible format and to address the difficulty."
  ],
  "/mentorship": [
    "MLS Mentoring offers virtual professional development for aspiring and practicing ASL/English interpreters. The six launch services are a free 20-minute discovery consultation, 30-, 60- or 90-minute individual mentoring, recorded performance analysis, a business development consultation, MLS Growth and MLS Elevate.",
    "Choose an Access, Standard or Sustainer rate according to your circumstances; all three tiers receive the same service quality. Individual mentoring starts at $45, recorded performance analysis at $80, and business consultations at $85. Paid standalone services are paid at booking.",
    "MLS Growth provides six biweekly sessions over 12 weeks, starting at $600. MLS Elevate provides twelve weekly sessions over 12 weeks, starting at $1,150. Structured programs require discovery and eligibility and fit review before enrollment, and offer flexible payment arrangements.",
    "Explore the interactive page for pricing, booking, financial assistance, mentoring scope, and information about your mentor. Mentoring is professional development, not a guarantee of certification or employment."
  ],
  "/mentorship/interest-form": [
    "Use the Mentorship Interest Form to express interest in MLS Growth or MLS Elevate. These structured virtual mentoring programs support aspiring and practicing ASL/English interpreters through goal-setting, reflection and individualized professional development.",
    "Tell MLS about your experience, learning priorities, availability, preferred program and payment arrangement. The information helps MLS determine whether the program fits your goals and the mentor’s available capacity. Submitting interest does not guarantee admission or obligate you to purchase services.",
    "Review the Mentorship page to compare the two programs, learn about sliding-scale rates and understand what is included. Standalone mentoring services do not require this application. You can also learn more about the mentor before expressing interest."
  ],
  "/mentorship/mentor-profile": [
    "Micah Stubbs is the founder of Miqueas Language Solutions and an ASL/English interpreter whose work spans educational, medical, community, cruise and video remote settings. He began interpreting professionally in 2019 and learned ASL directly from Deaf people through involvement in the Deaf community.",
    "His professional development includes attendance at the Community College of Baltimore County interpreter training program, an EIPA performance assessment score of 3.9, and passing the CASLI Generalist Knowledge Exam.",
    "His mentoring approach emphasizes reflection, constructive feedback, interpreting skill development, ethical judgment, and practical next steps. Visit the MLS Mentoring page for services, pricing, discovery consultations and structured enrollment."
  ]
};
const legalLinks = [
  ["/policies/clients", "Client policies"],
  ["/policies/consumers", "Consumer access policies"],
  ["/policies/interpreters", "Interpreter policies"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/accessibility", "Accessibility statement"],
];
const mentoringLinks = [
  ["/mentorship/mentor-profile", "Meet the ASL interpreter mentor"],
  ["/mentorship/interest-form", "Express interest in structured mentoring"],
];

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function links(items) {
  return "<ul>" + items.map(([url, label]) =>
    '<li><a href="' + escapeHtml(url) + '">' + escapeHtml(label) + "</a></li>"
  ).join("") + "</ul>";
}

function extraContent(path) {
  const paragraphs = [...(specificCopy[path] || []), ...(supplementalCopy[path] || []), ...(resourceDepthCopy[path] || []), ...(publicPolicyCopy[path] || [])];
  return paragraphs.map((text) => "<p>" + escapeHtml(text) + "</p>").join("");
}

function safeArticleHtml(value) {
  // The blog HTML is authored in this repository. Omit executable and
  // media elements in the lightweight HTML fallback; keep headings and text.
  return String(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<video\b[^>]*>[\s\S]*?<\/video>/gi, "")
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<h1\b([^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");
}

async function blogBody(slug) {
  const htmlPath = join(cwd(), "src", "content", "blog", slug + ".html");
  try {
    return safeArticleHtml(await readFile(htmlPath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  // Early articles were stored as inline String.raw HTML in blogPosts.js.
  // Keep these accessible without duplicating their content in a second file.
  const source = await readFile(join(cwd(), "src", "content", "blogPosts.js"), "utf8");
  const token = 'slug: "' + slug + '"';
  const from = source.indexOf(token);
  if (from < 0) return "";
  const nextPost = source.indexOf('\n  {\n    slug:', from + token.length);
  const post = source.slice(from, nextPost < 0 ? undefined : nextPost);
  const tick = String.fromCharCode(96);
  const marker = "html: String.raw" + tick;
  const offset = post.indexOf(marker);
  if (offset < 0) return "";
  const begin = offset + marker.length;
  const end = post.indexOf(tick, begin);
  return end < 0 ? "" : safeArticleHtml(post.slice(begin, end));
}

function articleDirectory(published, limit = 100) {
  const posts = published
    .filter(([path]) => path.startsWith("/blog/"))
    .sort((a, b) => (b[1].publishDate || "").localeCompare(a[1].publishDate || ""))
    .slice(0, limit);
  if (!posts.length) return "";
  const entries = posts.map(([url, article]) =>
    '<li><a href="' + escapeHtml(url) + '">' + escapeHtml(article.title.split("|")[0].trim()) + '</a>'
    + (article.description ? '<p>' + escapeHtml(article.description) + '</p>' : "") + "</li>"
  ).join("");
  return '<section><h2>' + (limit < 100 ? "Latest communication access articles" : "Published articles") + '</h2><ul>' + entries + '</ul></section>';
}

function resourceFallback(page, path) {
  const e = escapeHtml;
  const a = (href, name) => '<a href="' + e(href) + '">' + e(name) + '</a>';
  const lists = list => '<ul>' + list.map(({title, href, copy, description}) => '<li>' + a(href,title) + '<p>' + e(copy || description || "") + '</p></li>').join("") + '</ul>';
  const photo = image => '<img src="' + e(image.src) + '" alt="' + e(image.alt) + '" width="' + e(image.width || 1440) + '" height="' + e(image.height || 960) + '" style="width:100%;max-width:650px;height:auto;border-radius:12px" loading="lazy">';
  const actions = '<p>' + a(page.primary.to,page.primary.label) + ' · ' + a(page.secondary.to,page.secondary.label) + '</p>';
  const tools = {
    booking: '<h2>Assignment preparation checklist</h2><ul><li>Date, time, time zone and location or platform</li><li>Communication preferences, setting and participants</li><li>Preparation materials, team needs, technology and contact</li><li>Quote, cancellation terms and written confirmation</li></ul>' + a("/contact#request-form","Request services"),
    access: '<h2>Create your accommodation request</h2><p>Share your situation, date, preferred communication support and accessible contact method with the organization arranging the service. Ask them to confirm arrangements before the appointment or event.</p><p>Suggested message: Hello, I am requesting communication access for my upcoming [appointment or event]. My preferred communication support is [your preference]. Please confirm the arrangements or contact me directly in an accessible format to discuss alternatives. Thank you.</p>',
    feedback: '<h2>Prepare your feedback</h2><p>Contact MLS to share feedback in written English or arrange a secure way to share ASL video or another accessible format. Include only necessary assignment details.</p>' + a("mailto:m.stubbs@miqueaslanguagesolutions.com","Email MLS") + " · " + a("tel:+13213798010","Call MLS"),
    directory: '<h2>Explore the resource directory</h2>' + lists(directoryResources),
  };
  if (page.hub) return landingFallback(page, audienceHubLinks(path), path === "/clients" ? "client" : "community")
    + (page.related?.length ? '<section><h2>Keep exploring.</h2>' + lists(page.related.filter(link=>!audienceHubLinks(path).some(nav=>nav.href===link.href))) + '</section>' : "");
  return '<article><h1>' + e(page.headline) + '</h1><p>' + e(page.intro) + '</p>' + actions + photo(page.hero) + '</article>'
    + (page.navigation ? '<section><h2>Explore resources</h2>' + lists(page.navigation) + '</section>' : "")
    + (page.tool ? '<section id="resource-tool">' + tools[page.tool] + '</section>' : "")
    + (page.pricing ? '<section id="hourly-rates"><h2>Interpreting rates</h2><p>USD per hour, per interpreter. Rates depend on duration, complexity and staffing. Specialized or team assignments may exceed the ranges shown.</p><table style="width:100%;border-collapse:collapse;font-size:0.95rem"><thead><tr><th scope="col">Service</th><th scope="col">Remote</th><th scope="col">In person</th></tr></thead><tbody>' + clientRateGuide.map(r=>'<tr><th scope="row" style="text-align:left;padding:0.55rem;border-bottom:1px solid #cfc5bb">' + e(r.name) + '</th><td style="padding:0.55rem;border-bottom:1px solid #cfc5bb">' + e(formatRate(r.remote)) + '</td><td style="padding:0.55rem;border-bottom:1px solid #cfc5bb">' + e(formatRate(r.inPerson)) + '</td></tr>').join("") + '</tbody></table><p>A “From” rate is a starting point, not a fixed quote.</p><h3>Individually quoted services</h3><ul>' + individualQuote.map(name=>'<li>'+e(name)+'</li>').join("") + '</ul></section><section id="rate-estimator"><h2>Estimate your investment</h2><p>Enable JavaScript for the interactive estimator, or multiply the applicable base hourly rate by billable hours and the number of interpreters, then consider the additional charges below. Estimates are not binding quotes.</p>' + a("/contact#request-form","Request an itemized quote") + '</section><section><h2>Additional charges</h2><h3>By day or time</h3><ul>' + timeDifferentials.slice(1).map(t=>'<li>'+e(t.name)+': '+e(formatTimeDifferential(t))+' ('+e(t.detail)+')</li>').join("") + '</ul><h3>Short-notice booking</h3><ul>' + rushDifferentials.slice(1).map(r=>'<li>'+e(r.name)+': '+e(formatRush(r))+'</li>').join("") + '</ul><p>Day and time charges are per interpreter. The estimator models rush once on the base interpreting charge; the final written quote specifies applicable charges under the service agreement. Travel, preparation and any other approved fees are shown in the written quote; current IRS business mileage may apply.</p></section><section><h2>Minimum booking periods</h2><p>Standard minimums: two hours in person or one hour for VRI, per interpreter. The estimator plans for two hours, with a one-hour remote booking only if confirmed by MLS.</p><h2>When plans change</h2><p>More than 72 hours: 0%; 24–72 hours: 50%; less than 24 hours or no-show: 100%. Agreement minimum-charge and deposit terms still apply. Review confirmed terms and ' + a("/policies/clients","client policies") + '.</p></section>' : "")
    + page.sections.map(section => '<section><h2>' + e(section.title) + '</h2><p>' + e(section.intro) + '</p>' + (section.image ? photo(section.image) : "") + '<ul>' + section.items.map(item => '<li><h3>' + (item.href ? a(item.href,item.title) : e(item.title)) + '</h3><p>' + e(item.text) + '</p></li>').join("") + '</ul></section>').join("")
    + (page.sources?.length ? '<section><h2>Trusted resources</h2>' + lists(page.sources) + '</section>' : "")
    + (page.related?.length ? '<section><h2>Keep exploring.</h2>' + lists(page.related) + '</section>' : "")
    + '<p>Illustrative photography; not actual MLS clients or staff.</p>';
}

function landingFallback(page, items, variant) {
  const e = escapeHtml;
  return '<section class="mls-section-hero mls-section-hero--'+e(variant)+'"><div class="mls-section-hero-media"><img src="'+e(page.hero.src)+'" alt="'+e(page.hero.alt)+'" width="'+e(page.hero.width)+'" height="'+e(page.hero.height)+'" fetchpriority="high"></div><div class="mls-section-hero-inner"><div class="mls-section-hero-copy"><p class="mls-section-hero-title">'+e(page.title)+'</p><h1>'+e(page.headline)+'</h1><p class="mls-section-hero-intro">'+e(page.intro)+'</p><div class="mls-section-hero-actions"><a class="mls-section-primary" href="'+e(page.primary.to)+'">'+e(page.primary.label)+'</a><a class="mls-section-secondary" href="'+e(page.secondary.to)+'">'+e(page.secondary.label)+'</a></div></div></div></section><section><h2>Explore resources</h2><ul>'+items.map(item=>'<li><a href="'+e(item.href || item.to)+'">'+e(item.title)+'</a><p>'+e(item.copy || item.text)+'</p></li>').join("")+'</ul></section>';
}

function faqPageFallback(page) {
  return '<article><p><a href="'+escapeHtml(page.parent)+'">'+escapeHtml(resourcePages[page.parent].title)+'</a></p><h1>'+escapeHtml(page.headline)+'</h1><p>'+escapeHtml(page.intro)+'</p></article><section><h2>Explore resources</h2>'+links(resourcePages[page.parent].navigation.map(item=>[item.href,item.title]))+'</section>';
}

export async function staticFallbackForRoute(path, meta, published = []) {
  const title = meta.title.split("|")[0].trim();
  const description = meta.description || "";
  const isArticle = path.startsWith("/blog/");
  const article = isArticle ? await blogBody(path.slice("/blog/".length)) : "";
  const more = path === "/services" || path === "/blog" ? "" : extraContent(path);
  const headingTag = path === "/" ? "h2" : "h1";
  const homeHero = path === "/" ? '<section class="mls-v2-home mls-v2-hero"><div class="mls-v2-hero-media"><div class="mls-v2-hero-photo-motion"><img src="/home-hero.webp" srcset="/home-hero-mobile.webp 800w, /home-hero.webp 1448w" sizes="(max-width: 850px) 100vw, 64vw" alt="Participants communicating during a professional meeting with ASL interpreting" fetchpriority="high" class="mls-v2-hero-image"></div></div><div class="mls-v2-hero-scrim" aria-hidden="true"></div><div class="mls-v2-frame mls-v2-hero-grid"><div class="mls-v2-hero-copy"><p class="mls-v2-kicker">ASL / English interpreting &amp; translation</p><h1>Communication <em>that connects us.</em></h1><p class="mls-v2-hero-intro">Professional interpreting and translation that put Deaf and hard-of-hearing people, organizations and communities at the center.</p><div class="mls-v2-hero-buttons"><a href="/contact#request-form" class="mls-v2-primary">Request Services</a><a href="/services" class="mls-v2-secondary">Explore Services</a><a href="/clients/pricing-billing" class="mls-v2-secondary">Rates &amp; billing</a></div><div class="mls-v2-coverage"><span>In-person in Florida</span><span>Remote nationwide</span></div></div></div></section>' : "";
  const resourcePage = resourcePages[path];
  const clientPolicyFallback = () => '<article><h1>Client Policies: Before you book.</h1><p>Know what to expect when arranging interpreting or translation with MLS.</p><p><a href="/clients/pricing-billing">Explore rates &amp; estimate your budget</a></p><dl>' + clientPolicyFacts.map(f => '<dt>' + escapeHtml(f.label) + '</dt><dd>' + escapeHtml(f.value) + '</dd>').join("") + '</dl><h2 id="booking">How a booking works</h2><ol>' + bookingSteps.map(step => '<li><strong>' + escapeHtml(step.title) + '</strong><p>' + escapeHtml(step.text) + '</p></li>').join("") + '</ol>' + clientPolicySections.map(section => '<section id="' + escapeHtml(section.id) + '"><h2>' + escapeHtml(section.title) + '</h2>' + (section.id === "changes" ? '<ul>' + cancellationTerms.map(term => '<li>' + escapeHtml(term.notice) + ': ' + term.fee + '% of scheduled fees</li>').join("") + '</ul>' : "") + section.paragraphs.map(paragraph => '<p>' + escapeHtml(paragraph) + '</p>').join("") + '</section>').join("") + '<p>' + escapeHtml(clientPolicyDisclaimer) + '</p><p><a href="/contact#request-form">Request Services</a></p></article>';
  const interpreterFallback = () => '<article><p><a href="/interpreters">Interpreter Resources</a></p><h1>Interpreter Practice Guide</h1><p>Prepare for assignments, assess your readiness, set up for VRI and explore trusted professional guidance.</p><section><h2>From application to assignment</h2>' + interpreterHub.steps.map(item => '<h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.text) + '</p>').join("") + '</section><section><h2>What we value in practice</h2>' + interpreterHub.standards.map(item=>'<h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.text) + '</p>').join("") + '<p><a href="/policies/interpreters">Review interpreter policies</a></p></section><section><h2>Before you say yes.</h2><ul>' + interpreterHub.readiness.map(item=>'<li>' + escapeHtml(item) + '</li>').join("") + '</ul></section><section><h2>Set up for effective VRI</h2>' + interpreterHub.remote.map(item=>'<h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.text) + '</p>').join("") + '<p><a href="/interpreter_vri_technical_requirements.webp">Open the full VRI technical guide</a></p></section><section><h2>Trusted sources</h2>' + interpreterHub.sources.map(item=>'<h3><a href="' + escapeHtml(item.href) + '">' + escapeHtml(item.title) + '</a></h3><p>' + escapeHtml(item.description) + '</p>').join("") + '</section></article>';
  const sections = path === "/resources" ? '<section><h1>Resources</h1><p>Choose the resources that fit your communication access needs.</p>' + links([["/clients","Clients"],["/deaf-and-hard-of-hearing","Deaf, DeafBlind & Hard of Hearing"],["/interpreters","Interpreters"],["/clients/pricing-billing","Pricing & Billing"]]) + '</section>' : path === "/interpreters" ? landingFallback(interpreterLanding, interpreterLanding.links, "interpreter") : path === "/interpreters/practice-guide" ? interpreterFallback() : audienceFAQPages[path] ? faqPageFallback(audienceFAQPages[path]) : path === "/policies/clients" ? clientPolicyFallback() : resourcePage ? resourceFallback(resourcePage, path) : isArticle
    ? '<article><h1>' + escapeHtml(title) + '</h1><p>' + escapeHtml(description) + '</p>' + article + '</article>'
    : '<article><' + headingTag + '>' + escapeHtml(title) + '</' + headingTag + '>' + '<p>' + escapeHtml(description) + '</p>' + more + '</article>';

  const servicesSection = (path === "/" || path === "/services" || path.startsWith("/locations/"))
    ? '<section><h2>ASL interpreting and translation services</h2>' + links(serviceLinks) + '</section>'
    : "";
  const areaSection = (path === "/" || path === "/services")
    ? '<section><h2>Service areas</h2>' + links(areaLinks) + '</section>'
    : "";
  const settingsSection = (path === "/" || path === "/services" || path === "/blog" || path.startsWith("/services/"))
    ? '<section><h2>Interpreting by setting</h2>' + links(settingLinks) + "</section>" : "";
  const audiencesSection = (path === "/" || path === "/about" || path === "/services" || path === "/blog")
    ? '<section><h2>Resources and next steps</h2>' + links(audienceLinks) + "</section>" : "";
  const curatedSlugs = path.startsWith("/settings/") ? settingInsights[path.slice("/settings/".length)] : null;
  const publishedMap = new Map(published);
  const curatedLinks = (curatedSlugs || []).map(slug => {
    const url = "/blog/" + slug;
    const article = publishedMap.get(url);
    return article ? [url, article.title.split("|")[0].trim()] : null;
  }).filter(Boolean);
  const articlesSection = path === "/blog" ? articleDirectory(published) : path === "/" ? articleDirectory(published, 5) : curatedLinks.length ? '<section><h2>From MLS Insights</h2>' + links(curatedLinks) + '</section>' : "";
  const mentoringSection = (path === "/" || path === "/interpreter-community" || path === "/mentorship" || path === "/mentorship/mentor-profile" || path === "/mentorship/interest-form")
    ? '<section><h2>Interpreting mentorship</h2>' + links(mentoringLinks) + "</section>" : "";
  const faqs = path === "/interpreters/practice-guide" ? interpreterHub.faqs : audienceFAQPages[path]?.faqs || (!resourcePage?.hub ? resourcePage?.faqs : null) || (Object.hasOwn(serviceFaqs, path) ? serviceFaqs[path] : []);
  const faqSection = faqs.length ? '<section class="mls-static-faq" aria-labelledby="mls-story-faq"><h2 id="mls-story-faq">Good to know.</h2>' + faqs.map(({question, answer}) => '<details><summary>' + escapeHtml(question) + '</summary><p>' + escapeHtml(answer) + '</p></details>').join("") + '</section>' : "";
  const requestSection = resourcePage || audienceFAQPages[path] || path.startsWith("/interpreters") ? "" : path === "/contact"
    ? '<p>To request services, email <a href="mailto:m.stubbs@miqueaslanguagesolutions.com">m.stubbs@miqueaslanguagesolutions.com</a> or call <a href="tel:+13213798010">(321) 379-8010</a>.</p>'
    : '<p><a href="/contact">Request an interpreter or discuss a translation project</a></p>';

  return '<div class="mls-static-content" data-mls-seo-fallback="true">'
    +  '<header class="mls-v2-header"><div class="mls-static-header"><a href="/" aria-label="Miqueas Language Solutions home"><span class="mls-v2-header-logo"><img src="/logo.png" alt="Miqueas Language Solutions"></span></a><nav aria-label="Main navigation">' + links(globalLinks) + '</nav><div class="mls-static-actions"><a class="mls-v2-header-cta" href="/contact">Request Services</a><a class="mls-v2-header-login" href="/login">Login</a></div></div></header>'
    + '<main>' + homeHero + sections + servicesSection + areaSection + settingsSection + audiencesSection + mentoringSection + faqSection + articlesSection + requestSection + '</main>'
    + '<footer><p>Bridging Perspectives. Delivering Understanding.</p><nav aria-label="Legal and access information">' + links(legalLinks) + '</nav></footer></div>';
}

export const fallbackStyles =
  '<style id="mls-seo-fallback-css">'
  + '.mls-static-content{font:16px/1.65 system-ui,sans-serif;color:#202020;background:#fff}'
  + '.mls-static-header{display:flex;align-items:center;justify-content:space-between;gap:1.2rem;width:min(100%,82rem);margin:auto;padding:.6rem 1.5rem;min-height:6.5rem}'
  + '.mls-static-header nav ul{display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap;list-style:none;margin:0;padding:0}'
  + '.mls-static-header nav a{color:#fff8ef;font-weight:600;text-decoration:none;font-size:.95rem}'
  + '.mls-static-actions{display:grid;gap:.3rem;flex-shrink:0}'
  + '.mls-static-content main>article,.mls-static-content main>section:not(.mls-v2-hero):not(.mls-section-hero),.mls-static-content main>p,.mls-static-content footer{max-width:76rem;padding:1.5rem clamp(1rem,4vw,2.5rem);margin:auto}'
  + '.mls-static-content .mls-section-hero{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;min-height:28rem;background:#30201b;color:#fff9f2}.mls-static-content .mls-section-hero-media{position:absolute;inset:0;z-index:-1}.mls-static-content .mls-section-hero-media img{width:100%;height:100%;object-fit:cover}.mls-static-content .mls-section-hero-media:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(33,19,17,.96),rgba(33,19,17,.78) 44%,rgba(33,19,17,.15))}.mls-static-content .mls-section-hero-inner{width:min(100% - 3rem,1180px);margin:auto;padding:3rem 0}.mls-static-content .mls-section-hero-copy{max-width:35rem}.mls-static-content .mls-section-hero h1{font-size:clamp(2.4rem,5vw,4.6rem);color:#fff8f0;line-height:1.08}.mls-static-content .mls-section-hero-actions{display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.2rem}.mls-static-content .mls-section-hero-actions a{display:inline-block;color:#321b16;background:#f8e8d8;border-radius:.4rem;padding:.7rem 1rem;font-weight:700;text-decoration:none}@media(max-width:720px){.mls-static-content .mls-section-hero-inner{padding-top:12rem;padding-bottom:2rem}.mls-static-content .mls-section-hero-media:after{background:linear-gradient(180deg,transparent,rgba(33,19,17,.94) 60%)}}'
  + '.mls-static-content main>article h1{font-size:clamp(2rem,4vw,3.5rem);line-height:1.2}'
  + '.mls-static-content main>article h2,.mls-static-content main>section:not(.mls-v2-hero):not(.mls-section-hero) h2{font-size:1.4rem;line-height:1.3;margin-top:1.5rem}'
  + '.mls-static-content main>article a,.mls-static-content main>section:not(.mls-v2-hero):not(.mls-section-hero) a,.mls-static-content main>p a,.mls-static-content footer a{color:#721100;text-decoration:underline}'
  + '.mls-static-content main>article ul,.mls-static-content main>section:not(.mls-v2-hero):not(.mls-section-hero) ul,.mls-static-content footer ul{padding-left:1.5rem;list-style:disc}'
  + '@media(max-width:850px){.mls-static-header{flex-wrap:wrap;justify-content:space-between;min-height:0;padding:.5rem 1rem}.mls-static-header nav{order:3;flex-basis:100%}.mls-static-header nav ul{gap:.6rem 1rem;justify-content:center}.mls-static-actions{display:flex}.mls-static-actions a{font-size:.75rem}}'
  + '.mls-static-faq details{border-top:1px solid #d1c6bc}.mls-static-faq details:last-child{border-bottom:1px solid #d1c6bc}.mls-static-faq summary{cursor:pointer;font-weight:700;padding:1rem 0}.mls-static-faq details p{padding:0 .6rem 1rem 0;margin:0}'
  + '</style>';
