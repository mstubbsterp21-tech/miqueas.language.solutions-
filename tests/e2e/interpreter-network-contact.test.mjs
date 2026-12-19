import assert from 'node:assert/strict';
import test from 'node:test';
import { interpreterContactErrors, interpreterContactPayload, normalizeInterpreterPhone } from '../../src/lib/interpreterNetworkContact.js';

const valid = {
  phoneNumber: '(321) 555-0100',
  address1: ' 100 Example St ',
  address2: 'N/A',
  city: ' Orlando ',
  state: 'FL',
  zipCode: '32801',
};

test('normalizes valid US and international phone numbers', () => {
  assert.equal(normalizeInterpreterPhone(valid.phoneNumber), '+13215550100');
  assert.equal(normalizeInterpreterPhone('+44 20 7946 0958'), '+442079460958');
});

test('rejects short, invalid, and mixed-content phone numbers', () => {
  for (const value of ['1234', '0000000000', 'Call +13215550100', '3215550100 ext. 12']) {
    assert.equal(normalizeInterpreterPhone(value), '', value);
  }
});

test('requires every address field and accepts N/A for Address 2', () => {
  assert.deepEqual(interpreterContactErrors(valid), {});
  for (const field of ['phoneNumber', 'address1', 'address2', 'city', 'state', 'zipCode']) {
    assert.ok(interpreterContactErrors({ ...valid, [field]: '  ' })[field]);
  }
});

test('sends separate street fields without putting them in the roster location', () => {
  assert.deepEqual(interpreterContactPayload(valid), {
    phoneNumber: '+13215550100',
    address1: '100 Example St',
    address2: 'N/A',
    city: 'Orlando',
    state: 'FL',
    zipCode: '32801',
    currentLocation: 'Orlando, FL, 32801',
  });
});
