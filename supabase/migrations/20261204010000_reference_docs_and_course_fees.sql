alter table public.study_docs add column if not exists is_reference boolean not null default false;

create or replace function public.studyt_save_course_fee(p_key text,p_fee jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare k text; amount numeric;
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then
   raise exception 'Chỉ quản trị viên được chỉnh biểu phí.';
 end if;
 if coalesce(p_key,'') !~ '^[0-9]{4}-[0-9]{4}\|K[0-9]{1,3}\|common$' then raise exception 'Khóa hoặc năm học không hợp lệ.'; end if;
 if substring(p_key,6,4)::int <> substring(p_key,1,4)::int + 1 then raise exception 'Năm học phải gồm hai năm liên tiếp.'; end if;
 if jsonb_typeof(p_fee) is distinct from 'object' then raise exception 'Biểu phí không hợp lệ.'; end if;
 foreach k in array array['theory','practice','repeat','improve','quality','english','minCredits','maxCredits'] loop
   if jsonb_typeof(p_fee->k) is distinct from 'number' then raise exception 'Thiếu giá trị hợp lệ: %.', k; end if;
   amount := (p_fee->>k)::numeric;
   if amount <= 0 or amount > 100000000 then raise exception 'Giá trị biểu phí ngoài giới hạn.'; end if;
 end loop;
 if (p_fee->>'maxCredits')::numeric < (p_fee->>'minCredits')::numeric then raise exception 'Tín chỉ tối đa phải từ mức tối thiểu trở lên.'; end if;
 update public.studyt_course_settings
 set fees=jsonb_set(fees,array[p_key],p_fee,true) where id;
end;
$$;
revoke all on function public.studyt_save_course_fee(text,jsonb) from public, anon, authenticated;
grant execute on function public.studyt_save_course_fee(text,jsonb) to authenticated;
