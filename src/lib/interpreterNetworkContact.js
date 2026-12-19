import { parsePhoneNumberFromString } from 'libphonenumber-js/max';

export function interpreterPhoneError(value) {
  const input = String(value ?? '').trim();
  if (!input) return 'Phone number is required.';
  const number = parsePhoneNumberFromString(input, { defaultCountry: 'US', extract: false });
  if (!number?.isValid() || number.ext) {
    return 'Enter a valid phone number with an area code. For international numbers, include + and the country code.';
  }
  return '';
}
