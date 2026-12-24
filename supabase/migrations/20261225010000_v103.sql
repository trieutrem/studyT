/* StudyT v103 — Học viên cần để ý (trang quản trị).
   Chạy sau 20261224010000_v101.sql. Chạy lại nhiều lần không sao. Không sửa, không xoá dữ liệu nào.
   Chỉ quản trị viên gọi được. Hàm chỉ trả tên, thời gian học và tỉ lệ đúng, không trả nội dung ghi chú hay thẻ của học viên. */

/* Học viên tự gửi dữ liệu lên, nên mốc thời gian viết sai phải bị bỏ qua thay vì làm hỏng cả danh sách */
create or replace function public.studyt_v103_ts(p text) returns timestamptz
language plpgsql stable set search_path = '' as $$
declare t timestamptz;
begin
  if p is null or p !~ '^\d{4}-\d\d-\d\dT' then return null; end if;
  t := p::timestamptz;
  return case when t > now() + interval '1 day' then null else least(t, now()) end;
exception when others then return null;
end $$;
revoke all on function public.studyt_v103_ts(text) from public, anon, authenticated;

create or replace function public.studyt_watch_list()
returns table (id uuid, name text, username text, created_at timestamptz, last_at timestamptz, days integer, week_min integer, prev_min integer, runs integer, recent_pct integer, old_pct integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.studyt_v101_admin() then raise exception 'Chỉ quản trị viên xem được danh sách này.' using errcode = '42501'; end if;
  return query
  with u as (
    select p.id, nullif(btrim(to_jsonb(p) ->> 'full_name'), '') as fn, to_jsonb(p) ->> 'username' as un, a.created_at as ca, a.last_sign_in_at as si, w.updated_at as wu,
      case when jsonb_typeof(w.data -> 'sessions') = 'array' then w.data -> 'sessions' else '[]'::jsonb end as ss,
      case when jsonb_typeof(w.data -> 'plog') = 'array' then w.data -> 'plog' else '[]'::jsonb end as pl
    from public.profiles p join auth.users a on a.id = p.id left join public.studyt_workspaces w on w.user_id = p.id
    where coalesce(p.role, '') <> 'admin'
  ), s as (
    select u.id, max(e.at) as last,
      coalesce(sum(e.m) filter (where e.at > now() - interval '7 days'), 0) as w1,
      coalesce(sum(e.m) filter (where e.at <= now() - interval '7 days' and e.at > now() - interval '14 days'), 0) as w0
    from u cross join lateral (
      select public.studyt_v103_ts(x ->> 'at') as at, case when jsonb_typeof(x -> 'minutes') = 'number' then least(greatest((x ->> 'minutes')::numeric, 0), 600) else 0 end as m
      from jsonb_array_elements(u.ss) x
    ) e group by u.id
  ), r as (
    select q.id, max(q.at) as last, count(*) as n,
      avg(q.pct) filter (where q.k <= 3) as r1, avg(q.pct) filter (where q.k between 4 and 8) as r0, count(*) filter (where q.k between 4 and 8) as n0
    from (
      select e.id, e.at, e.pct, row_number() over (partition by e.id order by e.at desc) as k
      from (
        select u.id, public.studyt_v103_ts(x ->> 'at') as at, least(greatest((x ->> 'c')::numeric, 0) * 100 / greatest((x ->> 'n')::numeric, 1), 100) as pct
        from u cross join lateral jsonb_array_elements(u.pl) x
        where jsonb_typeof(x -> 'c') = 'number' and jsonb_typeof(x -> 'n') = 'number'
      ) e where e.at is not null
    ) q group by q.id
  ), t as (select a.user_id as id, max(a.submitted_at) as last from public.attempts a group by a.user_id)
  select u.id, coalesce(u.fn, u.un, 'Chưa đặt tên'), u.un, u.ca, z.at,
    case when z.at is null then null else greatest(0, floor(extract(epoch from now() - z.at) / 86400))::integer end,
    coalesce(s.w1, 0)::integer, coalesce(s.w0, 0)::integer, coalesce(r.n, 0)::integer,
    case when r.n0 >= 2 then round(r.r1)::integer end, case when r.n0 >= 2 then round(r.r0)::integer end
  from u left join s on s.id = u.id left join r on r.id = u.id left join t on t.id = u.id
  cross join lateral (select greatest(s.last, r.last, t.last, u.wu, u.si) as at) z
  order by z.at asc nulls first
  limit 2000;
end $$;
revoke all on function public.studyt_watch_list() from public, anon;
grant execute on function public.studyt_watch_list() to authenticated;

notify pgrst, 'reload schema';
