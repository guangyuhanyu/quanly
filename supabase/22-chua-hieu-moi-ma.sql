-- =====================================================================
-- Bản 10.22 · "❓ Chưa hiểu": nhận cả khi mã chưa gắn với học viên nào trong app
-- (VD mã của Thầy dùng để thử, hoặc mã cấp trong Google Sheet nhưng chưa nhập vào app)
-- → trước đây báo "Chưa gửi được"; giờ vẫn lưu, Thầy thấy kèm mã.
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run
-- =====================================================================
create or replace function gui_chua_hieu(p_ma text, p_sach text, p_trang text, p_tieu_de text, p_muc jsonb, p_ghi_chu text)
returns boolean language plpgsql security definer set search_path = public as $$
declare m text := regexp_replace(coalesce(p_ma, ''), '\D', '', 'g'); v bigint;
begin
  if m !~ '^[0-9]{8}$' then return false; end if;
  select h.id into v from hoc_vien h where h.ma_hv = m or exists (select 1 from jsonb_each_text(coalesce(h.ma_hv_ds, '{}'::jsonb)) e where e.value = m) limit 1;
  -- chống gửi dồn: tối đa 20 lần / ngày / mã
  if (select count(*) from chua_hieu where ma = m and created_at > now() - interval '1 day') >= 20 then return false; end if;
  insert into chua_hieu (hoc_vien_id, ma, sach, trang, tieu_de, muc, ghi_chu)
  values (v, m, left(coalesce(p_sach, ''), 10), left(coalesce(p_trang, ''), 120), left(coalesce(p_tieu_de, ''), 160),
          case when jsonb_typeof(p_muc) = 'array' then p_muc else '[]'::jsonb end, left(coalesce(p_ghi_chu, ''), 600));
  return true;
end $$;
revoke all on function gui_chua_hieu(text, text, text, text, jsonb, text) from public;
grant execute on function gui_chua_hieu(text, text, text, text, jsonb, text) to anon, authenticated;
notify pgrst, 'reload schema';
