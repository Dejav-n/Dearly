alter table public.letters
  add column if not exists signature_image text not null default '';
