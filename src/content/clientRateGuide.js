// Client-facing prices from the approved MLS Client Rate Guide, Dec. 19, 2026.
// A null upper bound means "From", not a guaranteed upper rate.
export const clientRateGuide = [
  { id: "community", name: "Community meetings & services", remote: [65, 90], inPerson: [75, 100] },
  { id: "k12", name: "K–12 classroom interpreting", remote: [65, 90], inPerson: [75, 100] },
  { id: "college", name: "College & university interpreting", remote: [90, null], inPerson: [100, null] },
  { id: "workplace", name: "Workplace meetings & training", remote: [100, null], inPerson: [115, null] },
  { id: "medical", name: "Medical appointments", remote: [105, null], inPerson: [120, null] },
  { id: "mental-health", name: "Mental health & counseling", remote: [115, null], inPerson: [130, null] },
  { id: "conference", name: "Conferences & platform events", remote: [120, null], inPerson: [140, null] },
  { id: "legal", name: "Legal meetings & depositions (non-court)", remote: [130, null], inPerson: [150, null] },
];
export const individualQuote = [
  "Court interpreting", "Deaf interpreter services", "DeafBlind & tactile interpreting",
  "ASL video translation projects",
];
export const timeDifferentials = [
  { id: "standard", name: "Standard weekday", detail: "8 a.m.–6 p.m.", flat: 0, factor: 0 },
  { id: "early", name: "Early morning", detail: "Before 8 a.m.", flat: 10, factor: 0 },
  { id: "evening", name: "Evening", detail: "After 6 p.m.", flat: 10, factor: 0 },
  { id: "weekend", name: "Weekend", detail: "Saturday or Sunday", flat: 15, factor: 0 },
  { id: "holiday", name: "Holiday", detail: "Base hourly rate", flat: 0, factor: 0.5 },
];
export const rushDifferentials = [
  { id: "standard", name: "More than 48 hours", low: 0, high: 0 },
  { id: "24-48", name: "24–48 hours", low: 0.25, high: 0.25 },
  { id: "4-24", name: "4 to under 24 hours", low: 0.5, high: 0.5 },
  { id: "under4", name: "Under 4 hours / emergency", low: 0.75, high: 1 },
];

export function formatMoney(number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(number);
}
export function formatRate([low, high]) {
  return high === null ? "From " + formatMoney(low) : formatMoney(low) + "–" + formatMoney(high);
}
export function formatPercentage(value) {
  return Math.round(value * 100) + "%";
}
export function formatTimeDifferential(option) {
  return option.factor ? "1.5×" : option.flat ? "+" + formatMoney(option.flat) + "/hr" : "Base rate";
}
export function formatRush(option) {
  if (!option.low) return "No rush surcharge";
  return "+" + formatPercentage(option.low) + (option.high !== option.low ? "–" + formatPercentage(option.high) : "");
}

export function estimateInterpreting({ serviceId, modality, duration, interpreters, timeId, rushId, remoteOneHour = false }) {
  const service = clientRateGuide.find(row => row.id === serviceId);
  const time = timeDifferentials.find(row => row.id === timeId);
  const rush = rushDifferentials.find(row => row.id === rushId);
  if (!service || !["remote", "inPerson"].includes(modality) || !time || !rush ||
    !Number.isFinite(duration) || duration <= 0 || duration > 12 ||
    !Number.isInteger(interpreters) || interpreters < 1 || interpreters > 6) return null;
  const minimum = modality === "remote" && remoteOneHour ? 1 : 2;
  const billable = Math.max(duration, minimum);
  const [low, high] = service[modality];
  const hours = billable * interpreters;
  // Rush is calculated once on base interpreting; the holiday multiplier only
  // affects the base. One day/time differential may be modeled at a time.
  const scenario = (rate, rushRate) => {
    const base = rate * hours;
    const dayTime = time.flat * hours + time.factor * base;
    const rushFee = rushRate * base;
    return { base, dayTime, rush: rushFee, total: base + dayTime + rushFee };
  };
  const lower = scenario(low, rush.low);
  const upper = high === null ? null : scenario(high, rush.high);
  const startingUpperRush = high === null && rush.high !== rush.low ? scenario(low, rush.high) : null;
  return { billable, hours, minimum, from: high === null, lower, upper, startingUpperRush };
}
