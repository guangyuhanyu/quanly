-- 20 · Kho "nhan-xet": giọng nói Thầy sửa bài (nút 🎙 Thu giọng ở trang Bài nộp)
-- Học viên nghe qua link công khai trên trang Lớp của tôi; chỉ Thầy (đã đăng nhập) được tải lên / xoá.
insert into storage.buckets (id, name, public, file_size_limit)
values ('nhan-xet', 'nhan-xet', true, 10485760)
on conflict (id) do update set public = true;

drop policy if exists "nhan-xet thay tai len" on storage.objects;
create policy "nhan-xet thay tai len" on storage.objects for insert to authenticated with check (bucket_id = 'nhan-xet');
drop policy if exists "nhan-xet thay doc" on storage.objects;
create policy "nhan-xet thay doc" on storage.objects for select to authenticated using (bucket_id = 'nhan-xet');
drop policy if exists "nhan-xet thay xoa" on storage.objects;
create policy "nhan-xet thay xoa" on storage.objects for delete to authenticated using (bucket_id = 'nhan-xet');
