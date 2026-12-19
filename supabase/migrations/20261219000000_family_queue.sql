create table if not exists public.family_queue_entries (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 40),
  status text not null default 'waiting' check (status in ('waiting', 'serving', 'done')),
  created_at timestamptz not null default now()
);

alter table public.family_queue_entries enable row level security;
revoke all on public.family_queue_entries from anon, authenticated;
grant select, insert, update on public.family_queue_entries to service_role;

create or replace function public.family_queue_join(p_display_name text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  added public.family_queue_entries;
begin
  if p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 40 then
    raise exception 'Tên hiển thị phải từ 1 đến 40 ký tự';
  end if;

  insert into public.family_queue_entries (display_name)
  values (btrim(p_display_name))
  returning * into added;

  return to_jsonb(added);
end;
$$;

create or replace function public.family_queue_call_next()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  next_entry public.family_queue_entries;
begin
  perform pg_advisory_xact_lock(hashtext('family-queue'));

  if exists (select 1 from public.family_queue_entries where status = 'serving') then
    raise exception 'Hãy hoàn thành lượt đang phục vụ trước';
  end if;

  select * into next_entry
  from public.family_queue_entries
  where status = 'waiting'
  order by created_at, id
  limit 1
  for update;

  if next_entry.id is null then
    raise exception 'Hàng đợi đang trống';
  end if;

  update public.family_queue_entries
  set status = 'serving'
  where id = next_entry.id
  returning * into next_entry;

  return to_jsonb(next_entry);
end;
$$;

create or replace function public.family_queue_complete(p_entry_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  completed public.family_queue_entries;
begin
  perform pg_advisory_xact_lock(hashtext('family-queue'));

  update public.family_queue_entries
  set status = 'done'
  where id = p_entry_id and status = 'serving'
  returning * into completed;

  if completed.id is null then
    raise exception 'Không tìm thấy lượt đang phục vụ';
  end if;

  return to_jsonb(completed);
end;
$$;

revoke all on function public.family_queue_join(text) from public, anon, authenticated;
revoke all on function public.family_queue_call_next() from public, anon, authenticated;
revoke all on function public.family_queue_complete(uuid) from public, anon, authenticated;
grant execute on function public.family_queue_join(text) to service_role;
grant execute on function public.family_queue_call_next() to service_role;
grant execute on function public.family_queue_complete(uuid) to service_role;
