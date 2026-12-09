-- =====================================================================
-- Bản 10.3 · Sổ từ cần ôn hiện trên trang "Lớp của tôi" (học viên tự ôn bằng thẻ)
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- Cần đã chạy file 11 (bảng so_tu, hàm _tim_ma) và file 12.
-- Học viên chỉ XEM từ của chính mình; tiến độ ôn của Thầy (bước, hạn, đã thuộc) không bị đổi.
-- =====================================================================
create or replace function xem_so_tu(p_ma text)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare r record;
begin
  select * into r from _tim_ma(p_ma);
  -- lớp kèm 1-1: mã lớp cũng chính là của riêng học viên đó
  if r.v_hv is null and r.v_lop is not null and (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
    select hoc_vien_id into r.v_hv from lop_hoc_vien where lop_id = r.v_lop;
  end if;
  if r.v_hv is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('tu', t.tu, 'py', t.py, 'nghia', t.nghia, 'nguon', t.nguon, 'lan_sai', t.lan_sai)
            order by t.lan_sai desc nulls last, t.created_at desc)
          from (select * from so_tu where hoc_vien_id = r.v_hv and not coalesce(da_thuoc, false)
                order by created_at desc limit 300) t), '[]'::jsonb);
end $$;
revoke all on function xem_so_tu(text) from public;
grant execute on function xem_so_tu(text) to anon, authenticated;
notify pgrst, 'reload schema';
