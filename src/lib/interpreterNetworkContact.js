import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

export const interpreterAddressFields = [
  { name: 'address1', label: 'Address 1', autoComplete: 'address-line1', wide: true },
  { name: 'address2', label: 'Address 2', autoComplete: 'address-line2', wide: true, help: 'Enter your apartment, unit, or suite. Enter N/A if none.' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'state', label: 'State', autoComplete: 'address-level1' },
  { name: 'zipCode', label: 'ZIP Code', autoComplete: 'postal-code' },
];

function text(value) {
  return String(value ?? '').trim();
}

export function normalizeInterpreterPhone(value) {
  const number = parsePhoneNumberFromString(text(value), { defaultCountry: 'US', extract: false });
  return number?.isValid() && !number.ext ? number.number : '';
}

export function interpreterContactErrors(data) {
  const errors = {};
  if (!text(data.phoneNumber)) errors.phoneNumber = 'Phone number is required.';
  else if (!normalizeInterpreterPhone(data.phoneNumber)) {
    errors.phoneNumber = 'Enter a valid phone number with an area code. For international numbers, include + and the country code.';
  }
  for (const { name, label } of interpreterAddressFields) {
    if (!text(data[name])) errors[name] = `${label} is required.`;
  }
  return errors;
}

export function interpreterContactPayload(data) {
  const address = Object.fromEntries(interpreterAddressFields.map(({ name }) => [name, text(data[name])]));
  return {
    ...address,
    phoneNumber: normalizeInterpreterPhone(data.phoneNumber),
    // Keep the legacy location field safe for roster display and prefill.
    currentLocation: [address.city, address.state, address.zipCode].join(', '),
  };
}
