alter table public.letters
  add column if not exists message_pages jsonb;

update public.letters
set message_pages = jsonb_build_array(message)
where message_pages is null;

alter table public.letters
  alter column message_pages set not null;

create or replace function public.valid_letter_message_pages(pages jsonb)
returns boolean
language sql
immutable
strict
as $$
  select case
    when jsonb_typeof(pages) is distinct from 'array' then false
    else
      jsonb_array_length(pages) > 0
      and not exists (
        select 1
        from jsonb_array_elements(pages) as page(value)
        where jsonb_typeof(value) is distinct from 'string'
          or char_length(btrim(value #>> '{}')) = 0
          or char_length(value #>> '{}') > 500
      )
  end;
$$;

alter table public.letters
  add constraint letters_message_pages_valid
  check (public.valid_letter_message_pages(message_pages));
