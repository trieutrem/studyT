-- StudyT v101: báo lỗi trang, thống kê câu hay sai, chia sẻ bộ thẻ, nhắc ôn khi đã đóng web.
-- Cách chạy: Supabase → SQL Editor → dán toàn bộ tệp này → Run. Chạy lại nhiều lần không làm mất dữ liệu.
-- Bảng nào cũng khóa truy cập trực tiếp. Trình duyệt chỉ đi qua các hàm studyt_* bên dưới.

create or replace function public.studyt_v101_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
$$;
revoke all on function public.studyt_v101_admin() from public, anon;
grant execute on function public.studyt_v101_admin() to authenticated;

/* ================= 1. Lỗi trang ================= */
create table if not exists public.client_errors (
  key text primary key,
  message text not null, source text not null default '', stack text not null default '', page text not null default '', ua text not null default '',
  hits integer not null default 1,
  first_at timestamptz not null default now(), last_at timestamptz not null default now()
);
create table if not exists public.client_error_users (
  key text not null references public.client_errors(key) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  primary key (user_id, key)
);
create index if not exists client_error_users_key on public.client_error_users(key);
alter table public.client_errors enable row level security;
alter table public.client_error_users enable row level security;
revoke all on public.client_errors, public.client_error_users from anon, authenticated;

