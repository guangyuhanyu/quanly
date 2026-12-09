-- =====================================================================
-- Bản 10.7 · Nút "❓ Chưa hiểu" trên trang bài: học viên đánh dấu phần chưa hiểu → Thầy xem trong app
-- Chạy 1 lần: Supabase → SQL Editor → dán file này → Run (chạy lại nhiều lần cũng không sao)
-- =====================================================================
create table if not exists chua_hieu (
  id          bigserial primary key,
  hoc_vien_id bigint references hoc_vien(id) on delete cascade,
  ma          text,
  sach        text,
  trang       text,
  tieu_de     text,
  muc         jsonb,          -- các phần học viên tick
  ghi_chu     text,
  da_xem      boolean default false,
  created_at  timestamptz default now()
);
create index if not exists chua_hieu_moi_idx on chua_hieu(da_xem, created_at desc);
alter table chua_hieu enable row level security;
drop policy if exists chi_thay on chua_hieu;
create policy chi_thay on chua_hieu for all to authenticated using (true) with check (true);
grant select, insert, update, delete on chua_hieu to authenticated, service_role;
grant usage, select on sequence chua_hieu_id_seq to authenticated, service_role;
revoke all on chua_hieu from anon;

create or replace function gui_chua_hieu(p_ma text, p_sach text, p_trang text, p_tieu_de text, p_muc jsonb, p_ghi_chu text)
returns boolean language plpgsql security definer set search_path = public as $$
declare m text := regexp_replace(coalesce(p_ma, ''), '\D', '', 'g'); v bigint;
begin
  if m !~ '^[0-9]{8}$' then return false; end if;
  select h.id into v from hoc_vien h where h.ma_hv = m or exists (select 1 from jsonb_each_text(coalesce(h.ma_hv_ds, '{}'::jsonb)) e where e.value = m) limit 1;
  if v is null then return false; end if;
  -- chống gửi dồn: tối đa 20 lần / ngày / học viên
  if (select count(*) from chua_hieu where hoc_vien_id = v and created_at > now() - interval '1 day') >= 20 then return false; end if;
  insert into chua_hieu (hoc_vien_id, ma, sach, trang, tieu_de, muc, ghi_chu)
  values (v, m, left(coalesce(p_sach, ''), 10), left(coalesce(p_trang, ''), 120), left(coalesce(p_tieu_de, ''), 160),
          case when jsonb_typeof(p_muc) = 'array' then p_muc else '[]'::jsonb end, left(coalesce(p_ghi_chu, ''), 600));
  return true;
end $$;
revoke all on function gui_chua_hieu(text, text, text, text, jsonb, text) from public;
grant execute on function gui_chua_hieu(text, text, text, text, jsonb, text) to anon, authenticated;
notify pgrst, 'reload schema';
