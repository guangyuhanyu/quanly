-- =====================================================================
-- Bản 10.4.8 · Lớp nhóm (2–4 bạn) vào bằng MÃ LỚP: chọn tên mình trong mục
-- "Bạn là ai trong lớp?" thì trang "Lớp của tôi" hiện kết quả bài làm + lời sửa
-- của Thầy cho bạn đó. Lớp kèm 1-1 và mã học viên 8 số vẫn chạy như cũ.
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run.
-- =====================================================================
drop function if exists xem_bai_lam(text);
create or replace function xem_bai_lam(p_ma text, p_hv bigint default null)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare r record; v_id bigint;
begin
  select * into r from _tim_ma(p_ma);
  v_id := r.v_hv;
  if v_id is null and r.v_lop is not null then
    if (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
      select hoc_vien_id into v_id from lop_hoc_vien where lop_id = r.v_lop;           -- lớp kèm 1-1
    elsif p_hv is not null and exists (select 1 from lop_hoc_vien where lop_id = r.v_lop and hoc_vien_id = p_hv) then
      v_id := p_hv;                                                                      -- lớp nhóm: bạn đã chọn tên (phải thuộc đúng lớp này)
    end if;
  end if;
  if v_id is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('sach', b.sach, 'bai', b.bai, 'diem', b.diem, 'tg', b.thoi_gian, 'ngay', b.ngay,
            'sai', b.sai, 'ghi_am', b.ghi_am, 'nx', b.nhan_xet, 'nx_luc', b.nx_luc) order by b.ngay desc nulls last)
          from (select * from bai_lam where hoc_vien_id = v_id order by ngay desc nulls last limit 60) b), '[]'::jsonb);
end $$;
revoke all on function xem_bai_lam(text, bigint) from public;
grant execute on function xem_bai_lam(text, bigint) to anon, authenticated;
notify pgrst, 'reload schema';
