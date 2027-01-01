// Lightweight, deterministic guidance for the public service finder.
// This is preliminary guidance only. MLS confirms the final service plan.
export const SERVICE_OPTIONS = {
  "in-person-interpreting": {
    title: "In-Person Interpreting",
    requestValue: "In-Person Interpreting",
    description: "An interpreter joins an appointment, meeting, or event on site to support live communication.",
  },
  "video-remote-interpreting": {
    title: "Video Remote Interpreting (VRI)",
    requestValue: "Video Remote Interpreting",
    description: "An interpreter joins a live interaction by video when the platform and communication setup are appropriate.",
  },
  "english-asl-translation": {
    title: "English → ASL Video Translation",
    requestValue: "ASL Video Translation (English → ASL)",
    description: "Written or spoken English becomes a recorded ASL video that can be shared and reused.",
  },
  "asl-english-translation": {
    title: "ASL → English Translation",
    requestValue: "ASL Content Translation (ASL → English)",
    description: "Existing ASL video becomes an English transcript, captions, summary, or written translation.",
  },
};

const question = (id, title, help, options) => ({ id, title, help, options });

const GOAL = question("goal", "What do you need help with?", "Choose the option that best describes your needs.", [
  ["live", "Live interpreting", "A conversation, appointment, meeting or event"],
  ["english-asl", "English to ASL translation", "Create an ASL video from English content"],
  ["asl-english", "ASL to English translation", "Turn ASL video into English text or captions"],
  ["unsure", "I'm not sure", "Get personalized guidance from MLS"],
]);

const VENUE = question("venue", "How will people meet?", "", [
  ["in-person", "In person"],
  ["remote", "Online"],
  ["hybrid", "Hybrid", "In-person and online participants"],
  ["unsure", "Not decided yet"],
]);

const SETTING = question("setting", "What is the setting?", "", [
  ["medical", "Healthcare"],
  ["mental", "Mental health"],
  ["legal", "Legal or court"],
  ["education", "Education"],
  ["business", "Business or workplace"],
  ["event", "Conference or event"],
  ["community", "Community"],
  ["other", "Other / not sure"],
]);

const ACCESS = question("access", "Are additional communication supports needed?", "For example, DeafBlind access, tactile or PT (ProTactile) communication, a Deaf interpreter, or emerging language needs.", [
  ["no", "No, not that I know of"],
  ["yes", "Yes, additional support is needed"],
  ["unsure", "I'm not sure"],
]);

const TECH = question("tech", "Is the video setup accessible and reliable?", "Consider internet, audio, camera framing and whether signing can be seen clearly.", [
  ["yes", "Yes"],
  ["no", "No"],
  ["unsure", "I'm not sure"],
]);

export function resolveGoal(answers = {}) {
  return answers.goal === "unsure" ? (answers.material || "unsure") : answers.goal;
}

export function getServiceFinderQuestions(answers = {}) {
  const start = [GOAL];
  if (resolveGoal(answers) !== "live") return start;

  // Only ask questions that influence the recommendation or the request.
  start.push(VENUE, SETTING, ACCESS);
  if (answers.venue === "unsure") return start.slice(0, 3);
  if (["remote", "hybrid"].includes(answers.venue) && !["yes", "unsure"].includes(answers.access)) {
    start.push(TECH);
  }
  return start;
}

const settingToRequest = {
  medical: "Medical",
  mental: "Mental Health",
  legal: "Legal",
  business: "Business",
  event: "Platform / Conference",
  community: "General / Community",
};

export function getServiceFinderResult(answers = {}) {
  const goal = resolveGoal(answers);
  const review = (reason) => ({
    id: null,
    title: "Let’s find the right service together",
    description: "Your situation would benefit from a short, individualized review instead of an automatic recommendation.",
    reason,
    review: true,
    requestSetting: settingToRequest[answers.setting] || "",
  });
  if (goal === "unsure" || !goal) {
    return review("We can clarify whether live interpreting, video interpreting, or recorded translation will meet your needs.");
  }
  if (goal === "english-asl" || goal === "asl-english") {
    const id = goal === "english-asl" ? "english-asl-translation" : "asl-english-translation";
    return {
      id,
      ...SERVICE_OPTIONS[id],
      reason: goal === "english-asl"
        ? "You have English source material and need a recorded ASL deliverable, rather than a live conversation."
        : "You already have content in ASL and need a reusable English-language output.",
      note: answers.timing === "soon" ? "Mention your deadline in the request so MLS can review feasibility and turnaround." : "MLS will review your source material, preferred output, audience and deadline before quoting.",
      review: false,
      requestSetting: "",
    };
  }
  if (answers.venue === "unsure" || !answers.venue) {
    return review("The meeting format needs to be confirmed before we can recommend on-site or video interpreting.");
  }
  if (answers.access !== "no") {
    return review("MLS will help review communication preferences and additional supports before recommending a service or interpreter team.");
  }
  if (["remote", "hybrid"].includes(answers.venue) && answers.tech !== "yes") {
    return review("Remote interpreting should not be assumed appropriate without reliable, accessible video and audio; an alternative arrangement may be needed.");
  }
  const id = answers.venue === "remote" ? "video-remote-interpreting" : "in-person-interpreting";
  const specialized = ["medical", "mental", "legal", "event"].includes(answers.setting);
  return {
    id,
    ...SERVICE_OPTIONS[id],
    reason: id === "video-remote-interpreting"
      ? "The interaction is remote, and you've indicated that reliable video communication is available."
      : answers.venue === "hybrid"
        ? "A hybrid meeting needs coordinated visual access for participants in the room and online; on-site support is a sensible starting point."
        : "Participants are meeting face to face, so an on-site interpreter is the clearest starting point.",
    note: specialized
      ? "Because this is a specialized or higher-context setting, MLS will review qualifications, preparation, interpreter teaming, and whether the suggested modality is appropriate."
      : "MLS will confirm communication preferences, logistics, interpreter fit, and availability before booking.",
    review: false,
    requestSetting: settingToRequest[answers.setting] || "",
  };
}

export function serviceFinderRequestPath(result) {
  const params = new URLSearchParams();
  if (result?.id) params.set("service", SERVICE_OPTIONS[result.id].requestValue);
  if (result?.requestSetting) params.set("setting", result.requestSetting);
  return `/contact${params.toString() ? `?${params.toString()}` : ""}#request-form`;
}
