-- 29 · Học viên tự ôn "Sổ từ cần ôn" trong trang Lớp của tôi, kết quả lưu lên máy chủ
-- Cùng nhịp với "Ôn nhanh đầu buổi": đúng → bước +1 (hẹn 3 ngày, rồi 7 ngày), đủ 3 lần đúng → đã thuộc;
-- sai → về bước 0, hẹn ngày mai, cộng 1 lần sai.

create or replace function public._hv_so_tu(p_ma text)
returns bigint language plpgsql stable security definer set search_path = public as $$
declare r record;
begin
  select * into r from _tim_ma(p_ma);
  if r.v_hv is null and r.v_lop is not null and (select count(*) from lop_hoc_vien where lop_id = r.v_lop) = 1 then
    select hoc_vien_id into r.v_hv from lop_hoc_vien where lop_id = r.v_lop;
  end if;
  return r.v_hv;
end $$;
revoke all on function public._hv_so_tu(text) from public, anon, authenticated;

create or replace function public.xem_so_tu(p_ma text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_hv bigint := _hv_so_tu(p_ma);
begin
  if v_hv is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('tu', t.tu, 'py', t.py, 'nghia', t.nghia, 'nguon', t.nguon,
                                                       'lan_sai', t.lan_sai, 'buoc', coalesce(t.buoc, 0), 'han', t.han)
            order by t.lan_sai desc nulls last, t.created_at desc)
          from (select * from so_tu where hoc_vien_id = v_hv and not coalesce(da_thuoc, false)
                order by created_at desc limit 300) t), '[]'::jsonb);
end $$;

create or replace function public.on_so_tu(p_ma text, p_tu text, p_dung boolean)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare v_hv bigint := _hv_so_tu(p_ma); v_buoc int; v_han date; v_thuoc boolean;
begin
  if v_hv is null or coalesce(trim(p_tu), '') = '' then return jsonb_build_object('ok', false); end if;
  if not exists (select 1 from so_tu where hoc_vien_id = v_hv and tu = p_tu and not coalesce(da_thuoc, false)) then return jsonb_build_object('ok', false); end if;
  select coalesce(max(buoc), 0) into v_buoc from so_tu where hoc_vien_id = v_hv and tu = p_tu and not coalesce(da_thuoc, false);
  if p_dung then
    v_buoc := v_buoc + 1; v_thuoc := v_buoc >= 3;
    v_han := current_date + case when v_buoc = 1 then 3 else 7 end;
    update so_tu set buoc = v_buoc, han = v_han, da_thuoc = v_thuoc
      where hoc_vien_id = v_hv and tu = p_tu and not coalesce(da_thuoc, false);
  else
    v_buoc := 0; v_thuoc := false; v_han := current_date + 1;
    update so_tu set buoc = 0, han = v_han, lan_sai = coalesce(lan_sai, 0) + 1
      where hoc_vien_id = v_hv and tu = p_tu and not coalesce(da_thuoc, false);
  end if;
  return jsonb_build_object('ok', true, 'buoc', v_buoc, 'han', v_han, 'da_thuoc', v_thuoc);
end $$;
grant execute on function public.xem_so_tu(text) to anon, authenticated;
grant execute on function public.on_so_tu(text, text, boolean) to anon, authenticated;
