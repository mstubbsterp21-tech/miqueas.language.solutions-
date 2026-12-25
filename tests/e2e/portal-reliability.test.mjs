import assert from "node:assert/strict";
import test from "node:test";
import { createMLSApi } from "../../src/portal/api.js";
import { navBadgesFor } from "../../src/portal/notificationRouting.js";
import { parsePortalCookies, trustedDeviceCutoff, TRUSTED_DEVICE_MAX_AGE } from "../../api/_shared/portal-device-policy.js";

test("trusted device expiry is enforced for the same 180 days as the cookie", () => {
  assert.equal(TRUSTED_DEVICE_MAX_AGE, 180 * 24 * 60 * 60);
  const now = Date.parse("2026-12-25T12:00:00Z");
  assert.equal(Date.parse(trustedDeviceCutoff(now)), now - TRUSTED_DEVICE_MAX_AGE * 1000);
});

test("malformed unrelated cookies do not break the device security check", () => {
  const values = parsePortalCookies("bad=%ZZ; mls_trusted_device=valid%2Dtoken; plain=value; __proto__=test");
  assert.equal(values.mls_trusted_device, "valid-token");
  assert.equal(values.bad, undefined);
  assert.equal(values.plain, "value");
  assert.equal(Object.getPrototypeOf(values), null);
});

test("home notification badges count each unread notification exactly once for all roles", () => {
  for (const role of ["admin", "client", "interpreter"]) {
    const badges = navBadgesFor(role, [
      { category: "general", is_read: false },
      { category: "message", is_read: false },
      { category: "payment", is_read: true },
    ]);
    assert.equal(badges.home, 2);
    assert.equal(badges.communications, 1);
  }
});

test("missing session token stops the request before any private API call", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", () => { throw new Error("unexpected request"); });
  await assert.rejects(createMLSApi({ getToken: async () => null }).bootstrap(), /session has expired/);
  assert.equal(fetch.mock.callCount(), 0);
});

test("successful private API JSON is returned with explicit no-store", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ workspace: {} }), { status: 200 }));
  const result = await createMLSApi({ getToken: async () => "test-token" }).bootstrap();
  assert.deepEqual(result, { workspace: {} });
  const options = fetch.mock.calls[0].arguments[1];
  assert.equal(options.cache, "no-store");
  assert.equal(options.method, "GET");
});

test("a successful HTML gateway response never masquerades as a successful save", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("<html>Gateway unavailable</html>", { status: 200 }));
  await assert.rejects(createMLSApi({ getToken: async () => "test-token" }).app("savePortalLayout", "POST", {}), /could not confirm/);
  assert.equal(fetch.mock.callCount(), 1);
});

test("ambiguous mutation network failures are never automatically retried", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new TypeError("connection lost"); });
  await assert.rejects(createMLSApi({ getToken: async () => "test-token" }).operationsV2("adminCreateQuote", "POST", {}), /Refresh and check/);
  assert.equal(fetch.mock.callCount(), 1);
});

import { canRespondToPortalQuote, portalRoleMismatch, validPortalTimeRange, validPortalBillableHours } from "../../api/_shared/portal-workflow-policy.js";

test("declared portal roles cannot use another role's operations even with an old profile", () => {
  const client = { metadataRole: "client" };
  const interpreter = { metadataRole: "interpreter" };
  assert.equal(portalRoleMismatch(client, "interpreterSubmitTime"), true);
  assert.equal(portalRoleMismatch(client, "saveProfileCustomization", { profileType: "interpreter" }), true);
  assert.equal(portalRoleMismatch(interpreter, "createRequestAssignment"), true);
  assert.equal(portalRoleMismatch(interpreter, "clientRespondQuote"), true);
  assert.equal(portalRoleMismatch(interpreter, "interpreterSubmitTime"), false);
  assert.equal(portalRoleMismatch(client, "createRequestAssignment"), false);
  assert.equal(portalRoleMismatch({ isAdmin: true }, "createRequestAssignment"), false);
});

test("assignment and availability ranges reject reversed, equal, invalid and empty timestamps", () => {
  const start = "2027-01-01T12:00:00Z", end = "2027-01-01T14:00:00Z";
  assert.equal(validPortalTimeRange(start, end), true);
  for (const invalid of [null, "", "not-a-date", start]) assert.equal(validPortalTimeRange(start, invalid), false);
  assert.equal(validPortalTimeRange(end, start), false);
  assert.equal(validPortalBillableHours(start, end, 15), 1.75);
  for (const invalid of [-15, 120, 121, "invalid", Infinity]) assert.equal(validPortalBillableHours(start, end, invalid), 0);
});

test("only sent unexpired quotes can receive a client response", () => {
  const now = Date.parse("2027-01-01T12:00:00Z");
  assert.equal(canRespondToPortalQuote({ status: "sent", expires_at: "2027-01-02T12:00:00Z" }, now), true);
  assert.equal(canRespondToPortalQuote({ status: "sent", expires_at: "2027-01-01T12:00:00Z" }, now), false);
  for (const status of ["draft", "approved", "rejected", "expired", "void"]) assert.equal(canRespondToPortalQuote({ status }, now), false);
});
