-- 19 · Cho app quản lý đọc danh sách ảnh trong kho 'ghi-chu' để tự dọn ảnh cũ hơn 6 tháng
-- (Supabase yêu cầu quyền đọc + quyền xoá mới xoá được ảnh). Chạy 1 lần trong SQL Editor.
drop policy if exists "ghi-chu thay doc" on storage.objects;
create policy "ghi-chu thay doc" on storage.objects for select to authenticated using (bucket_id = 'ghi-chu');
