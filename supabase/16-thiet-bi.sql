-- =====================================================================
-- Bản 10.6 · Ghi nhận thiết bị mở bài giảng → cảnh báo mã bị dùng chung
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- · Trang bài giảng (đã nhập mã) gửi 1 lần/ngày/thiết bị: mã 8 số + mã thiết bị ngẫu nhiên + loại máy.
-- · Chỉ ghi khi mã có thật trong hồ sơ học viên. Học viên không xem được bảng này.
-- =====================================================================
create table if not exists thiet_bi (
  ma        text not null,
  tb        text not null,
  nhan      text,
  sach      text,
  lan_dau   timestamptz default now(),
  lan_cuoi  timestamptz default now(),
  so_ngay   int default 1,
  primary key (ma, tb)
);
create index if not exists thiet_bi_cuoi_idx on thiet_bi(lan_cuoi desc);
alter table thiet_bi enable row level security;
drop policy if exists chi_thay on thiet_bi;
create policy chi_thay on thiet_bi for all to authenticated using (true) with check (true);
grant select, insert, update, delete on thiet_bi to authenticated, service_role;
revoke all on thiet_bi from anon;

create or replace function ghi_thiet_bi(p_ma text, p_tb text, p_nhan text, p_sach text)
returns void language plpgsql security definer set search_path = public as $$
declare m text := regexp_replace(coalesce(p_ma, ''), '\D', '', 'g');
        t text := left(regexp_replace(coalesce(p_tb, ''), '[^A-Za-z0-9]', '', 'g'), 40);
begin
  if m !~ '^[0-9]{8}$' or length(t) < 6 then return; end if;
  if not exists (select 1 from hoc_vien h where h.ma_hv = m or exists (select 1 from jsonb_each_text(coalesce(h.ma_hv_ds, '{}'::jsonb)) e where e.value = m)) then return; end if;
  insert into thiet_bi as x (ma, tb, nhan, sach) values (m, t, left(coalesce(p_nhan, ''), 40), left(coalesce(p_sach, ''), 10))
  on conflict (ma, tb) do update set lan_cuoi = now(), nhan = excluded.nhan, sach = excluded.sach,
    so_ngay = x.so_ngay + case when x.lan_cuoi::date < now()::date then 1 else 0 end;
end $$;
revoke all on function ghi_thiet_bi(text, text, text, text) from public;
grant execute on function ghi_thiet_bi(text, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
