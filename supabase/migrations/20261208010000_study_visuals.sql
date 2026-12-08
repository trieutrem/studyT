-- StudyT v91: mục "Trực quan" trong Bài ôn (cạnh Trắc nghiệm, Tài liệu đọc).
-- Mỗi dòng = một trang ôn tập trực quan đóng gói sẵn trong thư mục /truc-quan của web, gắn với một môn học.
-- Mặc định CHƯA CÔNG BỐ: chỉ quản trị viên thấy; học viên chỉ thấy khi admin bấm "Công bố".
create table if not exists public.study_visuals (
  id text primary key,                       -- khóa của trang trong truc-quan/registry.js
  folder_id text,                            -- id môn học (study_folders.id) đang gắn
  published boolean not null default false,
  sort integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.study_visuals enable row level security;

drop policy if exists study_visuals_read on public.study_visuals;
create policy study_visuals_read on public.study_visuals for select to anon, authenticated
  using (published or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists study_visuals_admin_write on public.study_visuals;
create policy study_visuals_admin_write on public.study_visuals for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

grant select on public.study_visuals to anon, authenticated;
grant insert, update, delete on public.study_visuals to authenticated;

-- Gắn sẵn 3 trang vào môn học có tên phù hợp (nếu đã có), luôn ở trạng thái chưa công bố.
insert into public.study_visuals (id, folder_id, published, sort) values
  ('th-mang-may-tinh', (select f.id::text from public.study_folders f where f.title ilike '%mạng máy tính%' order by (f.title ilike '%thực hành%') desc limit 1), false, 1),
  ('th-csdl',          (select f.id::text from public.study_folders f where f.title ilike '%thực hành%' and f.title ilike '%cơ sở dữ liệu%' limit 1), false, 2),
  ('csdl',             (select f.id::text from public.study_folders f where f.title ilike '%cơ sở dữ liệu%' and f.title not ilike '%thực hành%' limit 1), false, 3)
on conflict (id) do nothing;
