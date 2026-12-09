-- =====================================================================
-- Bản 10.8 · Gửi trang bài giảng Thầy đã ghi chú (bộ công cụ giáo viên) lên trang "Lớp của tôi"
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- · Ảnh lưu ở kho "ghi-chu" (Storage). Đường dẫn ảnh là chuỗi ngẫu nhiên khó đoán; chỉ Thầy (đã đăng nhập) được tải lên / xoá.
-- · Học viên xem qua hàm xem_ghi_chu(mã): chỉ thấy ảnh của lớp mình.
-- =====================================================================
insert into storage.buckets (id, name, public) values ('ghi-chu', 'ghi-chu', true)
  on conflict (id) do update set public = true;

drop policy if exists "ghi-chu thay tai len" on storage.objects;
create policy "ghi-chu thay tai len" on storage.objects for insert to authenticated with check (bucket_id = 'ghi-chu');
drop policy if exists "ghi-chu thay sua" on storage.objects;
create policy "ghi-chu thay sua" on storage.objects for update to authenticated using (bucket_id = 'ghi-chu');
drop policy if exists "ghi-chu thay xoa" on storage.objects;
create policy "ghi-chu thay xoa" on storage.objects for delete to authenticated using (bucket_id = 'ghi-chu');

create table if not exists ghi_chu_buoi (
  id          bigserial primary key,
  lop_id      bigint references lop(id) on delete cascade,
  buoi_id     bigint references buoi_hoc(id) on delete set null,
  ngay        date default current_date,
  duong_dan   text not null,          -- đường dẫn trong kho ghi-chu
  sach        text,
  trang       text,
  tieu_de     text,
  thu_tu      int default 0,
  created_at  timestamptz default now()
);
create index if not exists ghi_chu_buoi_lop_idx on ghi_chu_buoi(lop_id, ngay desc);
alter table ghi_chu_buoi enable row level security;
drop policy if exists chi_thay on ghi_chu_buoi;
create policy chi_thay on ghi_chu_buoi for all to authenticated using (true) with check (true);
grant select, insert, update, delete on ghi_chu_buoi to authenticated, service_role;
grant usage, select on sequence ghi_chu_buoi_id_seq to authenticated, service_role;
revoke all on ghi_chu_buoi from anon;

create or replace function xem_ghi_chu(p_ma text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare r record; ds bigint[];
begin
  select * into r from _tim_ma(p_ma);
  if r.v_lop is not null then ds := array[r.v_lop];
  elsif r.v_hv is not null then select array_agg(lop_id) into ds from lop_hoc_vien where hoc_vien_id = r.v_hv;
  end if;
  if ds is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'lop_id', g.lop_id, 'ngay', g.ngay, 'anh', g.duong_dan, 'sach', g.sach, 'tieu_de', g.tieu_de)
            order by g.ngay desc, g.created_at, g.thu_tu)
          from (select * from ghi_chu_buoi where lop_id = any(ds) order by ngay desc, created_at desc limit 300) g), '[]'::jsonb);
end $$;
revoke all on function xem_ghi_chu(text) from public;
grant execute on function xem_ghi_chu(text) to anon, authenticated;
notify pgrst, 'reload schema';
