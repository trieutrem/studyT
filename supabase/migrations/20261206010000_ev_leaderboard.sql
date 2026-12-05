-- Englishverse v88: bảng xếp hạng XP, chỉ ghi qua hàm máy chủ có giới hạn tốc độ (chống sửa XP tùy ý).
create table if not exists public.ev_leaderboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Học viên',
  avatar text not null default '🐣',
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  updated_at timestamptz not null default now()
);
alter table public.ev_leaderboard enable row level security;
drop policy if exists ev_lb_read on public.ev_leaderboard;
create policy ev_lb_read on public.ev_leaderboard for select to authenticated using (true);
revoke insert, update, delete on public.ev_leaderboard from anon, authenticated;
grant select on public.ev_leaderboard to authenticated;

create or replace function public.ev_submit_xp(p_xp integer, p_streak integer, p_name text, p_avatar text)
returns public.ev_leaderboard
language plpgsql security definer set search_path = public as $$
declare
  cur public.ev_leaderboard;
  mins numeric;
  allow_xp integer;
  allow_days integer;
  nm text := left(coalesce(nullif(btrim(p_name), ''), 'Học viên'), 40);
  av text := left(coalesce(nullif(btrim(p_avatar), ''), '🐣'), 8);
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  select * into cur from public.ev_leaderboard where user_id = auth.uid() for update;
  if not found then
    insert into public.ev_leaderboard(user_id, name, avatar, xp, streak)
    values (auth.uid(), nm, av, least(greatest(coalesce(p_xp, 0), 0), 3000), least(greatest(coalesce(p_streak, 0), 0), 60))
    returning * into cur;
    return cur;
  end if;
  mins := extract(epoch from (now() - cur.updated_at)) / 60.0;
  -- tối đa 40 XP mỗi phút thực đã trôi qua, mỗi lần tối đa 1500 XP
  allow_xp := least(1500, greatest(0, floor(mins * 40)::integer));
  allow_days := floor(mins / 1440.0)::integer + 1;
  update public.ev_leaderboard
     set xp = least(greatest(coalesce(p_xp, 0), cur.xp), cur.xp + allow_xp),
         streak = least(greatest(coalesce(p_streak, 0), 0), cur.streak + allow_days),
         name = nm, avatar = av,
         updated_at = case when coalesce(p_xp, 0) > cur.xp then now() else cur.updated_at end
   where user_id = auth.uid()
   returning * into cur;
  return cur;
end $$;
revoke all on function public.ev_submit_xp(integer, integer, text, text) from public, anon;
grant execute on function public.ev_submit_xp(integer, integer, text, text) to authenticated;
