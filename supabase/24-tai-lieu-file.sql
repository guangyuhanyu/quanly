-- =====================================================================
-- Bản 10.28 · Kho tài liệu: tải thẳng file PDF (bài note, đề…) lên cho học viên
-- File lưu ở kho "tai-lieu" (Storage). Đường dẫn là chuỗi ngẫu nhiên khó đoán (giống link Drive
-- "ai có link đều xem được"); chỉ Thầy (đã đăng nhập) được tải lên / xoá.
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('tai-lieu', 'tai-lieu', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "tai-lieu thay tai len" on storage.objects;
create policy "tai-lieu thay tai len" on storage.objects for insert to authenticated with check (bucket_id = 'tai-lieu');
drop policy if exists "tai-lieu thay sua" on storage.objects;
create policy "tai-lieu thay sua" on storage.objects for update to authenticated using (bucket_id = 'tai-lieu');
drop policy if exists "tai-lieu thay xoa" on storage.objects;
create policy "tai-lieu thay xoa" on storage.objects for delete to authenticated using (bucket_id = 'tai-lieu');
drop policy if exists "tai-lieu thay xem" on storage.objects;
create policy "tai-lieu thay xem" on storage.objects for select to authenticated using (bucket_id = 'tai-lieu');
