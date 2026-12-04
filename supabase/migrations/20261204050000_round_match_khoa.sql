-- StudyT v76 — Sinh viên vào được đợt đăng ký theo khóa/khoa đã kê khai; "Ngành" đổi thành "Khoa" (thêm/sửa/xoá).
-- Chạy toàn bộ tệp này một lần trong Supabase → SQL Editor.
begin;

-- Chuẩn hoá mã khóa về 2 chữ số cuối: "Khóa 24", "K24", "24", "2024" → "24"
create or replace function public.studyt_cohort_key(value text)
returns text language sql immutable set search_path='' as $$
 select nullif(right(regexp_replace(coalesce(value,''),'[^0-9]','','g'),2),'')
$$;

-- Khóa và khoa của người đang đăng nhập:
-- ưu tiên giá trị quản trị viên đã xác nhận, nếu chưa có thì lấy từ hồ sơ sinh viên đã kê khai
-- (khóa = 2 chữ số đầu của Lớp, ví dụ lớp 24DTH01 → khóa 24; khoa = mục Khoa đã kê khai).
create or replace function public.studyt_my_round()
returns public.studyt_registration_rounds language plpgsql stable security definer set search_path='' as $$
declare rec public.studyt_student_records; c text; m text; result public.studyt_registration_rounds;
begin
 if auth.uid() is null then return null; end if;
 select * into rec from public.studyt_student_records where user_id=auth.uid();
 c:=public.studyt_cohort_key(coalesce(nullif(rec.cohort,''),
      (regexp_match(trim(coalesce(rec.declared->>'class','')),'^([0-9]{2})(?![0-9])'))[1]));
 m:=lower(trim(coalesce(nullif(rec.major,''),rec.declared->>'major','')));
 if c is null then return null; end if;
 select r.* into result from public.studyt_registration_rounds r
  where public.studyt_cohort_key(r.cohort)=c
    and (coalesce(r.major,'') in ('','*') or lower(trim(r.major))=m)
  order by (now()<r.closes_at) desc,                       -- đợt đang mở / sắp mở trước
           case when now()<r.closes_at then r.opens_at end asc,
           r.closes_at desc,
           (lower(trim(coalesce(r.major,'')))=m) desc       -- đợt riêng của khoa ưu tiên hơn đợt chung
  limit 1;
 return result;
end; $$;
revoke all on function public.studyt_my_round() from public, anon;
grant execute on function public.studyt_my_round() to authenticated;

-- Sửa / xoá Khoa (bảng studyt_majors). Đổi tên thì cập nhật luôn mọi nơi đang dùng tên cũ.
create or replace function public.studyt_manage_khoa(p_action text,p_old text,p_new text default null)
returns void language plpgsql security definer set search_path='' as $$
declare o text:=trim(coalesce(p_old,'')); n text:=trim(coalesce(p_new,'')); t record;
begin
 if not public.studyt_academic_admin() then raise exception 'Chỉ quản trị viên được sửa.'; end if;
 if not exists(select 1 from public.studyt_majors where name=o) then raise exception 'Không tìm thấy khoa.'; end if;
 if p_action='rename' then
   if length(n) not between 1 and 120 then raise exception 'Tên khoa không hợp lệ.'; end if;
   if n=o then return; end if;
   if exists(select 1 from public.studyt_majors where name=n) then raise exception 'Đã có khoa này.'; end if;
   insert into public.studyt_majors(name) values(n);
   for t in select c.table_name from information_schema.columns c
            where c.table_schema='public' and c.column_name='major' and c.table_name like 'studyt\_%'
              and c.table_name<>'studyt_majors'
              and exists(select 1 from information_schema.tables x where x.table_schema='public'
                         and x.table_name=c.table_name and x.table_type='BASE TABLE') loop
     execute format('update public.%I set major=$1 where major=$2',t.table_name) using n,o;
   end loop;
   update public.studyt_student_records set declared=jsonb_set(declared,'{major}',to_jsonb(n))
    where jsonb_typeof(declared)='object' and declared->>'major'=o;
   delete from public.studyt_majors where name=o;
 elsif p_action='delete' then
   if exists(select 1 from public.studyt_registration_rounds where major=o and closes_at>now()) then
     raise exception 'Khoa đang có đợt đăng ký chưa kết thúc. Hãy xoá đợt đó trước.';
   end if;
   update public.studyt_student_records set major=null where major=o;
   for t in select c.table_name from information_schema.columns c
            where c.table_schema='public' and c.column_name='major' and c.table_name like 'studyt\_%'
              and c.table_name not in ('studyt_majors','studyt_student_records','studyt_registration_rounds')
              and exists(select 1 from information_schema.tables x where x.table_schema='public'
                         and x.table_name=c.table_name and x.table_type='BASE TABLE') loop
     execute format('delete from public.%I where major=$1',t.table_name) using o;
   end loop;
   begin
     delete from public.studyt_majors where name=o;
   exception when foreign_key_violation then
     raise exception 'Khoa vẫn đang được dùng ở đợt đăng ký cũ nên không xoá được.';
   end;
 else raise exception 'Thao tác không hợp lệ.';
 end if;
end; $$;
revoke all on function public.studyt_manage_khoa(text,text,text) from public, anon;
grant execute on function public.studyt_manage_khoa(text,text,text) to authenticated;

commit;
