// North American numbers have ten digits. Preserve explicitly international numbers.
export function formatPhoneNumber(input, { video = false } = {}) {
  const value = String(input ?? "").trim();
  if (!value) return "";
  let digits = value.replace(/\D/g, "");
  if (!video && value.startsWith("+") && !digits.startsWith("1")) return value;
  if (!video && value.startsWith("+1") && digits.length !== 11) return value;
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length > 10) return value;
  if (digits.length <= 3) return digits.length ? "(" + digits : "";
  if (digits.length <= 6) return "(" + digits.slice(0, 3) + ") " + digits.slice(3);
  return "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6);
}

export function videoPhoneError(value) {
  if (!String(value ?? "").trim()) return "";
  return /^\(\d{3}\) \d{3}-\d{4}$/.test(formatPhoneNumber(value, { video: true }))
    ? "" : "Enter a 10-digit video phone number, including the area code.";
}

export function normalizeContactNumbers(record) {
  const next = { ...record };
  for (const key of ["phone", "billing_phone", "onsite_contact_phone", "phoneNumber", "video_phone", "videoPhoneNumber"]) {
    if (Object.hasOwn(next, key) && next[key] != null) {
      next[key] = formatPhoneNumber(next[key], { video: key === "video_phone" || key === "videoPhoneNumber" });
    }
  }
  return next;
}
