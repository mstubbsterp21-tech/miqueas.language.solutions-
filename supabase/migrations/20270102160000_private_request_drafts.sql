create table if not exists public.portal_request_drafts (
  owner_id text not null,
  client_id uuid not null references public.clients(id) on delete cascade,
  template_id text not null,
  draft jsonb not null,
  updated_at timestamptz not null default now(),
  primary key(owner_id,client_id,template_id)
);
alter table public.portal_request_drafts enable row level security;
revoke all on public.portal_request_drafts from public,anon,authenticated;
grant select,insert,update,delete on public.portal_request_drafts to service_role;
