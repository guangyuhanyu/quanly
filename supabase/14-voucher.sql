-- =====================================================================
-- Bản 10.4 · Voucher học tập bất ngờ (1–2%, cộng dồn tối đa 10%, hạn 6 tháng)
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- Cần đã chạy file 11 (hàm _tim_ma) và 12 (bảng bai_lam).
-- · App của Thầy bốc thăm khi nhận bài nộp mới (mỗi bài chỉ tính lần nộp đầu, đạt từ 70%).
-- · Học viên chỉ XEM voucher của mình trên trang "Lớp của tôi", không tự tạo/sửa được.
-- =====================================================================
create table if not exists voucher (
  id          bigserial primary key,
  hoc_vien_id bigint references hoc_vien(id) on delete cascade,
  khoa        text unique,                      -- khoá bài nộp (khớp bai_lam.khoa) → 1 bài chỉ bốc 1 lần
  sach        text,
  bai         text,
  phan_tram   numeric(4,1) not null,
  ngay        date default current_date,
  het_han     date,
  da_xem      boolean default false,            -- học viên đã mở hộp quà chưa
  da_dung     boolean default false,
  dung_ngay   date,
  dung_khoa_id bigint,
  created_at  timestamptz default now()
);
create index if not exists voucher_hv_idx on voucher(hoc_vien_id);
alter table voucher enable row level security;
drop policy if exists chi_thay on voucher;
create policy chi_thay on voucher for all to authenticated using (true) with check (true);
grant select, insert, update, delete on voucher to authenticated, service_role;
grant usage, select on sequence voucher_id_seq to authenticated, service_role;
revoke all on voucher from anon;

-- học phí gốc + phần giảm của từng khoá (học phí trong khoá là số SAU giảm)
alter table khoa_hoc add column if not exists hoc_phi_goc numeric;
alter table khoa_hoc add column if not exists giam jsonb;   -- {pt, vc:[{bai,pt}], them, ly_do}

create or replace function _hv_cua_ma(p_ma text) returns bigint
language plpgsql security definer set search_path = public stable as $$
declare r record;
begin
  select * into r from _tim_ma(p_ma);
  if r.v_hv is null and r.v_lop is not null and (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
    select hoc_vien_id into r.v_hv from lop_hoc_vien where lop_id = r.v_lop;
  end if;
  return r.v_hv;
end $$;
revoke all on function _hv_cua_ma(text) from public, anon, authenticated;

create or replace function xem_voucher(p_ma text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare v bigint := _hv_cua_ma(p_ma);
begin
  if v is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'sach', sach, 'bai', bai, 'pt', phan_tram, 'ngay', ngay, 'het_han', het_han, 'moi', not da_xem) order by ngay)
    from voucher where hoc_vien_id = v and not da_dung and (het_han is null or het_han >= current_date)), '[]'::jsonb);
end $$;
revoke all on function xem_voucher(text) from public;
grant execute on function xem_voucher(text) to anon, authenticated;

create or replace function mo_voucher(p_ma text)
returns void language plpgsql security definer set search_path = public as $$
declare v bigint := _hv_cua_ma(p_ma);
begin
  if v is not null then update voucher set da_xem = true where hoc_vien_id = v and not da_xem; end if;
end $$;
revoke all on function mo_voucher(text) from public;
grant execute on function mo_voucher(text) to anon, authenticated;
notify pgrst, 'reload schema';
