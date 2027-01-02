import {
  clientRateGuide,
  timeDifferentials,
  rushDifferentials,
} from "./clientRateGuide.js";

const services = {
  "General / Community": "community",
  "Edu. K-12": "k12",
  "Edu. Post Secondary": "college",
  Business: "workplace",
  Medical: "medical",
  "Mental Health": "mental-health",
  "Platform / Conference": "conference",
  Legal: "legal",
};
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export function quoteDefaults(a) {
  const r = a.request_form_data || {};
  const custom =
    a.cdi_requested ||
    /deafblind|tactile/i.test(String(r.additionalConsiderations)) ||
    /translation/i.test(a.service_type) ||
    /\bcourt\b/i.test(a.description || "");
  const serviceId = custom
    ? "custom"
    : services[a.specialty || r.setting] || "custom";
  const modality = a.delivery_mode === "VRI" ? "remote" : "inPerson";
  const start = Date.parse(a.start_at),
    end = Date.parse(a.end_at);
  const notice = (start - Date.parse(a.created_at)) / 3600000;
  const rushId = !Number.isFinite(notice)
    ? ""
    : notice > 48
      ? "standard"
      : notice >= 24
        ? "24-48"
        : notice >= 4
          ? "4-24"
          : "under4";
  let zone = a.timezone || "America/New_York";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
  } catch {
    zone = "America/New_York";
  }
  const local = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    local.formatToParts(new Date(start || 0)).map((p) => [p.type, p.value]),
  );
  const timeId = ["Sat", "Sun"].includes(parts.weekday)
    ? "weekend"
    : +parts.hour < 8
      ? "early"
      : +parts.hour >= 18
        ? "evening"
        : "standard";
  return {
    serviceId,
    modality,
    duration: (end - start) / 3600000,
    timeId,
    rushId,
    emergency: 75,
    interpreters: Math.max(
      Number(a.required_interpreter_count) || 1,
      a.team_requested ? 2 : 1,
    ),
    rate: clientRateGuide.find((s) => s.id === serviceId)?.[modality][0] ?? "",
    remoteOneHour: false,
    travel: 0,
    prep: 0,
    description: a.service_type,
  };
}
export function calculateAssignmentQuote(q) {
  const service = clientRateGuide.find((s) => s.id === q.serviceId);
  const time = timeDifferentials.find((t) => t.id === q.timeId);
  const rush = rushDifferentials.find((t) => t.id === q.rushId);
  const rate = +q.rate,
    count = +q.interpreters;
  const min = q.modality === "remote" && q.remoteOneHour === true ? 1 : 2;
  const hours = Math.max(min, +q.duration);
  if (
    (!service && q.serviceId !== "custom") ||
    !time ||
    !rush ||
    !["remote", "inPerson"].includes(q.modality) ||
    !Number.isInteger(count) ||
    count < 1 ||
    !(+q.duration > 0) ||
    !Number.isFinite(hours) ||
    !Number.isFinite(rate) ||
    rate <= 0 ||
    rate < (service?.[q.modality][0] || 0) ||
    ![q.travel, q.prep].every((n) => Number.isFinite(+n) && +n >= 0) ||
    !q.description?.trim()
  )
    return null;
  const rushRate = rush.id === "under4" ? +q.emergency / 100 : rush.low;
  if (!Number.isFinite(rushRate) || rushRate < rush.low || rushRate > rush.high)
    return null;
  const units = hours * count,
    base = round(rate * units);
  const items = [];
  function add(
    description,
    amount,
    itemType,
    quantity = 1,
    unitRate = round(amount),
  ) {
    if (round(amount) > 0)
      items.push({
        description,
        itemType,
        quantity,
        unitRate,
        amount: round(amount),
      });
  }
  add(
    q.description.trim() +
      " · " +
      count +
      " × " +
      Number(hours.toFixed(3)) +
      " hr × $" +
      rate +
      "/hr · " +
      min +
      " hr minimum",
    base,
    "service",
    units,
    rate,
  );
  add(
    time.name +
      (time.factor
        ? " · 1.5× base (premium only)"
        : " · $" + time.flat + "/hr"),
    time.flat * units + time.factor * base,
    "differential",
  );
  add("Rush · " + round(rushRate * 100) + "% of base", rushRate * base, "rush");
  add("Travel and mileage", +q.travel, "travel");
  add("Preparation", +q.prep, "preparation");
  const total = round(items.reduce((sum, i) => sum + i.amount, 0));
  return Number.isFinite(total) && total > 0
    ? { items, total, hours, min }
    : null;
}
