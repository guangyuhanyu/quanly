-- =====================================================================
-- Bản 10.2 · Kết quả bài làm + nhận xét của Thầy hiện trên trang "Lớp của tôi"
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- Cần đã chạy file 11 trước (dùng hàm _tim_ma).
-- =====================================================================
create table if not exists bai_lam (
  khoa        text primary key,                 -- sách|trang|thời gian|tên (khớp 1 dòng trong Sheet kết quả)
  hoc_vien_id bigint references hoc_vien(id) on delete cascade,
  sach        text,                             -- 'HSK 1', 'HSK 2', 'HSK 3'
  bai         text,
  diem        text,
  thoi_gian   text,
  ngay        timestamptz,
  sai         jsonb,                            -- danh sách câu sai
  ghi_am      jsonb,
  nhan_xet    text,
  nx_luc      timestamptz,
  created_at  timestamptz default now()
);
create index if not exists bai_lam_hv_idx on bai_lam(hoc_vien_id, ngay desc);
alter table bai_lam enable row level security;
drop policy if exists chi_thay on bai_lam;
create policy chi_thay on bai_lam for all to authenticated using (true) with check (true);
grant select, insert, update, delete on bai_lam to authenticated, service_role;
revoke all on bai_lam from anon;

-- Học viên xem kết quả CỦA MÌNH: vào bằng mã học viên 8 số, hoặc mã lớp của lớp kèm 1-1 (lớp nhóm vào bằng mã lớp chung thì không xem được bài của người khác)
create or replace function xem_bai_lam(p_ma text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare r record;
begin
  select * into r from _tim_ma(p_ma);
  -- lớp kèm 1-1: mã lớp cũng chính là của riêng học viên đó
  if r.v_hv is null and r.v_lop is not null and (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
    select hoc_vien_id into r.v_hv from lop_hoc_vien where lop_id = r.v_lop;
  end if;
  if r.v_hv is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('sach', b.sach, 'bai', b.bai, 'diem', b.diem, 'tg', b.thoi_gian, 'ngay', b.ngay,
            'sai', b.sai, 'ghi_am', b.ghi_am, 'nx', b.nhan_xet, 'nx_luc', b.nx_luc) order by b.ngay desc nulls last)
          from (select * from bai_lam where hoc_vien_id = r.v_hv order by ngay desc nulls last limit 60) b), '[]'::jsonb);
end $$;
revoke all on function xem_bai_lam(text) from public;
grant execute on function xem_bai_lam(text) to anon, authenticated;
notify pgrst, 'reload schema';
