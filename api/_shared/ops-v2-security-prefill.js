import { normalizePT, stateCode } from "../../src/lib/profileTerms.js";
import crypto from "node:crypto";
import { publicProfile } from "./portal-boundary-policy.js";
import { validApplicationLink, normalizeProfileChoices } from "../../src/lib/interpreterNetworkOptions.js";
import { parsePortalCookies, trustedDeviceCutoff, TRUSTED_DEVICE_MAX_AGE } from "./portal-device-policy.js";
import { getGoogleWorkspaceAccessToken, sendGmailEmail } from "./gmail-oauth.js";
import { brandedPortalEmail } from "./branded-email.js";
import { sheetsReadonlyScope } from "./workspace-oauth-extension.js";

const spreadsheetId = process.env.INTERPRETER_NETWORK_SHEET_ID || "1iQa-CORVo3lsVBNW2H3xzJxyV1gbL5Wq5k-KAqXM1XE";
const deviceSecret = process.env.PORTAL_DEVICE_SECRET || process.env.CLERK_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "mls-device-security";
const trustedCookie = "mls_trusted_device";
const pendingCookie = "mls_device_pending";

function cookieMap(req) {
  return parsePortalCookies(req.headers.cookie);
}

function hash(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

function codeHash(userId, token, code) {
  return hash(`${deviceSecret}:${userId}:${token}:${code}`);
}

function appendCookie(res, value) {
  const current = res.getHeader("Set-Cookie");
  const values = Array.isArray(current) ? current : current ? [current] : [];
  res.setHeader("Set-Cookie", [...values, value]);
}

function secureCookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

function deviceLabel(req, supplied) {
  if (String(supplied || "").trim()) return String(supplied).trim().slice(0, 120);
  const agent = String(req.headers["user-agent"] || "New browser");
  if (/iphone|ipad/i.test(agent)) return "Apple mobile browser";
  if (/android/i.test(agent)) return "Android browser";
  if (/windows/i.test(agent)) return "Windows browser";
  if (/macintosh|mac os/i.test(agent)) return "Mac browser";
  return "Web browser";
}

export async function portalDeviceStatus(db, user, req) {
  const token = cookieMap(req)[trustedCookie];
  if (!token) return { status: 200, payload: { trusted: false, reason: "new_device" } };
  const deviceHash = hash(token);
  const result = await db.from("portal_trusted_devices").select("*").eq("clerk_user_id", user.id).eq("device_hash", deviceHash).is("revoked_at", null).gte("trusted_at", trustedDeviceCutoff()).maybeSingle();
  if (result.error) throw result.error;
  if (!result.data) return { status: 200, payload: { trusted: false, reason: "unrecognized_device" } };
  await db.from("portal_trusted_devices").update({ last_seen_at: new Date().toISOString() }).eq("clerk_user_id", user.id).eq("device_hash", deviceHash);
  return { status: 200, payload: { trusted: true, device: { label: result.data.device_label, trustedAt: result.data.trusted_at } } };
}

export async function beginPortalDeviceVerification(db, user, req, res, payload = {}) {
  const pendingToken = crypto.randomBytes(32).toString("base64url");
  const code = String(crypto.randomInt(100000, 1000000));
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
  await db.from("portal_device_challenges").delete().lt("expires_at", now.toISOString());
  const inserted = await db.from("portal_device_challenges").insert({
    clerk_user_id: user.id,
    pending_device_hash: hash(pendingToken),
    code_hash: codeHash(user.id, pendingToken, code),
    expires_at: expiresAt,
  });
  if (inserted.error) throw inserted.error;
  appendCookie(res, secureCookie(pendingCookie, pendingToken, 600));
  const copy = brandedPortalEmail({
    heading: "Verify this MLS Portal sign-in",
    intro: "Enter the verification code below in MLS Portal. It expires in 10 minutes.",
    bodyText: code,
    buttonLabel: "Return to MLS Portal",
    buttonUrl: "https://miqueaslanguagesolutions.com/portal",
    footerNote: "If you did not attempt to sign in, do not share this code and contact Miqueas Language Solutions.",
  });
  const delivery = await sendGmailEmail(db, {
    to: user.email,
    subject: "Verify your new MLS Portal sign-in",
    ...copy,
  });
  if (!delivery.sent) return { status: 503, payload: { error: delivery.error || "The verification email could not be sent." } };
  return { status: 200, payload: { sent: true, expiresAt, emailHint: user.email.replace(/^(.{1,2}).*(@.*)$/, "$1•••$2"), label: deviceLabel(req, payload.deviceLabel) } };
}

export async function verifyPortalDevice(db, user, req, res, payload = {}) {
  const pendingToken = cookieMap(req)[pendingCookie];
  const code = String(payload.code || "").replace(/\D/g, "").slice(0, 6);
  if (!pendingToken || code.length !== 6) return { status: 400, payload: { error: "Enter the six-digit verification code." } };
  const pendingHash = hash(pendingToken);
  const result = await db.from("portal_device_challenges").select("*").eq("clerk_user_id", user.id).eq("pending_device_hash", pendingHash).is("verified_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (result.error) throw result.error;
  const challenge = result.data;
  if (!challenge || new Date(challenge.expires_at).getTime() <= Date.now()) return { status: 410, payload: { error: "That verification code expired. Send a new code." } };
  if (challenge.attempts >= 5) return { status: 429, payload: { error: "Too many attempts. Send a new code." } };
  const expected = challenge.code_hash;
  const actual = codeHash(user.id, pendingToken, code);
  const valid = expected.length === actual.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
  if (!valid) {
    await db.from("portal_device_challenges").update({ attempts: challenge.attempts + 1 }).eq("id", challenge.id);
    return { status: 400, payload: { error: "That verification code is not correct." } };
  }
  const trustedToken = crypto.randomBytes(40).toString("base64url");
  const label = deviceLabel(req, payload.deviceLabel);
  const trusted = await db.from("portal_trusted_devices").upsert({
    clerk_user_id: user.id,
    device_hash: hash(trustedToken),
    device_label: label,
    user_agent_hash: hash(req.headers["user-agent"] || ""),
    trusted_at: new Date().toISOString(),
    last_seen_at: new Date().toISOString(),
    revoked_at: null,
  }, { onConflict: "clerk_user_id,device_hash" });
  if (trusted.error) throw trusted.error;
  await db.from("portal_device_challenges").update({ verified_at: new Date().toISOString() }).eq("id", challenge.id);
  appendCookie(res, secureCookie(trustedCookie, trustedToken, TRUSTED_DEVICE_MAX_AGE));
  appendCookie(res, secureCookie(pendingCookie, "", 0));
  return { status: 200, payload: { trusted: true, device: { label } } };
}

function splitName(value) {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  return { first_name: parts.shift() || "", last_name: parts.join(" ") };
}

export function mappedPrefill(headers, row) {
  const data = Object.fromEntries(headers.map((header, index) => [header, row[index] || ""]));
  const name = splitName(data["Full Name"]);
  const location = String(data["Current Location"] || "").trim();
  const locationParts = location.split(",").map((item) => item.trim()).filter(Boolean);
  return {
    network_submission_id: data["Interpreter ID"] || null,
    first_name: name.first_name,
    last_name: name.last_name,
    email: String(data["Email Address"] || "").trim().toLowerCase(),
    phone: data["Phone Number"] || "",
    video_phone: data["Video Phone Number"] || "",
    city: locationParts[0] || "",
    state: stateCode(locationParts[1]),
    postal_code: locationParts[2] || "",
    preferred_contact_method: data["Preferred Method of Contact"] || "",
    credentials: [data["Credentials"], data["Other Credential"] ? `Other: ${data["Other Credential"]}` : ""].filter(Boolean).join(", "),
    state_license: data["State License"] || "",
    state_license_details: data["State License Details"] || "",
    years_experience: data["Years Experience"] || "",
    education_itp: data["Education / ITP"] || "",
    modalities: normalizePT([data["Primary Modalities"], data["Other Modality"]].filter(Boolean).join(", ")),
    areas_of_experience: data["Areas Of Experience"] || "",
    situations_successfully_navigated: data["Situations Successfully Navigated"] || "",
    challenging_situation_description: data["Challenging Situation Description"] || "",
    assignment_type_preference: data["Assignment Type Preference"] || "",
    willing_to_travel: data["Willing To Travel"] || "",
    technical_readiness_confirmed: data["Technical Readiness Confirmed"] || "",
    professional_liability_insurance: data["Professional Liability Insurance"] || "",
    comfortable_with_rates: data["Comfortable With Standard Industry Rates"] || "",
    travel_radius: data["Travel Radius"] || "",
    is_interpreter_evaluator: data["Interpreter Evaluator"] || "",
    interpreter_evaluator_experience: data["Evaluator Experience"] || "",
    interpreter_evaluation_services_interest: data["Contracted Evaluation Services Interest"] || "",
    open_to_independent_contractor: data["Open To Independent Contractor"] || "",
    resume_link: data["Resume Link"] || "",
    certifications_link: data["Certifications Link"] || "",
    work_sample_link: data["Work Sample Link"] || "",
    certification_agreement: data["Certification Agreement"] || "",
    availability_timezone: "America/New_York",
    availability_sunday: normalizeProfileChoices(data["Sunday Availability"] || ""),
    availability_monday: normalizeProfileChoices(data["Monday Availability"] || ""),
    availability_tuesday: normalizeProfileChoices(data["Tuesday Availability"] || ""),
    availability_wednesday: normalizeProfileChoices(data["Wednesday Availability"] || ""),
    availability_thursday: normalizeProfileChoices(data["Thursday Availability"] || ""),
    availability_friday: normalizeProfileChoices(data["Friday Availability"] || ""),
    availability_saturday: normalizeProfileChoices(data["Saturday Availability"] || ""),
  };
}

function present(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

async function persistPrefill(db, user, prefill, targetProfile = null) {
  const current = targetProfile ? { data: targetProfile, error: null } : await db.from("interpreters").select("*").eq("clerk_user_id", user.id).maybeSingle();
  if (current.error) throw current.error;
  const existing = current.data || {};
  const fillable = [
    "first_name", "last_name", "phone", "video_phone", "city", "state", "postal_code", "preferred_contact_method",
    "credentials", "state_license", "state_license_details", "years_experience", "education_itp", "modalities", "areas_of_experience",
    "situations_successfully_navigated", "challenging_situation_description", "assignment_type_preference", "willing_to_travel",
    "technical_readiness_confirmed", "professional_liability_insurance", "comfortable_with_rates", "travel_radius",
    "is_interpreter_evaluator", "interpreter_evaluator_experience", "interpreter_evaluation_services_interest", "open_to_independent_contractor", "resume_link", "certifications_link", "work_sample_link", "certification_agreement", "availability_timezone",
    "availability_sunday", "availability_monday", "availability_tuesday", "availability_wednesday", "availability_thursday", "availability_friday", "availability_saturday",
  ];
  const values = fillable.reduce((result, field) => {
    // Do not shift existing schedules to Eastern time or reinterpret intake windows in another zone.
    if (field.startsWith("availability_") && present(existing.availability_timezone) && existing.availability_timezone !== prefill.availability_timezone) return result;
    if (!present(existing[field]) && present(prefill[field])) result[field] = prefill[field];
    return result;
  }, {});
  if (!present(existing.availability_status) && Object.keys(values).some(field => /^availability_(sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/.test(field))) values.availability_status = "scheduled";
  values.network_submission_id = prefill.network_submission_id || existing.network_submission_id || null;
  values.network_submission_synced_at = new Date().toISOString();
  if (!targetProfile) { values.clerk_user_id = user.id; values.email = user.email; }
  values.first_name = values.first_name || existing.first_name || (!targetProfile ? user.firstName : "") || "";
  values.last_name = values.last_name || existing.last_name || (!targetProfile ? user.lastName : "") || "";
  values.country = existing.country || "United States";
  values.updated_at = new Date().toISOString();
  if (!current.data) {
    values.roster_status = "pending_profile";
    values.screening_status = "not_started";
  }
  for (const field of ["resume_link", "certifications_link", "work_sample_link"]) if (values[field] && !validApplicationLink(values[field])) delete values[field];
  const saved = targetProfile
    ? await db.from("interpreters").update(values).eq("id", targetProfile.id).select().single()
    : await db.from("interpreters").upsert(values, { onConflict: "clerk_user_id" }).select().single();
  if (saved.error) throw saved.error;
  return saved.data;
}

export async function interpreterNetworkPrefill(db, user, payload = {}) {
  let targetProfile = null;
  if (user.isAdmin) {
    if (!payload.interpreterId) return { status: 400, payload: { error: "Select an interpreter to import." } };
    const target = await db.from("interpreters").select("*").eq("id", payload.interpreterId).maybeSingle();
    if (target.error) throw target.error;
    if (!target.data) return { status: 404, payload: { error: "Interpreter not found." } };
    targetProfile = target.data;
  } else {
    if (payload.interpreterId || user.metadataRole === "client") return { status: 403, payload: { error: "Interpreter access required." } };
    if (user.metadataRole !== "interpreter") {
      const current = await db.from("interpreters").select("id").eq("clerk_user_id", user.id).maybeSingle();
      if (current.error) throw current.error;
      if (!current.data) return { status: 403, payload: { error: "Interpreter access required." } };
    }
  }
  const email = String(targetProfile?.email || (!targetProfile ? user.email : "") || "").trim().toLowerCase();
  if (!email) return { status: 400, payload: { error: "An interpreter email is required to match an application." } };
  const access = await getGoogleWorkspaceAccessToken(db, [sheetsReadonlyScope]);
  if (!access.accessToken) return { status: 200, payload: { matched: false, requiresWorkspaceReconnect: true, error: access.error } };
  const range = encodeURIComponent("Interpreters!A:BC");
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}?majorDimension=ROWS`, { headers: { authorization: `Bearer ${access.accessToken}` } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return { status: 200, payload: { matched: false, error: data.error?.message || "The Interpreter Network sheet could not be read." } };
  const rows = data.values || [];
  const headers = rows[0] || [];
  const emailIndex = headers.indexOf("Email Address");
  if (emailIndex < 0) return { status: 200, payload: { matched: false, error: "The Interpreter Network email column is unavailable." } };
  const matches = rows.slice(1).filter((row) => String(row[emailIndex] || "").trim().toLowerCase() === email);
  if (!matches.length) return { status: 200, payload: { matched: false } };
  const prefill = mappedPrefill(headers, matches[matches.length - 1]);
  const profile = await persistPrefill(db, user, prefill, targetProfile);
  return { status: 200, payload: { matched: true, source: "MLS Interpreter Network form", prefill: publicProfile(profile, "interpreter", user.isAdmin) } };
}
