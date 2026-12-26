-- Preserve existing application responses and store newly collected fields.
alter table public.interpreters
  add column if not exists is_interpreter_evaluator text,
  add column if not exists interpreter_evaluator_experience text,
  add column if not exists interpreter_evaluation_services_interest text,
  add column if not exists open_to_independent_contractor text,
  add column if not exists resume_link text,
  add column if not exists certifications_link text,
  add column if not exists work_sample_link text,
  add column if not exists certification_agreement text;
