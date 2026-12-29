export const contactOptions = ['Email', 'Phone', 'Text', 'Video Phone'];
export const credentialOptions = [
  'National Interpreter Certification (NIC)',
  'Certified Deaf Interpreter (CDI)',
  'Board for Evaluation of Interpreters (BEI)',
  'Educational Interpreter Performance Assessment (EIPA)',
  'Uncertified',
  'Other',
];
export const modalityOptions = [
  'ASL (American Sign Language)',
  'PTASL (Pro-Tactile ASL)',
  'CASE (Conceptually Accurate Signed English)',
  'Trilingual (ASL, English, Spanish)',
  'MCE (Manually Coded English)',
  'Cued Speech',
  'Other',
];
export const experienceOptions = [
  'Medical',
  'Legal',
  'Edu.(K-12)',
  'Edu.(Post-Secondary)',
  'Mental Health',
  'General / Community',
  'Platform / Conference',
  'Performance / Arts',
  'Cruise',
  'Video Relay Service (VRS)',
  'Video Remote Interpreting (VRI)',
  'English > ASL Translation',
  'ASL > English Translation',
];
export const availabilityBlocks = ['Morning (6AM-12PM EST)', 'Afternoon (1PM-5PM EST)', 'Evening (6PM-9PM EST)', 'Overnight (12AM-6AM EST)', 'Unavailable'];
export const yearsOptions = ['Less than 1 year', '1-3 years', '4-6 years', '7-10 years', '10+ years'];
export const yesNoOptions = ['Yes', 'No'];
export const assignmentOptions = ['In-Person', 'VRI', 'Both'];
export const contractorOptions = ['Yes', 'No', 'Maybe; I would like more information'];
export const insuranceOptions = ['Yes', 'No', 'Planning to obtain'];
export const rateOptions = ['Yes', 'No', 'Would like to discuss'];
export const applicationFields = ['is_interpreter_evaluator', 'interpreter_evaluator_experience', 'interpreter_evaluation_services_interest', 'open_to_independent_contractor', 'resume_link', 'certifications_link', 'work_sample_link', 'certification_agreement'];
// Portal scheduling uses a selected time zone; application windows use Eastern time.
export const profileAvailabilityBlocks = availabilityBlocks.map(value => value.replace(' EST', ''));
export function validApplicationLink(value) {
  if (!value) return true;
  try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
}
export function validateApplicationDetails(profile) {
  for (const field of ['resume_link', 'certifications_link', 'work_sample_link']) {
    if (!validApplicationLink(profile[field])) return 'Document links must begin with http:// or https://.';
  }
  return '';
}

export function normalizeProfileChoices(value) {
  return typeof value === "string" ? value.replaceAll(" EST)", ")") : value;
}
