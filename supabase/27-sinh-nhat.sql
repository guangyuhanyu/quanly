-- =====================================================================
-- Bản 10.29 · Thiệp + voucher sinh nhật trên trang "Lớp của tôi"
--  · Từ ngày sinh nhật đến hết tháng đó: lần đầu học viên mở trang sẽ thấy thiệp 生日快乐.
--  · Kèm voucher giảm 5% khoá tiếp theo, hạn 3 tháng kể từ ngày sinh nhật.
--  · Voucher tính là "đã dùng" khi Thầy lưu một khoá học có lý do giảm "Quà sinh nhật …"
--    (web quản lý tự điền sẵn) sau ngày sinh nhật.
-- Cần: hồ sơ học viên có ngày sinh. Chạy 1 lần: Supabase → SQL Editor → dán file này → Run.
-- =====================================================================
create or replace function xem_sinh_nhat(p_ma text, p_hv bigint default null)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare r record; v_id bigint; h record; hn date; sn date; han date; nam int; da boolean;
begin
  select * into r from _tim_ma(p_ma);
  v_id := r.v_hv;
  if v_id is null and r.v_lop is not null then
    if (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
      select hoc_vien_id into v_id from lop_hoc_vien where lop_id = r.v_lop;           -- lớp kèm 1-1
    elsif p_hv is not null and exists (select 1 from lop_hoc_vien where lop_id = r.v_lop and hoc_vien_id = p_hv) then
      v_id := p_hv;                                                                      -- lớp nhóm: bạn đã chọn tên
    end if;
  end if;
  if v_id is null then return null; end if;
  select id, ho_ten, ten_goi, ngay_sinh into h from hoc_vien where id = v_id;
  if h.ngay_sinh is null then return null; end if;
  hn := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  -- lần sinh nhật gần nhất (≤ hôm nay); 29/2 năm thường tính là 28/2
  nam := extract(year from hn)::int;
  sn := make_date(nam, extract(month from h.ngay_sinh)::int, 1)
        + (least(extract(day from h.ngay_sinh)::int, extract(day from (make_date(nam, extract(month from h.ngay_sinh)::int, 1) + interval '1 month - 1 day'))::int) - 1);
  if sn > hn then
    nam := nam - 1;
    sn := make_date(nam, extract(month from h.ngay_sinh)::int, 1)
          + (least(extract(day from h.ngay_sinh)::int, extract(day from (make_date(nam, extract(month from h.ngay_sinh)::int, 1) + interval '1 month - 1 day'))::int) - 1);
  end if;
  han := (sn + interval '3 months')::date;
  if hn > han then return null; end if;
  select exists (
    select 1 from khoa_hoc k join lop_hoc_vien x on x.lop_id = k.lop_id and x.hoc_vien_id = v_id
     where k.created_at::date >= sn and coalesce(k.giam->>'ly_do', '') ilike '%sinh nhật%'
       and ((select count(*) from lop_hoc_vien y where y.lop_id = k.lop_id) = 1
            or coalesce(k.giam->>'ly_do', '') ilike '%' || coalesce(nullif(h.ten_goi, ''), h.ho_ten) || '%'
            or coalesce(k.giam->>'ly_do', '') ilike '%' || h.ho_ten || '%')
  ) into da;
  return jsonb_build_object('ten', coalesce(nullif(h.ten_goi, ''), h.ho_ten), 'sn', sn, 'han', han, 'pt', 5,
    'thiep', hn <= (date_trunc('month', sn) + interval '1 month - 1 day')::date, 'da_dung', da);
end $$;
revoke all on function xem_sinh_nhat(text, bigint) from public;
grant execute on function xem_sinh_nhat(text, bigint) to anon, authenticated;
notify pgrst, 'reload schema';
