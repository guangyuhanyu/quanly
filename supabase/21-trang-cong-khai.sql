-- 21 · Bảng "cong_khai": dữ liệu Thầy cho phép ai cũng xem (hiện dùng cho trang Lịch trống)
-- App quản lý tự cập nhật; trang guangyuhanyu.github.io/lich-trong/ chỉ đọc. Không chứa tên học viên.
create table if not exists cong_khai (
  khoa text primary key,
  du_lieu jsonb not null default '{}'::jsonb,
  cap_nhat timestamptz not null default now()
);
alter table cong_khai enable row level security;
drop policy if exists cong_khai_doc on cong_khai;
create policy cong_khai_doc on cong_khai for select to anon, authenticated using (true);
drop policy if exists cong_khai_thay on cong_khai;
create policy cong_khai_thay on cong_khai for all to authenticated using (true) with check (true);
grant select on cong_khai to anon, authenticated;
grant insert, update, delete on cong_khai to authenticated;
notify pgrst, 'reload schema';
