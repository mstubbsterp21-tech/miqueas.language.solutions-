import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPhoneNumber, videoPhoneError, normalizeContactNumbers } from "../../src/lib/phoneFormatting.js";

test("formats typed or pasted US/NANP numbers", () => {
  assert.equal(formatPhoneNumber("555"), "(555");
  assert.equal(formatPhoneNumber("555555"), "(555) 555");
  for (const value of ["5555555555", "555-555-5555", "(555)555-5555", "+1 555 555 5555", "15555555555"]) {
    assert.equal(formatPhoneNumber(value), "(555) 555-5555");
  }
});
test("leaves international numbers and blank optional values intact", () => {
  assert.equal(formatPhoneNumber("+44 20 7946 0958"), "+44 20 7946 0958");
  assert.equal(formatPhoneNumber("+"), "+");
  assert.equal(formatPhoneNumber(""), "");
  assert.equal(videoPhoneError(""), "");
  assert.equal(videoPhoneError("5555555555"), "");
  assert.ok(videoPhoneError("555555"));
  assert.ok(videoPhoneError("+44 20 7946 0958"));
});
test("normalizes profile and form numbers without altering other values", () => {
  assert.deepEqual(normalizeContactNumbers({ phone:"5555555555", video_phone:"3215550123", email:"test@example.com" }), {
    phone:"(555) 555-5555", video_phone:"(321) 555-0123", email:"test@example.com"
  });
});
