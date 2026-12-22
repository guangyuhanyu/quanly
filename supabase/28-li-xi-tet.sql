-- =====================================================================
-- Bản 10.33 · Lì xì Tết 2027 (túi gấm guangyuhanyu.github.io/lixi) hiện trên trang "Lớp của tôi"
--  · Học viên mở túi gấm → Apps Script của trang lì xì ghi kết quả sang bảng li_xi_tet (khớp theo số Zalo).
--  · Từ 23 tháng Chạp (30/01/2027) đến hết tháng Giêng (07/03/2027): học viên chưa mở túi thấy nút "Mở túi gấm".
--  · Quà giảm % / tặng buổi dùng cho khoá tiếp theo, hạn 3 tháng kể từ ngày mở túi.
--  · Tính là "đã dùng" khi Thầy lưu khoá mới có lý do giảm chứa "Lì xì Tết" (web quản lý tự điền sẵn).
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run.
-- =====================================================================
create table if not exists li_xi_tet (
  id        bigserial primary key,
  sdt       text unique not null,
  ten       text,
  ma_giai   text,
  giai      text,
  ma_qua    text,
  luc       timestamptz default now()
);
alter table li_xi_tet enable row level security;
drop policy if exists li_xi_tet_thay on li_xi_tet;
create policy li_xi_tet_thay on li_xi_tet for all to authenticated using (true) with check (true);

create or replace function _so_zalo(s text) returns text language sql immutable as $$
  select case when d ~ '^84[0-9]{9}$' then '0' || substr(d, 3) else d end
  from (select regexp_replace(coalesce(s, ''), '\D', '', 'g') as d) x
$$;

-- Apps Script của trang lì xì gọi hàm này (có khoá riêng, khoá thật chỉ nằm trong Code.gs của Thầy)
create or replace function ghi_li_xi(p_khoa text, p_sdt text, p_ten text, p_ma_giai text, p_giai text, p_ma_qua text, p_luc timestamptz default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if md5(coalesce(p_khoa, '')) <> '5c32f08f1ebee79466848059113f4170' then return false; end if;
  if _so_zalo(p_sdt) !~ '^0[0-9]{9}$' then return false; end if;
  insert into li_xi_tet (sdt, ten, ma_giai, giai, ma_qua, luc)
  values (_so_zalo(p_sdt), left(p_ten, 60), p_ma_giai, p_giai, p_ma_qua, coalesce(p_luc, now()))
  on conflict (sdt) do nothing;
  return true;
end $$;
revoke all on function ghi_li_xi(text, text, text, text, text, text, timestamptz) from public;
grant execute on function ghi_li_xi(text, text, text, text, text, text, timestamptz) to anon, authenticated;

create or replace function xem_li_xi(p_ma text, p_hv bigint default null)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare r record; v_id bigint; h record; hn date; x record; han date; da boolean; mo boolean;
begin
  select * into r from _tim_ma(p_ma);
  v_id := r.v_hv;
  if v_id is null and r.v_lop is not null then
    if (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
      select hoc_vien_id into v_id from lop_hoc_vien where lop_id = r.v_lop;
    elsif p_hv is not null and exists (select 1 from lop_hoc_vien where lop_id = r.v_lop and hoc_vien_id = p_hv) then
      v_id := p_hv;
    end if;
  end if;
  if v_id is null then return null; end if;
  select id, ho_ten, ten_goi, sdt into h from hoc_vien where id = v_id;
  hn := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  mo := hn between date '2027-01-30' and date '2027-03-07';
  select * into x from li_xi_tet where sdt = _so_zalo(h.sdt) and _so_zalo(h.sdt) <> '' limit 1;
  if x.id is null then
    if not mo then return null; end if;
    return jsonb_build_object('mo', true, 'co', false, 'ten', coalesce(nullif(h.ten_goi, ''), h.ho_ten), 'sdt', _so_zalo(h.sdt));
  end if;
  han := ((x.luc at time zone 'Asia/Ho_Chi_Minh')::date + interval '3 months')::date;
  if hn > han then return null; end if;
  select exists (
    select 1 from khoa_hoc k join lop_hoc_vien y on y.lop_id = k.lop_id and y.hoc_vien_id = v_id
     where k.created_at >= x.luc and coalesce(k.giam->>'ly_do', '') ilike '%lì xì tết%'
       and ((select count(*) from lop_hoc_vien z where z.lop_id = k.lop_id) = 1
            or coalesce(k.giam->>'ly_do', '') ilike '%' || coalesce(nullif(h.ten_goi, ''), h.ho_ten) || '%'
            or coalesce(k.giam->>'ly_do', '') ilike '%' || h.ho_ten || '%')
  ) into da;
  return jsonb_build_object('mo', mo, 'co', true, 'ten', coalesce(nullif(h.ten_goi, ''), h.ho_ten), 'ma_giai', x.ma_giai, 'giai', x.giai,
    'ma_qua', x.ma_qua, 'ngay', (x.luc at time zone 'Asia/Ho_Chi_Minh')::date, 'han', han, 'da_dung', da);
end $$;
revoke all on function xem_li_xi(text, bigint) from public;
grant execute on function xem_li_xi(text, bigint) to anon, authenticated;
notify pgrst, 'reload schema';
