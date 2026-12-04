begin;
create table if not exists public.studyt_academic_semesters (
 year int not null references public.studyt_academic_years(year),
 semester int not null check (semester between 1 and 3),
 primary key(year,semester)
);
alter table public.studyt_academic_semesters enable row level security;
revoke all on public.studyt_academic_semesters from anon, authenticated;

create or replace function public.studyt_semester_from_date(value date)
returns int language sql immutable strict set search_path='' as $$
 select case when extract(month from value)>=8 then 1 when extract(month from value)>=6 then 3 else 2 end
$$;

alter table public.studyt_registration_rounds add column if not exists semester int check (semester between 1 and 3);
update public.studyt_registration_rounds
 set semester=public.studyt_semester_from_date(semester_start) where semester is null;
alter table public.studyt_registration_rounds alter column semester set not null;
insert into public.studyt_academic_semesters(year,semester)
 select distinct academic_year,semester from public.studyt_registration_rounds on conflict do nothing;

create or replace function public.studyt_list_academic_semesters()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('year',year,'semester',semester) order by year desc,semester),'[]')
 from public.studyt_academic_semesters where auth.uid() is not null
$$;
revoke all on function public.studyt_list_academic_semesters() from public, anon;
grant execute on function public.studyt_list_academic_semesters() to authenticated;

create or replace function public.studyt_academic_admin_data(p_query text default '')
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.studyt_academic_admin() then raise exception 'Chỉ quản trị viên được truy cập.'; end if;
 return jsonb_build_object(
  'cohorts',coalesce((select jsonb_agg(code order by code) from public.studyt_cohorts),'[]'),
  'majors',coalesce((select jsonb_agg(name order by name) from public.studyt_majors),'[]'),
  'years',coalesce((select jsonb_agg(year order by year desc) from public.studyt_academic_years),'[]'),
  'semesters',public.studyt_list_academic_semesters(),
  'windows',coalesce((select jsonb_agg(to_jsonb(w) order by opens_at desc) from
    (select * from public.studyt_declaration_windows order by opens_at desc limit 15) w),'[]'),
  'rounds',coalesce((select jsonb_agg(to_jsonb(r) order by opens_at desc) from
    (select * from public.studyt_registration_rounds order by opens_at desc limit 50) r),'[]'),
  'survey',public.studyt_survey_current()-'due',
  'responseCount',(select count(*) from public.studyt_survey_answers where quarter=public.studyt_academic_quarter()),
  'students',coalesce((select jsonb_agg(to_jsonb(s)) from (
     select p.id,p.full_name,p.username,coalesce(nullif(u.raw_user_meta_data->>'gmail',''),u.email) email,
       r.declared,r.declared_at,r.cohort,r.major,r.status
     from public.profiles p join auth.users u on u.id=p.id left join public.studyt_student_records r on r.user_id=p.id
     where p.role<>'admin' and length(trim(p_query))>0 and
       position(lower(trim(p_query)) in lower(concat_ws(' ',p.full_name,p.username,u.email)))>0
     order by p.full_name,p.id limit 30) s),'[]'));
end; $$;

