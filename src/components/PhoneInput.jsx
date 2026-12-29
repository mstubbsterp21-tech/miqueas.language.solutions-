import { formatPhoneNumber } from "../lib/phoneFormatting.js";

export default function PhoneInput({ value, defaultValue, onChange, video = false, placeholder, autoComplete, ...props }) {
  const format = (text) => formatPhoneNumber(text, { video });
  const handleChange = (event) => {
    const input = event.target;
    const original = input.value;
    const selection = input.selectionStart;
    const formatted = format(original);
    const count = original.slice(0, selection ?? original.length).replace(/\D/g, "").length;
    let caret = 0, seen = 0;
    while (caret < formatted.length && seen < count) {
      if (/\d/.test(formatted[caret])) seen++;
      caret++;
    }
    if (original !== formatted) {
      input.value = formatted;
      input.setSelectionRange(caret, caret);
    }
    onChange?.(event);
    if (original !== formatted) requestAnimationFrame(() => {
      if (document.activeElement === input && input.value === formatted) input.setSelectionRange(caret, caret);
    });
  };
  return <input {...props} type="tel" inputMode="tel" autoComplete={autoComplete ?? (video ? "off" : "tel")}
    placeholder={placeholder || "(555) 555-5555"}
    {...(video ? { pattern: "\\([0-9]{3}\\) [0-9]{3}-[0-9]{4}", title: "Enter a 10-digit video phone number" } : {})}
    {...(value !== undefined ? { value: format(value) } : { defaultValue: format(defaultValue) })}
    onChange={handleChange} />;
}
