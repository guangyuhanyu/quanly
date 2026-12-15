-- =====================================================================
-- Bản 10.23 · 📚 Sách & đáp án: tủ sách PDF riêng của Thầy (chỉ Thầy đăng nhập mới mở được)
-- + ghi chú vẽ trên trang, đồng bộ máy tính ↔ điện thoại
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- =====================================================================

-- kho chứa file PDF (riêng tư, tối đa 50 MB / file – giới hạn của gói miễn phí)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sach', 'sach', false, 52428800, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['application/pdf'];

drop policy if exists sach_doc on storage.objects;
drop policy if exists sach_ghi on storage.objects;
drop policy if exists sach_sua on storage.objects;
drop policy if exists sach_xoa on storage.objects;
create policy sach_doc on storage.objects for select to authenticated using (bucket_id = 'sach');
create policy sach_ghi on storage.objects for insert to authenticated with check (bucket_id = 'sach');
create policy sach_sua on storage.objects for update to authenticated using (bucket_id = 'sach');
create policy sach_xoa on storage.objects for delete to authenticated using (bucket_id = 'sach');

-- danh sách sách
create table if not exists sach (
  id          bigserial primary key,
  ten         text not null,
  nhom        text default 'HSK 1',      -- HSK 1, HSK 2, … / Khác
  loai        text default 'sach',       -- sach · bai_tap · dap_an · khac
  duong_dan   text not null,             -- đường dẫn trong kho 'sach'
  kich_thuoc  bigint,
  so_trang    int,
  muc_luc     jsonb default '{}'::jsonb, -- { "1": 5, "2": 13 }  bài → trang
  danh_dau    jsonb default '[]'::jsonb, -- [ 12, 40 ] trang đánh dấu
  trang_doc   int default 1,             -- trang đang đọc dở
  thu_tu      int default 0,
  created_at  timestamptz default now()
);

-- nét vẽ ghi chú theo từng trang
create table if not exists sach_net (
  sach_id   bigint references sach(id) on delete cascade,
  trang     int not null,
  net       jsonb default '[]'::jsonb,
  cap_nhat  timestamptz default now(),
  primary key (sach_id, trang)
);

alter table sach enable row level security;
alter table sach_net enable row level security;
drop policy if exists chi_thay on sach;
drop policy if exists chi_thay on sach_net;
create policy chi_thay on sach for all to authenticated using (true) with check (true);
create policy chi_thay on sach_net for all to authenticated using (true) with check (true);
grant select, insert, update, delete on sach, sach_net to authenticated, service_role;
grant usage, select on sequence sach_id_seq to authenticated, service_role;
revoke all on sach, sach_net from anon;
notify pgrst, 'reload schema';
