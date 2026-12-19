import assert from 'node:assert/strict';
import test from 'node:test';
import { interpreterPhoneError } from '../../src/lib/interpreterNetworkContact.js';

test('accepts valid US, Dominican, and international phone numbers', () => {
  for (const value of ['(321) 555-0100', '+1 809 555 0100', '+44 20 7946 0958', ' 3215550100 ']) {
    assert.equal(interpreterPhoneError(value), '', value);
  }
});

test('requires a phone number', () => {
  for (const value of ['', '  ', undefined]) {
    assert.equal(interpreterPhoneError(value), 'Phone number is required.');
  }
});

test('rejects short, invalid, and mixed-content phone numbers', () => {
  for (const value of ['1234', '0000000000', 'Call +13215550100', '3215550100 ext. 12']) {
    assert.match(interpreterPhoneError(value), /^Enter a valid phone number/, value);
  }
});
