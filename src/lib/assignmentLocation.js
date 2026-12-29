export const EMPTY_ASSIGNMENT_LOCATION = {
  assignmentAddress1: "", assignmentAddress2: "", assignmentCity: "",
  assignmentState: "", assignmentZip: "", assignmentCountry: "", virtualMeetingLink: "",
  assignmentLocationPlatform: "",
};

export const US_STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI".split(" ");
const addressFields = [
  ["assignmentAddress1", "Address 1"], ["assignmentAddress2", "Address 2"],
  ["assignmentCity", "City"], ["assignmentState", "State"], ["assignmentZip", "ZIP"],
  ["assignmentCountry", "Country"],
];
const clean = value => String(value ?? "").replace(/[\r\n]+/g, " ").trim();

export function assignmentLocationMode(service) {
  return service === "In-Person Interpreting" ? "address" : service === "Video Remote Interpreting" ? "virtual" : service ? "other" : "";
}

export function locationFields(service) {
  switch (assignmentLocationMode(service)) {
    case "address": return [
      {name:"assignmentAddress1", label:"Address 1", required:true, placeholder:"Street address", autoComplete:"address-line1"},
      {name:"assignmentAddress2", label:"Address 2 (optional)", placeholder:"Suite, floor, room, etc.", autoComplete:"address-line2"},
      {name:"assignmentCity", label:"City", required:true, autoComplete:"address-level2"},
      {name:"assignmentState", label:"State", required:true, options:US_STATES, autoComplete:"address-level1"},
      {name:"assignmentZip", label:"ZIP", required:true, placeholder:"12345 or 12345-6789", autoComplete:"postal-code", inputMode:"numeric", maxLength:10},
      {name:"assignmentCountry", label:"Country", readOnly:true, value:"USA"},
    ];
    case "virtual": return [{name:"virtualMeetingLink", label:"Virtual meeting link (optional)", type:"url", placeholder:"https://… (Zoom, Teams, Webex, Google Meet)", help:"If the meeting link isn't ready yet, you can share it with MLS later."}];
    case "other": return [{name:"assignmentLocationPlatform", label:"Project delivery details", required:true, placeholder:"File-sharing or delivery details, if applicable"}];
    default: return [];
  }
}

export function locationServiceChange(current, service) {
  return assignmentLocationMode(current.serviceNeeded) !== assignmentLocationMode(service) ? EMPTY_ASSIGNMENT_LOCATION : {};
}

export function validMeetingLink(link) {
  try { const url = new URL(link); return /^https?:$/.test(url.protocol) && Boolean(url.hostname) && !url.username && !url.password; }
  catch { return false; }
}

export function assignmentLocationErrors(request) {
  const errors = {};
  const mode = assignmentLocationMode(request.serviceNeeded);
  if (mode === "address") {
    for (const [key,label] of addressFields) {
      if (key !== "assignmentAddress2" && key !== "assignmentCountry" && !clean(request[key])) errors[key] = label + " is required.";
    }
    if (clean(request.assignmentState) && !US_STATES.includes(clean(request.assignmentState))) errors.assignmentState = "Select a U.S. state or territory.";
    if (clean(request.assignmentZip) && !/^\d{5}(?:-\d{4})?$/.test(clean(request.assignmentZip))) errors.assignmentZip = "Enter a valid 5-digit ZIP or ZIP+4.";
  }
  if (mode === "virtual" && clean(request.virtualMeetingLink) && !validMeetingLink(clean(request.virtualMeetingLink))) errors.virtualMeetingLink = "Enter a valid meeting URL starting with https:// or http://.";
  if (mode === "other" && !clean(request.assignmentLocationPlatform)) errors.assignmentLocationPlatform = "Enter project delivery details.";
  return errors;
}

export function normalizedAssignmentLocation(request) {
  const result = {...EMPTY_ASSIGNMENT_LOCATION};
  const mode = assignmentLocationMode(request.serviceNeeded);
  if (mode === "address") {
    for (const [key] of addressFields) result[key] = clean(request[key]);
    result.assignmentCountry = "USA";
    result.assignmentLocationPlatform = addressFields.map(([key,label]) => label + ": " + result[key]).join("\n");
  } else if (mode === "virtual") {
    result.virtualMeetingLink = clean(request.virtualMeetingLink);
    result.assignmentLocationPlatform = result.virtualMeetingLink || "Meeting link to be provided";
  } else if (mode === "other") {
    result.assignmentLocationPlatform = clean(request.assignmentLocationPlatform);
  }
  return result;
}

export function locationReview(request) {
  const value = normalizedAssignmentLocation(request);
  switch (assignmentLocationMode(request.serviceNeeded)) {
    case "address": return [value.assignmentAddress1,value.assignmentAddress2,[value.assignmentCity,value.assignmentState,value.assignmentZip].filter(Boolean).join(" "), "USA"].filter(Boolean).join(", ");
    case "virtual": return value.virtualMeetingLink || "Meeting link to be provided";
    default: return value.assignmentLocationPlatform;
  }
}

export function hydrateAssignmentLocation(request = {}) {
  const result = {...EMPTY_ASSIGNMENT_LOCATION};
  const legacy = String(request.assignmentLocationPlatform || "");
  const mode = assignmentLocationMode(request.serviceNeeded);
  if (mode === "address") {
    const lines = Object.fromEntries(legacy.split(/\r?\n/).map(line => { const i = line.indexOf(": "); return [line.slice(0,i), line.slice(i+2)]; }).filter(([key]) => key));
    for (const [key,label] of addressFields) result[key] = request[key] || lines[label] || "";
    result.assignmentAddress1 ||= legacy && !lines["Address 1"] ? legacy.split(/\r?\n/)[0] : "";
    result.assignmentCountry = "USA";
  } else if (mode === "virtual") {
    result.virtualMeetingLink = request.virtualMeetingLink || (validMeetingLink(legacy) ? legacy : "");
  } else result.assignmentLocationPlatform = legacy;
  return result;
}