create or replace function public.studyt_report_error(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  u uuid := auth.uid();
  msg text := left(btrim(coalesce(p->>'message', '')), 700);
  src text := left(coalesce(p->>'source', ''), 200);
  k text;
begin
  if u is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if msg = '' then return; end if;
  -- mỗi người tối đa 30 lỗi khác nhau mỗi ngày, cả bảng tối đa 1000 lỗi
  if (select count(*) from public.client_error_users where user_id = u and day = current_date) >= 30 then return; end if;
  k := md5(msg || '|' || src);
  if not exists (select 1 from public.client_errors where key = k) and (select count(*) from public.client_errors) >= 1000 then
    delete from public.client_errors where key in (select e.key from public.client_errors e order by e.last_at limit 100);
  end if;
  insert into public.client_errors as e (key, message, source, stack, page, ua)
  values (k, msg, src, left(coalesce(p->>'stack', ''), 700), left(coalesce(p->>'page', ''), 80), left(coalesce(p->>'ua', ''), 200))
  on conflict (key) do update set hits = e.hits + 1, last_at = now(), page = excluded.page, ua = excluded.ua, stack = excluded.stack;
  insert into public.client_error_users (key, user_id) values (k, u) on conflict (user_id, key) do update set day = current_date;
end $$;

create or replace function public.studyt_client_errors() returns table (key text, message text, source text, stack text, page text, ua text, hits integer, users bigint, first_at timestamptz, last_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.studyt_v101_admin() then raise exception 'Chỉ quản trị viên được xem.' using errcode = '42501'; end if;
  return query select e.key, e.message, e.source, e.stack, e.page, e.ua, e.hits, (select count(*) from public.client_error_users x where x.key = e.key), e.first_at, e.last_at
    from public.client_errors e order by e.last_at desc limit 200;
end $$;

create or replace function public.studyt_client_error_drop(p_key text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.studyt_v101_admin() then raise exception 'Chỉ quản trị viên được xóa.' using errcode = '42501'; end if;
  delete from public.client_errors where client_errors.key = p_key;
end $$;

/* ================= 2. Câu hay sai ================= */
create table if not exists public.question_answers (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  practice_id text not null,
  seen integer not null default 0, wrong integer not null default 0,
  pick text not null default '',               -- đáp án sai chọn gần nhất, theo thứ tự gốc: "0" hoặc "0,2"
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);
create index if not exists question_answers_practice on public.question_answers(practice_id);
alter table public.question_answers enable row level security;
revoke all on public.question_answers from anon, authenticated;

create or replace function public.studyt_log_answers(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) = 0 then return; end if;
  if jsonb_array_length(p) > 200 then raise exception 'too many rows'; end if;
  insert into public.question_answers as a (user_id, question_id, practice_id, seen, wrong, pick)
  select u, d.q, d.pr, 1, case when d.ok then 0 else 1 end, case when d.ok then '' else d.pick end
  from (
    select distinct on (q.id) q.id::text as q, q.practice_id::text as pr, coalesce(x.v->>'ok', '') = 'true' as ok,
      case when jsonb_typeof(x.v->'pick') = 'array' then left((select coalesce(string_agg(t.e, ',' order by t.e), '') from jsonb_array_elements_text(x.v->'pick') as t(e) where t.e ~ '^[0-9]{1,2}$'), 40)
           when coalesce(x.v->>'pick', '') ~ '^[0-9]{1,2}(,[0-9]{1,2})*$' then left(x.v->>'pick', 40) else '' end as pick
    from jsonb_array_elements(p) with ordinality as x(v, o)
    join public.practice_questions q on q.id::text = x.v->>'q'
    order by q.id, x.o desc
  ) d
  on conflict (user_id, question_id) do update
    set seen = least(a.seen + 1, 1000), wrong = least(a.wrong + excluded.wrong, 1000), pick = case when excluded.pick <> '' then excluded.pick else a.pick end,
        practice_id = excluded.practice_id, updated_at = now();
end $$;

-- Tỉ lệ sai tính theo từng người rồi lấy trung bình, nên một người làm đi làm lại không kéo lệch cả lớp.
create or replace function public.studyt_question_stats(p_practice text default null, p_min integer default 3)
returns table (question_id text, practice_id text, practice_title text, body text, options jsonb, answer jsonb, users bigint, tries bigint, wrong_rate numeric, common_pick text, common_n bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.studyt_v101_admin() then raise exception 'Chỉ quản trị viên được xem.' using errcode = '42501'; end if;
  return query
  with s as (
    select a.question_id as qid, count(*) as n, sum(a.seen)::bigint as t, avg(a.wrong::numeric / greatest(a.seen, 1)) as r
    from public.question_answers a where p_practice is null or a.practice_id = p_practice group by a.question_id having count(*) >= greatest(p_min, 1)
  ), c as (
    select distinct on (a.question_id) a.question_id as qid, a.pick as pk, count(*) as n
    from public.question_answers a where a.pick <> '' and a.wrong > 0 group by a.question_id, a.pick order by a.question_id, count(*) desc, a.pick
  )
  select s.qid, q.practice_id::text, pr.title::text, q.body::text, to_jsonb(q.options), to_jsonb(q.answer), s.n, s.t, round(s.r * 100, 1), c.pk, c.n
  from s join public.practice_questions q on q.id::text = s.qid join public.practices pr on pr.id = q.practice_id left join c on c.qid = s.qid
  order by s.r desc, s.n desc limit 200;
end $$;

/* ================= 3. Chia sẻ bộ thẻ ================= */
create table if not exists public.shared_decks (
  code text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, cards jsonb not null, n integer not null, uses integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists shared_decks_user on public.shared_decks(user_id);
alter table public.shared_decks enable row level security;
revoke all on public.shared_decks from anon, authenticated;

create or replace function public.studyt_deck_share(p_title text, p_cards jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text; clean jsonb; cnt integer; abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if u is null then raise exception 'Hãy đăng nhập trước.' using errcode = '28000'; end if;
  if jsonb_typeof(p_cards) is distinct from 'array' or jsonb_array_length(p_cards) > 500 then raise exception 'Mỗi bộ tối đa 500 thẻ.'; end if;
  if (select count(*) from public.shared_decks where user_id = u) >= 20 then raise exception 'Bạn đang chia sẻ 20 bộ. Hãy ngừng chia sẻ một bộ cũ trước.'; end if;
  select jsonb_agg(jsonb_build_object('q', left(x.v->>'q', 500), 'a', left(x.v->>'a', 1500)) order by x.o), count(*) into clean, cnt
    from jsonb_array_elements(p_cards) with ordinality as x(v, o) where btrim(coalesce(x.v->>'q', '')) <> '' and btrim(coalesce(x.v->>'a', '')) <> '';
  if coalesce(cnt, 0) = 0 then raise exception 'Bộ này chưa có thẻ nào.'; end if;
  loop
    select string_agg(substr(abc, 1 + floor(random() * length(abc))::integer, 1), '') into c from generate_series(1, 6);
    begin
      insert into public.shared_decks (code, user_id, title, cards, n) values (c, u, left(coalesce(nullif(btrim(p_title), ''), 'Bộ thẻ'), 80), clean, cnt);
      return c;
    exception when unique_violation then null;
    end;
  end loop;
end $$;

create or replace function public.studyt_deck_get(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.shared_decks;
begin
  if auth.uid() is null then raise exception 'Hãy đăng nhập trước.' using errcode = '28000'; end if;
  update public.shared_decks set uses = uses + (case when user_id = auth.uid() then 0 else 1 end) where code = upper(btrim(coalesce(p_code, ''))) returning * into r;
  if r.code is null then return null; end if;
  return jsonb_build_object('title', r.title, 'cards', r.cards);
end $$;

create or replace function public.studyt_deck_mine() returns table (code text, title text, n integer, uses integer)
language sql stable security definer set search_path = '' as $$
  select d.code, d.title, d.n, d.uses from public.shared_decks d where d.user_id = auth.uid() order by d.created_at desc
$$;

create or replace function public.studyt_deck_drop(p_code text) returns void
language sql security definer set search_path = '' as $$
  delete from public.shared_decks d where d.code = p_code and d.user_id = auth.uid()
$$;

/* ================= 4. Nhắc ôn khi đã đóng web =================
   push_config chỉ hàm máy chủ đọc được. Cặp khóa VAPID do hàm studyt-remind tự tạo ở lần chạy đầu. */
create table if not exists public.push_config (
  id boolean primary key default true check (id),
  vapid_public text, vapid_private text,
  cron_secret text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into public.push_config (id) values (true) on conflict (id) do nothing;
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null, auth text not null,
  hour smallint not null default 19 check (hour between 0 and 23),
  last_sent date, created_at timestamptz not null default now()
);
create index if not exists push_subs_user on public.push_subs(user_id);
create table if not exists public.push_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  due jsonb not null default '{}', exams jsonb not null default '[]', updated_at timestamptz not null default now()
);
alter table public.push_config enable row level security;
alter table public.push_subs enable row level security;
alter table public.push_plans enable row level security;
revoke all on public.push_config, public.push_subs, public.push_plans from anon, authenticated;
grant select, update on public.push_config to service_role;
grant select, delete on public.push_subs to service_role;

create or replace function public.studyt_push_key() returns text
language sql stable security definer set search_path = '' as $$
  select c.vapid_public from public.push_config c where auth.uid() is not null
$$;

create or replace function public.studyt_push_save(p_sub jsonb, p_hour integer) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); e text := p_sub->>'endpoint'; k text := p_sub->'keys'->>'p256dh'; a text := p_sub->'keys'->>'auth';
begin
  if u is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  -- chỉ nhận địa chỉ của các dịch vụ thông báo thật, để máy chủ không bị nhờ gửi yêu cầu tới nơi khác
  if coalesce(e, '') !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)/' or length(e) > 1000
     or coalesce(k, '') !~ '^[A-Za-z0-9_-]{80,100}=*$' or coalesce(a, '') !~ '^[A-Za-z0-9_-]{16,40}=*$' then raise exception 'Đăng ký thông báo không hợp lệ.'; end if;
  insert into public.push_subs (endpoint, user_id, p256dh, auth, hour) values (e, u, k, a, least(greatest(coalesce(p_hour, 19), 0), 23))
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, hour = excluded.hour;
  delete from public.push_subs s where s.user_id = u and s.endpoint not in (select t.endpoint from public.push_subs t where t.user_id = u order by (t.endpoint = e) desc, t.created_at desc limit 5);
end $$;

create or replace function public.studyt_push_drop(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_subs s where s.endpoint = p_endpoint and s.user_id = auth.uid()
$$;

-- p_due: {"2026-12-25": 12, ...}; p_exams: ["2027-01-02", ...]. Không có nội dung thẻ hay tên môn.
create or replace function public.studyt_push_plan(p_due jsonb, p_exams jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); d jsonb; x jsonb;
begin
  if u is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  select coalesce(jsonb_object_agg(t.key, least(t.value::integer, 9999)), '{}') into d from (select e.key, e.value from jsonb_each_text(case when jsonb_typeof(p_due) = 'object' then p_due else '{}' end) e where e.key ~ '^\d{4}-\d\d-\d\d$' and e.value ~ '^\d{1,6}$' limit 31) t;
  select coalesce(jsonb_agg(t.v), '[]') into x from (select e.v from jsonb_array_elements_text(case when jsonb_typeof(p_exams) = 'array' then p_exams else '[]' end) e(v) where e.v ~ '^\d{4}-\d\d-\d\d$' limit 20) t;
  insert into public.push_plans (user_id, due, exams) values (u, d, x) on conflict (user_id) do update set due = excluded.due, exams = excluded.exams, updated_at = now();
end $$;

-- Lấy danh sách cần nhắc trong giờ này và đánh dấu đã gửi, mỗi máy tối đa một lần mỗi ngày. Chỉ hàm máy chủ gọi được.
create or replace function public.studyt_push_take() returns table (endpoint text, p256dh text, auth text, due integer, exam_days integer)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare n timestamp := now() at time zone 'Asia/Ho_Chi_Minh'; today text := to_char(n, 'YYYY-MM-DD');
begin
  return query
  with w as (
    select s.endpoint as ep,
      (select coalesce(sum(e.value::integer), 0)::integer from jsonb_each_text(p.due) e where e.key <= today) as dn,
      (select min(to_date(e.v, 'YYYY-MM-DD') - n::date) from jsonb_array_elements_text(p.exams) e(v) where e.v >= today) as xd
    from public.push_subs s join public.push_plans p on p.user_id = s.user_id
    where s.hour = extract(hour from n)::integer and s.last_sent is distinct from n::date
  )
  update public.push_subs s set last_sent = n::date from w where s.endpoint = w.ep and (w.dn > 0 or w.xd <= 3)
  returning s.endpoint, s.p256dh, s.auth, w.dn, w.xd;
end $$;

/* ================= Quyền gọi hàm ================= */
do $$
declare f text;
begin
  foreach f in array array['studyt_report_error(jsonb)', 'studyt_client_errors()', 'studyt_client_error_drop(text)', 'studyt_log_answers(jsonb)', 'studyt_question_stats(text,integer)',
    'studyt_deck_share(text,jsonb)', 'studyt_deck_get(text)', 'studyt_deck_mine()', 'studyt_deck_drop(text)', 'studyt_push_key()', 'studyt_push_save(jsonb,integer)', 'studyt_push_drop(text)', 'studyt_push_plan(jsonb,jsonb)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  revoke all on function public.studyt_push_take() from public, anon, authenticated;
  grant execute on function public.studyt_push_take() to service_role;
end $$;

/* ================= Hẹn giờ mỗi giờ một lần =================
   Cần hai phần mở rộng pg_cron và pg_net. Nếu dự án chưa cho bật thì các phần trên vẫn dùng được, chỉ chưa có nhắc ôn. */
do $$
begin
  create extension if not exists pg_cron;
  create extension if not exists pg_net;
  perform cron.unschedule(j.jobid) from cron.job j where j.jobname = 'studyt-remind';
  perform cron.schedule('studyt-remind', '3 * * * *', $job$
    select net.http_post(url := 'https://fptzipckjixsqghxtliy.supabase.co/functions/v1/studyt-remind',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-studyt-cron', (select cron_secret from public.push_config)), body := '{}'::jsonb)
  $job$);
exception when others then
  raise notice 'Chưa đặt được lịch nhắc ôn: %. Bật pg_cron và pg_net trong Database → Extensions rồi chạy lại tệp này.', sqlerrm;
end $$;

notify pgrst, 'reload schema';
