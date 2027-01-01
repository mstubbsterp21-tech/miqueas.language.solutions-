const stateCodes = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI".split(" ");
const stateNames = "Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|American Samoa|Guam|Northern Mariana Islands|Puerto Rico|US Virgin Islands".split("|");
export const STATE_OPTIONS = stateCodes.map((value, index) => ({ value, label: `${stateNames[index]} (${value})` }));

export function stateCode(value) {
  const raw = String(value || "").trim();
  const item = STATE_OPTIONS.find(o => o.value === raw.toUpperCase() || o.label.toLowerCase() === raw.toLowerCase() || o.label.split(" (")[0].toLowerCase() === raw.toLowerCase());
  return item?.value || raw;
}
export function cityState(profile) {
  const parts = [profile?.city?.trim(), stateCode(profile?.state)].filter(Boolean);
  if (parts.length) return parts.join(", ");
  // Older client records can carry one multiline US address. Never display its street.
  const address = profile?.physical_address_text || profile?.address_line_1 || "";
  const match = address.match(/[,\n]\s*([A-Za-z .'-]+),\s*([a-z]{2})\s+\d{5}(?:-\d{4})?(?:[,\s]+(?:USA|United States))?\s*$/i);
  return match ? match[1].trim() + ", " + stateCode(match[2]) : "";
}
// Accept historical spellings on import without offering duplicate choices.
export function normalizePT(value) {
  return String(value || "").replace(/\bptasl\b(?:\s*\(pro[- ]?tactile(?: asl)?\))?|\bpt\s*\(protactile\)|\bpro[- ]?tactile\b(?: asl)?/gi, "PT (ProTactile)");
}
