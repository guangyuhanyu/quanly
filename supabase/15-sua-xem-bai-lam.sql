-- =====================================================================
-- Bản 10.4.7 · Sửa hàm xem_bai_lam: trang "Lớp của tôi" vào bằng MÃ LỚP (lớp kèm 1-1)
-- hoặc mã học viên 8 số đều thấy kết quả bài làm (giống Sổ từ).
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run.
-- =====================================================================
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

-- kiểm tra: lớp nào đang thấy bao nhiêu bài (cột so_bai phải > 0 với lớp của Phương Thảo)
select t.ma as ma_lop, l.ten as lop, jsonb_array_length(xem_bai_lam(t.ma)) as so_bai, jsonb_array_length(xem_so_tu(t.ma)) as so_tu
from tra_cuu_lop t join lop l on l.id = t.lop_id
where l.ten ilike '%thảo%';
