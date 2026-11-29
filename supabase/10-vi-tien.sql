-- Bản 7.4 · Ví tiền cho mục Chi tiêu
-- Thêm cột "vi" (ví chi/nhận) và "vi_den" (ví nhận khi chuyển giữa ví) vào bảng chi_tieu.
-- Chạy 1 lần trong Supabase → SQL Editor → Run. Không ảnh hưởng dữ liệu cũ.
alter table chi_tieu add column if not exists vi text;
alter table chi_tieu add column if not exists vi_den text;
-- loai giờ có thể là 'chi' | 'thu' | 'chuyen'
notify pgrst, 'reload schema';
