create or replace function public.studyt_delete_registration_round(p_id bigint)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.studyt_academic_admin() then
    raise exception 'Chỉ quản trị viên được xóa đợt đăng ký.';
  end if;

  -- Serialize with creating rounds and saving registrations.
  lock table public.studyt_registration_window in exclusive mode;
  if exists (select 1 from public.studyt_round_registrations where round_id = p_id) then
    raise exception 'Đợt đã có dữ liệu đăng ký của học viên, không thể xóa.';
  end if;
  delete from public.studyt_registration_rounds where id = p_id;
  if not found then
    raise exception 'Không tìm thấy đợt đăng ký.';
  end if;
end;
$$;

revoke all on function public.studyt_delete_registration_round(bigint) from public, anon, authenticated;
grant execute on function public.studyt_delete_registration_round(bigint) to authenticated;
