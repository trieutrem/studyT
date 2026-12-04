-- StudyT v64: đồng bộ "Sổ tay & thẻ nhớ" (sổ tay, flashcard, phiên học, kết quả thi tự ghi) giữa các thiết bị.
-- Mỗi tài khoản có đúng 1 dòng. Client chỉ đọc/ghi qua 2 hàm RPC bên dưới, không truy cập bảng trực tiếp.
-- `rev` dùng để chống ghi đè: chỉ lưu được khi client gửi đúng rev hiện tại (optimistic locking).

create table if not exists public.studyt_workspaces (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  rev        integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint studyt_workspaces_data_object check (jsonb_typeof(data) = 'object'),
  constraint studyt_workspaces_data_size  check (pg_column_size(data) <= 4194304)
);
alter table public.studyt_workspaces enable row level security;
revoke all on public.studyt_workspaces from public, anon, authenticated;

-- Đọc dữ liệu của chính mình. Trả về {"data": {...}, "rev": n, "updated_at": ...} hoặc {"data": null, "rev": 0} nếu chưa có.
create or replace function public.studyt_workspace_get()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare r record;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select w.data, w.rev, w.updated_at into r from public.studyt_workspaces w where w.user_id = auth.uid();
  if not found then return jsonb_build_object('data', null, 'rev', 0); end if;
  return jsonb_build_object('data', r.data, 'rev', r.rev, 'updated_at', r.updated_at);
end;
$$;
revoke all on function public.studyt_workspace_get() from public, anon;
grant execute on function public.studyt_workspace_get() to authenticated;

-- Lưu dữ liệu. p_rev phải bằng rev hiện tại trên máy chủ (0 nếu chưa có dòng).
-- Trả về {"ok": true, "rev": rev_mới} hoặc {"ok": false, "rev": rev_hiện_tại} khi thiết bị khác vừa lưu trước.
create or replace function public.studyt_workspace_save(p_data jsonb, p_rev integer)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare uid uuid := auth.uid(); new_rev integer; cur_rev integer;
begin
  if uid is null then raise exception 'Sign in required'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Invalid workspace payload'; end if;
  if pg_column_size(p_data) > 4194304 then raise exception 'Workspace too large (max 4 MB)'; end if;

  if coalesce(p_rev, 0) = 0 then
    insert into public.studyt_workspaces(user_id, data, rev, updated_at)
      values (uid, p_data, 1, now())
      on conflict (user_id) do nothing
      returning rev into new_rev;
  else
    update public.studyt_workspaces
       set data = p_data, rev = rev + 1, updated_at = now()
     where user_id = uid and rev = p_rev
     returning rev into new_rev;
  end if;

  if new_rev is null then
    select rev into cur_rev from public.studyt_workspaces where user_id = uid;
    return jsonb_build_object('ok', false, 'rev', coalesce(cur_rev, 0));
  end if;
  return jsonb_build_object('ok', true, 'rev', new_rev);
end;
$$;
revoke all on function public.studyt_workspace_save(jsonb, integer) from public, anon;
grant execute on function public.studyt_workspace_save(jsonb, integer) to authenticated;
