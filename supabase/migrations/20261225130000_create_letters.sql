create table public.letters (
  letter_id text primary key
    check (letter_id ~ '^[A-Za-z0-9_-]{12}$'),
  template_id text not null,
  recipient_name text not null default ''
    check (char_length(recipient_name) <= 48),
  sender_name text not null default ''
    check (char_length(sender_name) <= 48),
  message text not null
    check (char_length(message) between 1 and 500),
  signature_image text not null default '',
  created_at timestamptz not null default now()
);

alter table public.letters enable row level security;

-- Browser roles get no policies; only server-side Vercel functions use service_role.
revoke all on table public.letters from anon, authenticated;
grant all on table public.letters to service_role;
