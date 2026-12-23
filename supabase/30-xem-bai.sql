-- 30 · Tiến độ xem bài: học viên mở bài giảng / bài tập trên web bài học → ghi lại
-- (chỉ ghi khi mã 8 số là mã của một học viên; mã của Thầy không ghi)

create table if not exists public.xem_bai (
  id bigserial primary key,
  hoc_vien_id bigint not null references public.hoc_vien(id) on delete cascade,
  khoa text not null,            -- repo: h1..h4, q1..q5
  trang text not null,           -- tên file, vd bai-giang-bai12.html
  lan_dau timestamptz not null default now(),
  lan_cuoi timestamptz not null default now(),
  so_lan int not null default 1,
  unique (hoc_vien_id, khoa, trang)
);
alter table public.xem_bai enable row level security;
drop policy if exists xem_bai_thay on public.xem_bai;
create policy xem_bai_thay on public.xem_bai for all to authenticated using (true) with check (true);

create or replace function public.ghi_xem_bai(p_ma text, p_khoa text, p_trang text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare r record; v_k text := lower(left(coalesce(p_khoa, ''), 8)); v_t text := left(coalesce(p_trang, ''), 120);
begin
  if v_k !~ '^[hq][0-9]$' or v_t !~ '^[A-Za-z0-9._-]+\.html$' or v_t = 'index.html' then return jsonb_build_object('ok', false); end if;
  select * into r from _tim_ma(p_ma);
  if r.v_hv is null then return jsonb_build_object('ok', false); end if;   -- chỉ mã học viên
  insert into xem_bai (hoc_vien_id, khoa, trang) values (r.v_hv, v_k, v_t)
  on conflict (hoc_vien_id, khoa, trang) do update
    set lan_cuoi = now(),
        so_lan = xem_bai.so_lan + case when xem_bai.lan_cuoi < now() - interval '30 minutes' then 1 else 0 end;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.xem_tien_do(p_ma text, p_hv bigint default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r record; v_id bigint;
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
  if v_id is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('khoa', khoa, 'trang', trang, 'lan_dau', lan_dau, 'lan_cuoi', lan_cuoi, 'so_lan', so_lan) order by lan_cuoi desc)
                     from xem_bai where hoc_vien_id = v_id), '[]'::jsonb);
end $$;

grant execute on function public.ghi_xem_bai(text, text, text) to anon, authenticated;
grant execute on function public.xem_tien_do(text, bigint) to anon, authenticated;
