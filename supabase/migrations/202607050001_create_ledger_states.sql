create table if not exists public.ledger_states (
  workspace_id text primary key,
  data jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  client_updated_at timestamptz,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists ledger_states_set_updated_at on public.ledger_states;
create trigger ledger_states_set_updated_at
before update on public.ledger_states
for each row execute function public.set_updated_at();

alter table public.ledger_states enable row level security;

comment on table public.ledger_states is 'Factory ledger browser state synchronized by Netlify Functions using Supabase service role.';
