// Public booking summary only, based on the December 21, 2026
// Interpreting/Translation Services Agreement. Do not embed the agreement.
export const clientPolicyFacts = [
  { value: "15 days", label: "Standard invoice deadline" },
  { value: "2 hr / 1 hr", label: "In-person / VRI minimums per interpreter" },
  { value: "10 days", label: "Written invoice dispute window" },
];

export const cancellationTerms = [
  { notice: "More than 72 hours", fee: 0 },
  { notice: "24–72 hours", fee: 50 },
  { notice: "Less than 24 hours or no-show", fee: 100 },
];

export const bookingSteps = [
  { title: "Send your request", text: "Share dates, start and end times, time zone, location or virtual link, setting, billing contact and participants’ communication preferences or access needs." },
  { title: "Review your quote", text: "MLS reviews availability, appropriate staffing, the service format and any minimums, rush fees, travel or deposits. Estimates are not final prices." },
  { title: "Confirm your booking", text: "Services are reserved after the agreement is signed, MLS confirms availability in writing and any required deposit or prepayment clears. A request or tentative hold is not a confirmed booking." },
];

export const clientPolicySections = [
  {
    id: "payment", title: "Billing & payment",
    paragraphs: [
      "Invoices are due within 15 calendar days of issuance (Net 15), unless otherwise specified in writing. Late balances may accrue interest at 1.5% per month or the maximum permitted by law, whichever is lower.",
      "Standard minimums are two hours per interpreter for in-person interpreting and one hour per interpreter for Video Remote Interpreting (VRI). Your confirmed assignment may reserve a longer period or specify different terms.",
      "You are billed for the time reserved, even if the meeting ends early. Billing starts at the earlier of the scheduled start or interpreter sign-in and ends at the later of the scheduled end or sign-out. Waiting, delayed starts, access issues, client-side technical interruptions and participant delays remain billable.",
      "We use official time records. Send any invoice or recorded-time dispute to MLS in writing within 10 calendar days of invoice issuance. Final billing reflects reserved time, actual time and approved additional services, not just the estimate.",
    ],
  },
  {
    id: "changes", title: "Cancellations & no-shows",
    paragraphs: [
      "Cancellation fees are based on the scheduled fees and the notice received before the scheduled start. Notify MLS in writing as soon as plans change.",
      "Deposits are credited toward the final bill and, once confirmed, are non-refundable unless required by law or agreed to in writing. For a cancellation more than 72 hours in advance, any deposit may be refunded or credited toward future services at MLS’s discretion. For other cancellations, deposits are applied to applicable fees; any balance remains due. The agreement’s minimum-charge and deposit provisions still apply.",
    ],
  },
  {
    id: "short-notice", title: "Rush requests & travel",
    paragraphs: [
      "Short-notice coverage depends on interpreter availability. Requests 24–48 hours before the scheduled start may incur 25%; requests 4 to under 24 hours may incur 50%; requests within four hours or requiring emergency coverage may incur 75–100% of the total service fee. A rush booking may require full prepayment. All charges are disclosed for approval before confirmation.",
      "MLS makes reasonable efforts to arrange local coverage. If non-local travel is needed, approved mileage (at the prevailing IRS rate), parking, tolls, airfare, lodging or per diem may be billed. Travel costs are agreed to in writing before confirmation and may require prepayment.",
    ],
  },
  {
    id: "preparation", title: "Prepare for effective access",
    paragraphs: [
      "Share agendas, slides, scripts, technical vocabulary and other relevant preparation materials 24–48 hours ahead whenever possible. Provide accurate information, a safe and respectful setting, sufficient setup time and clear sight lines, lighting, seating and audio.",
      "For VRI, provide a stable internet connection, working camera and microphone, a quiet space and platform access. If MLS equipment or service has a technical failure, we will make reasonable efforts to reconnect. VRI may not be suitable for every communication need.",
      "MLS may recommend additional interpreters, a Certified Deaf Interpreter or other specialized support. We will discuss any required staffing; if necessary support is declined, service may be limited or stopped. MLS may substitute an appropriately qualified interpreter as needed.",
      "Interpreters facilitate communication, not professional advice or decisions. Clients remain responsible for their own accessibility and accommodation obligations. MLS may decline or pause service when safe, ethical or effective interpreting is not possible; time worked remains billable.",
    ],
  },
  {
    id: "privacy", title: "Confidentiality & professional boundaries",
    paragraphs: [
      "MLS protects confidential assignment information. Before recording, livestreaming, reproducing, transcribing or using interpreted content in AI tools, obtain MLS’s written consent.",
      "Please arrange follow-up bookings through MLS. The service agreement restricts direct solicitation, contracting or hiring of interpreters introduced by MLS for 12 months after the last assignment.",
      "If access is not working or you have a concern, tell MLS promptly. Good-faith feedback is welcome and will not result in retaliation.",
    ],
  },
];

export const clientPolicyDisclaimer = "This is a practical summary for booking services, not the full agreement. Your signed Interpreting/Translation Services Agreement, assignment-specific terms and applicable requirements govern your booking.";
