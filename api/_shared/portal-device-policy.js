// Keep browser-cookie and server-side trusted-device expiry in agreement.
export const TRUSTED_DEVICE_DAYS = 180;
export const TRUSTED_DEVICE_MAX_AGE = TRUSTED_DEVICE_DAYS * 24 * 60 * 60;

export function trustedDeviceCutoff(now = Date.now()) {
  return new Date(now - TRUSTED_DEVICE_MAX_AGE * 1000).toISOString();
}

export function parsePortalCookies(header = "") {
  const values = Object.create(null);
  for (const part of String(header || "").split(";")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    try {
      values[key] = decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      // Ignore malformed cookies rather than making the authentication endpoint fail.
    }
  }
  return values;
}
