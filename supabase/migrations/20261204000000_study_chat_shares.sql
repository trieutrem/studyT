create table if not exists public.studyt_chat_shares (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  snapshot jsonb not null
);
alter table public.studyt_chat_shares enable row level security;
revoke all on public.studyt_chat_shares from public, anon, authenticated;

create or replace function public.studyt_publish_chat(payload jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare token uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if payload is null or pg_column_size(payload) > 524288
    or jsonb_typeof(payload->'turns') is distinct from 'array'
    or jsonb_typeof(payload->'title') is distinct from 'string' then
    raise exception 'Invalid or oversized conversation';
  end if;
  insert into public.studyt_chat_shares(owner_id,snapshot)
    values(auth.uid(),payload) returning id into token;
  return token;
end;
$$;
revoke all on function public.studyt_publish_chat(jsonb) from public, anon;
grant execute on function public.studyt_publish_chat(jsonb) to authenticated;

create or replace function public.studyt_read_chat(token uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select snapshot from public.studyt_chat_shares where id=token;
$$;
revoke all on function public.studyt_read_chat(uuid) from public;
grant execute on function public.studyt_read_chat(uuid) to anon, authenticated;