create or replace function public.studyt_academic_manage(p_action text,p_data jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare a timestamptz; b timestamptz; q date; question jsonb; yr int; term int; catalog_year int; catalog_term int; origin date;
begin
 if not public.studyt_academic_admin() then raise exception 'Chỉ quản trị viên được sửa.'; end if;
 case p_action
 when 'cohort' then
   insert into public.studyt_cohorts values(trim(p_data->>'value')) on conflict do nothing;
 when 'major' then
   insert into public.studyt_majors values(trim(p_data->>'value')) on conflict do nothing;
 when 'year' then
   yr:=(p_data->>'value')::int;
   term:=(p_data->>'semester')::int;
   insert into public.studyt_academic_years values(yr) on conflict do nothing;
   if term is not null then
     insert into public.studyt_academic_semesters(year,semester) values(yr,term) on conflict do nothing;
   end if;
 when 'student' then
   if not exists(select 1 from public.profiles where id=(p_data->>'id')::uuid and role<>'admin') then
     raise exception 'Không tìm thấy học viên.';
   end if;
   insert into public.studyt_student_records(user_id,cohort,major,status)
     values((p_data->>'id')::uuid,nullif(p_data->>'cohort',''),nullif(p_data->>'major',''),p_data->>'status')
   on conflict(user_id) do update set cohort=excluded.cohort,major=excluded.major,status=excluded.status;
 when 'declaration' then
   a:=(p_data->>'opens')::timestamptz; b:=(p_data->>'closes')::timestamptz;
   if a is null or b is null or a>=b or b<=clock_timestamp() then raise exception 'Khoảng thời gian kê khai không hợp lệ.'; end if;
   insert into public.studyt_declaration_windows(opens_at,closes_at) values(a,b);
 when 'cancel_declaration' then
   delete from public.studyt_declaration_windows where id=(p_data->>'id')::bigint;
 when 'survey' then
   q:=(p_data->>'quarter')::date;
   perform pg_advisory_xact_lock(23001);
   if q is null or q<public.studyt_academic_quarter() or q<>date_trunc('quarter',q::timestamp)::date or
      exists(select 1 from public.studyt_survey_answers where quarter=q) then
     raise exception 'Chỉ sửa được khảo sát quý hiện tại hoặc tương lai khi chưa có bài nộp.';
   end if;
   if length(trim(coalesce(p_data->>'title',''))) not between 1 and 150
      or jsonb_typeof(p_data->'questions') is distinct from 'array'
      or jsonb_array_length(p_data->'questions') not between 1 and 20 then raise exception 'Bộ câu hỏi không hợp lệ.'; end if;
   for question in select value from jsonb_array_elements(p_data->'questions') loop
     if length(trim(coalesce(question->>'prompt',''))) not between 1 and 300
        or jsonb_typeof(question->'choices') is distinct from 'array'
        or jsonb_array_length(question->'choices') not between 2 and 6
        or exists(select 1 from jsonb_array_elements(question->'choices') c
                  where jsonb_typeof(c)<>'string' or length(trim(c #>> '{}')) not between 1 and 160)
        then raise exception 'Mỗi câu cần nội dung và từ 2 đến 6 lựa chọn hợp lệ.'; end if;
   end loop;
   insert into public.studyt_surveys values(q,trim(p_data->>'title'),p_data->'questions')
   on conflict(quarter) do update set title=excluded.title,questions=excluded.questions;
 when 'round' then
   lock table public.studyt_registration_window in exclusive mode;
   a:=(p_data->>'opens')::timestamptz; b:=(p_data->>'closes')::timestamptz;
   yr:=(p_data->>'year')::int;
   if a is null or b is null or a>=b or b<=clock_timestamp() then raise exception 'Khoảng thời gian đăng ký không hợp lệ.'; end if;
   term:=(p_data->>'semester')::int;
   select coalesce((dataset->>'semesterStart')::date,date '2027-01-11'),
     (dataset->>'academicYear')::int,(dataset->>'semester')::int
     into origin,catalog_year,catalog_term from public.studyt_course_settings where id;
   catalog_year:=coalesce(catalog_year,extract(year from origin)::int-case when extract(month from origin)<8 then 1 else 0 end);
   catalog_term:=coalesce(catalog_term,public.studyt_semester_from_date(origin));
   if origin is null or yr is distinct from catalog_year or term is distinct from catalog_term then
     raise exception 'Hãy công bố danh mục lớp đúng năm học và học kỳ trước khi tạo đợt.';
   end if;
   if not exists(select 1 from public.studyt_academic_semesters s where s.year=yr and s.semester=term) then
     raise exception 'Hãy thêm năm học và học kỳ trước khi tạo đợt.';
   end if;
   if exists(select 1 from public.studyt_registration_rounds r
     where r.cohort=p_data->>'cohort' and r.major=p_data->>'major' and r.opens_at<b and a<r.closes_at) then
     raise exception 'Đã có đợt trùng thời gian cho khóa và ngành này.';
   end if;
   insert into public.studyt_registration_rounds(academic_year,cohort,major,opens_at,closes_at,semester_start,semester)
    values(yr,p_data->>'cohort',p_data->>'major',a,b,origin,term);
 when 'cancel_round' then
   lock table public.studyt_registration_window in exclusive mode;
   delete from public.studyt_registration_rounds where id=(p_data->>'id')::bigint and opens_at>clock_timestamp();
   if not found then raise exception 'Chỉ hủy được đợt chưa mở.'; end if;
 else raise exception 'Thao tác không hợp lệ.';
 end case;
end; $$;

create or replace function public.studyt_registration_status()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare w public.studyt_registration_rounds := public.studyt_my_round(); saved public.studyt_round_registrations;
 legacy jsonb;
begin
 if auth.uid() is null then return null; end if;
 legacy:=public.studyt_original_registration_status();
 if public.studyt_academic_admin() then
   return legacy || jsonb_build_object('catalogLocked',
     exists(select 1 from public.studyt_registration_window where opens_at<=now() and closes_at>now())
     or exists(select 1 from public.studyt_registration_rounds where closes_at>now()));
 end if;
 if not exists(select 1 from public.studyt_registration_rounds) then return legacy; end if;
 if w.id is null then
   return legacy || jsonb_build_object('phase','ineligible','opensAt',null,'closesAt',null);
 end if;
 select * into saved from public.studyt_round_registrations where round_id=w.id and user_id=auth.uid();
 return jsonb_build_object('roundId',w.id,'academicYear',w.academic_year,'semester',w.semester,'cohort',w.cohort,'major',w.major,
  'semesterStart',w.semester_start,'opensAt',w.opens_at,'closesAt',w.closes_at,'serverNow',now(),
  'paymentAt',w.closes_at+interval '168 hours','submittedAt',saved.submitted_at,'payment',saved.payment,
  'courses',coalesce(saved.courses,'[]'), 'phase',case when now()<w.opens_at then 'upcoming' when now()<w.closes_at then 'open' else 'closed' end,
  'paymentDue',coalesce(now()>=w.closes_at+interval '168 hours' and jsonb_array_length(saved.courses)>0 and saved.payment is null,false));
end; $$;
commit;
