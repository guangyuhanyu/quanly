/* =========================================================
   VÍ TIỀN & TÀI SẢN (bản 7.4)
   - Ví: cai_dat 'vi_tien' = [{ id, ten, loai:'dung'|'tk', so_du, moc_ngay, moc_ts, mac_dinh, nhan:'ck'|'tm'|'', lai, gui, dao_han }]
     so_du = số dư Thầy nhập lúc moc (cuối ngày moc_ngay, tính cả giao dịch tạo trước moc_ts).
   - Giao dịch chi_tieu có thêm cột vi (ví chi/nhận) và vi_den (ví nhận khi loai = 'chuyen').
   - Học phí ghi ở lớp (thanh_toan) tự cộng vào ví nhận học phí (chuyển khoản → ví nhan 'ck', tiền mặt → ví nhan 'tm').
   - "Giữ hộ học viên" = học phí đã thu của các buổi chưa dạy (tongHienTai().chuaThucHien).
   - Chi cố định: cai_dat 'chi_co_dinh' = [{ id, ten, so_tien, danh_muc, ngay, vi }]; đã ghi tháng nào: cai_dat 'cd_da_ghi' = { 'YYYY-MM': [id] }.
   - Dự chi theo mục: cai_dat 'du_chi_muc' = { danh_muc: số tiền mỗi tháng }.
   ========================================================= */
const dsVi = () => (caiDat('vi_tien', []) || []).filter(v => !v.an);
const viTheoId = id => dsVi().find(v => v.id === id);
const viMacDinh = () => { const ds = dsVi().filter(v => v.loai !== 'tk'); return ds.find(v => v.mac_dinh) || ds[0] || null; };
const viNhan = ht => { const ds = dsVi(), tm = /mặt/i.test(ht || ''); return ds.find(v => v.nhan === (tm ? 'tm' : 'ck')) || (tm ? null : ds.find(v => v.nhan === 'ck')) || null; };
const coVi = () => dsVi().length > 0;
/* ví trích tiền tiết kiệm: ưu tiên ví tên Vietinbank */
const viTietKiem = () => dsVi().find(v => /vietin/i.test(v.ten || '')) || viMacDinh();
async function khoiTaoTruVi() { if (caiDat('tq_tru_vi', null) || !coVi()) return; const v = viTietKiem(); if (v) await luuCaiDat('tq_tru_vi', { vi: v.id, tu: homNay() }); }
/* ghi chi_tieu; nếu Supabase chưa có cột vi/vi_den (chưa chạy SQL 10) thì báo rõ */
async function luuCT(row, id) {
  try { const r = id != null ? await DBX.update('chi_tieu', id, row) : await DBX.insert('chi_tieu', row);
    if (id != null) { const i = S.chi_tieu.findIndex(x => x.id === id); S.chi_tieu[i] = r; } else S.chi_tieu.push(r); lamMoi(); return r;
  } catch (e) {
    if (/vi(_den)?'? column|column .*vi/i.test(e.message || '')) toast('Supabase chưa có cột "ví". Thầy chạy file <b>supabase/10-vi-tien.sql</b> trong SQL Editor rồi tải lại trang nhé.', 'loi');
    else baoLoi(e);
    throw e;
  }
}
/* cảnh báo nhẹ khi tiêu lấn vào học phí giữ hộ */
function canhGiuHo() { if (!coVi()) return; const t = tongVi(), that = t.dung - giuHo(); if (that < 0) setTimeout(() => toast(`⚠️ Tiền thật đang âm ${tien(-that)} – khoản này đang tiêu vào học phí giữ hộ học viên.`, 'canh'), 400); }
async function luuDsVi(ds) { await luuCaiDat('vi_tien', ds); lamMoi(); }

/* mọi dòng tiền chạm vào ví: { ngay, ts, vi, so (+/−) } */
function dongTien() {
  const ra = [], md = viMacDinh();
  (S.chi_tieu || []).forEach(x => {
    const ts = x.created_at ? Date.parse(x.created_at) : 0, so = Number(x.so_tien) || 0;
    if (x.loai === 'chuyen') { if (x.vi) ra.push({ ngay: x.ngay, ts, vi: x.vi, so: -so }); if (x.vi_den) ra.push({ ngay: x.ngay, ts, vi: x.vi_den, so }); return; }
    const vi = x.vi || (md && md.id); if (!vi) return;
    ra.push({ ngay: x.ngay, ts, vi, so: x.loai === 'thu' ? so : -so });
  });
  (S.thanh_toan || []).forEach(t => { const v = viNhan(t.hinh_thuc); if (v) ra.push({ ngay: t.ngay, ts: t.created_at ? Date.parse(t.created_at) : 0, vi: v.id, so: Number(t.so_tien) || 0 }); });
  /* góp/rút quỹ tiết kiệm (bản 10.0.6): lần góp có ghi ví thì trừ ví đó, rút thì cộng lại */
  (typeof dsQuy === 'function' ? dsQuy() : []).forEach(q => (q.ghi || []).forEach(g => { if (g.vi) ra.push({ ngay: g.ngay, ts: Number(String(g.id).replace(/\D/g, '')) || 0, vi: g.vi, so: -(Number(g.so_tien) || 0) }); }));
  /* thói quen tiết kiệm (đơn vị đ) từ ngày bật: tiền bỏ ống mỗi ngày trừ khỏi ví */
  const tv = caiDat('tq_tru_vi', null);
  if (tv && tv.vi) { const ids = new Set((S.thoi_quen || []).filter(h => h.don_vi === 'đ').map(h => h.id));
    (S.thoi_quen_nhat_ky || []).forEach(x => { if (ids.has(x.thoi_quen_id) && x.ngay >= tv.tu) ra.push({ ngay: x.ngay, ts: 0, vi: tv.vi, so: -(Number(x.gia_tri) || 0) }); }); }
  return ra;
}
const sauMoc = (d, v) => d.ngay > v.moc_ngay || (d.ngay === v.moc_ngay && (!d.ts || d.ts > (v.moc_ts || 0)));
/* số dư ví cuối ngày `den` (mặc định: bây giờ) */
function soDuVi(v, den, dt) {
  dt = dt || dongTien(); const cua = dt.filter(d => d.vi === v.id), so0 = Number(v.so_du) || 0;
  if (!den) return so0 + cua.filter(d => sauMoc(d, v)).reduce((s, d) => s + d.so, 0);
  if (den >= v.moc_ngay) return so0 + cua.filter(d => sauMoc(d, v) && d.ngay <= den).reduce((s, d) => s + d.so, 0);
  return so0 - cua.filter(d => !sauMoc(d, v) && d.ngay > den).reduce((s, d) => s + d.so, 0);
}
function tongVi(den) {
  const dt = dongTien(); let dung = 0, tk = 0;
  dsVi().forEach(v => { const s = soDuVi(v, den, dt); if (v.loai === 'tk') tk += s; else dung += s; });
  return { dung, tk, tong: dung + tk };
}
/* học phí giữ hộ: hôm nay lấy đúng số "chưa thực hiện"; ngày trong quá khứ ước tính = học phí đã thu − học phí buổi đã dạy */
function giuHo(den) {
  if (!den || den >= homNay()) return Math.max(0, tongHienTai().chuaThucHien);
  const thu = S.thanh_toan.filter(t => t.ngay <= den).reduce((s, t) => s + t.so_tien, 0);
  const day = S.buoi_hoc.filter(b => tinhBuoi(b) && b.ngay <= den).reduce((s, b) => s + doanhThuBuoi(b), 0);
  return Math.max(0, thu - day);
}
const laiDuKien = v => { if (v.loai !== 'tk' || !v.lai || !v.gui || !v.dao_han) return 0; const ngay = (s2d(v.dao_han) - s2d(v.gui)) / 864e5; return Math.round(soDuVi(v) * Number(v.lai) / 100 * ngay / 365); };

/* ---------- khối Ví & tài sản trên trang Chi tiêu ---------- */
function theViTaiSan() {
  if (!coVi()) return `<section class="the-giay vt-bat-dau"><div><h2 class="co-icon">${ICON['tai-chinh']}Theo dõi tiền thật đang có</h2>
    <p class="mo">Thầy nhập số dư hiện tại của từng ví (tiền mặt, tài khoản ngân hàng, tiết kiệm gửi bank…). Từ đó web tự cộng trừ theo chi tiêu và học phí, và tách riêng phần học phí giữ hộ học viên.</p></div>
    <button class="nut chinh" data-act="vt-sua">＋ Nhập số dư các ví</button></section>`;
  const dt = dongTien(), t = tongVi(), gh = giuHo(), that = t.dung - gh;
  return `<section class="the-giay vt">
    <div class="vt-tong">
      <div class="vt-so chinh ${that < 0 ? 'canh' : ''}"><span>Tiền thật sự của Thầy</span><b>${tien(that)}</b><small>${that < 0 ? `đang dùng trước <b>${tien(-that)}</b> học phí của buổi chưa dạy` : 'đã trừ học phí giữ hộ học viên'}</small></div>
      <div class="vt-phep"><div><span>Tiền đang có</span><b>${tien(t.dung)}</b></div><div><span>− Giữ hộ học viên</span><b>${tien(gh)}</b><small>học phí các buổi chưa dạy</small></div>${t.tk ? `<div><span>Tiết kiệm (không tiêu)</span><b>${tien(t.tk)}</b></div>` : ''}<div class="dam"><span>Tổng tài sản</span><b>${tien(t.tong)}</b></div></div>
    </div>
    <div class="vt-ds">${dsVi().map(v => { const s = soDuVi(v, null, dt), dh = v.loai === 'tk' && v.dao_han ? Math.round((s2d(v.dao_han) - s2d(homNay())) / 864e5) : null;
      return `<div class="vt-vi ${v.loai === 'tk' ? 'tk' : ''}"><div><b>${esc(v.ten)}</b><small>${v.loai === 'tk' ? `Tiết kiệm${v.lai ? ` · ${v.lai}%/năm` : ''}${v.dao_han ? ` · đáo hạn ${ngayNgan(v.dao_han)}${dh != null && dh >= 0 && dh <= 30 ? ` (còn ${dh} ngày)` : ''}` : ''}${laiDuKien(v) ? ` · lãi dự kiến ${tienGon(laiDuKien(v))}` : ''}` : [v.mac_dinh ? 'ví mặc định' : '', v.nhan === 'ck' ? 'nhận học phí CK' : v.nhan === 'tm' ? 'nhận học phí tiền mặt' : ''].filter(Boolean).join(' · ') || 'ví tiêu'}</small></div>
        <strong class="${s < 0 ? 'chu-do' : ''}">${tien(s)}</strong><button class="nut nho" data-act="vt-doi-soat" data-id="${esc(v.id)}" title="Nhập số dư thật để khớp">Đối soát</button></div>`; }).join('')}</div>
    <div class="nhom-nut"><button class="nut nho" data-act="vt-chuyen">⇄ Chuyển giữa ví</button><button class="nut nho" data-act="vt-sua">✎ Sửa ví</button>${(() => { const ls = caiDat('doi_soat_cuoi', null); const n = ls ? Math.round((s2d(homNay()) - s2d(ls)) / 864e5) : null; return n == null || n >= 14 ? `<small class="mo">${n == null ? 'Chưa đối soát lần nào' : `Đối soát lần cuối ${n} ngày trước`} – nên đối soát 1–2 tuần một lần.</small>` : ''; })()}</div>
  </section>`;
}

/* ---------- sửa danh sách ví ---------- */
function moSuaVi() {
  const ds = (caiDat('vi_tien', []) || []).filter(v => !v.an);
  const mau = ds.length ? ds : [
    { id: 'tm', ten: 'Tiền mặt', loai: 'dung', nhan: 'tm' }, { id: 'nh', ten: 'TK VietinBank', loai: 'dung', mac_dinh: true, nhan: 'ck' },
    { id: 'tk1', ten: 'Tiết kiệm gửi bank', loai: 'tk' }];
  const dong = (v, i) => `<div class="vt-dong" data-i="${i}">
      <input name="ten" value="${esc(v.ten || '')}" placeholder="Tên ví">
      <select name="loai"><option value="dung">Ví tiêu</option><option value="tk" ${v.loai === 'tk' ? 'selected' : ''}>Tiết kiệm</option></select>
      <span class="o-tinh"><input data-so data-tinh name="so_du" value="${v.id && ds.length ? Math.round(soDuVi(v)) : ''}" placeholder="Số dư hiện tại"></span>
      <select name="nhan"><option value="">—</option><option value="ck" ${v.nhan === 'ck' ? 'selected' : ''}>Nhận học phí CK</option><option value="tm" ${v.nhan === 'tm' ? 'selected' : ''}>Nhận học phí tiền mặt</option></select>
      <label class="vt-md"><input type="radio" name="mac_dinh" value="${i}" ${v.mac_dinh ? 'checked' : ''}> mặc định</label>
      <div class="vt-tk-o"><label>Lãi %/năm<input name="lai" inputmode="decimal" value="${v.lai || ''}" placeholder="VD 5,5"></label><label>Ngày gửi<input type="date" name="gui" value="${v.gui || ''}"></label><label>Đáo hạn<input type="date" name="dao_han" value="${v.dao_han || ''}"></label></div>
      <button type="button" class="nut-tron nho" data-xoa-vi title="Bỏ ví">×</button>
      <input type="hidden" name="id" value="${esc(v.id || '')}"></div>`;
  moHop({
    tieuDe: '💼 Các ví tiền', rong: true,
    noiDung: `<p class="mo nho">Nhập <b>số dư thật</b> đang có trong từng ví (xem trên app ngân hàng). Ví "Tiết kiệm" tính vào tổng tài sản nhưng không tính vào tiền tiêu. Đổi số dư ở đây là đặt lại mốc; muốn ghi lệch do quên ghi thì dùng nút <b>Đối soát</b>.</p>
      <div class="vt-bang form">${mau.map(dong).join('')}</div><button type="button" class="nut nho" data-them-vi>＋ Thêm ví</button>`,
    nut: [{ chu: 'Huỷ' }, { chu: 'Lưu', kieu: 'chinh', bam: async n => {
      const cu = caiDat('vi_tien', []) || [], moi = [], md = (n.querySelector('[name=mac_dinh]:checked') || {}).value, now = Date.now(), hn = homNay();
      for (const r of $$('.vt-dong', n)) {
        const g = k => (r.querySelector(`[name=${k}]`) || {}).value || '';
        const ten = g('ten').trim(); if (!ten) continue;
        const id = g('id') || 'v' + now.toString(36) + moi.length, c = cu.find(x => x.id === id) || {};
        const soDuNhap = r.querySelector('[name=so_du]').value.trim(), soDu = soDuNhap === '' ? null : Number(soDuNhap.replace(/\D/g, '')) * (soDuNhap.trim().startsWith('-') ? -1 : 1);
        const v = { ...c, id, ten, loai: g('loai'), nhan: g('nhan'), mac_dinh: md === r.dataset.i, lai: g('lai').replace(',', '.') || '', gui: g('gui'), dao_han: g('dao_han') };
        delete v.an;
        const hienTai = c.moc_ngay ? Math.round(soDuVi(c)) : null;
        if (soDu != null && (hienTai == null || soDu !== hienTai)) { v.so_du = soDu; v.moc_ngay = hn; v.moc_ts = now; }
        else if (!c.moc_ngay) { v.so_du = 0; v.moc_ngay = hn; v.moc_ts = now; }
        moi.push(v);
      }
      const giuAn = cu.filter(x => !moi.some(y => y.id === x.id) && S.chi_tieu.some(t => t.vi === x.id || t.vi_den === x.id)).map(x => ({ ...x, an: true }));
      if (!moi.some(v => v.mac_dinh)) { const d = moi.find(v => v.loai !== 'tk'); if (d) d.mac_dinh = true; }
      await luuDsVi([...moi, ...giuAn]); toast('Đã lưu các ví ✓'); ve();
    } }],
    khiMo: n => {
      ganOTien(n);
      const gan = () => { $$('.vt-dong', n).forEach(r => { const tk = r.querySelector('[name=loai]').value === 'tk'; r.classList.toggle('la-tk', tk); r.querySelector('[name=loai]').onchange = gan; const x = r.querySelector('[data-xoa-vi]'); x.onclick = () => { r.remove(); }; }); };
      n.querySelector('[data-them-vi]').onclick = () => { const b = n.querySelector('.vt-bang'); const i = b.children.length + Date.now() % 1000; b.insertAdjacentHTML('beforeend', dong({ loai: 'dung' }, i)); ganOTien(b.lastElementChild); gan(); };
      gan();
    },
  });
}
function moDoiSoat(id) {
  const v = viTheoId(id), hien = Math.round(soDuVi(v));
  moHop({
    tieuDe: `🔎 Đối soát · ${esc(v.ten)}`,
    noiDung: `<div class="form"><p class="mo">Web đang tính ví này còn <b>${tien(hien)}</b>. Thầy mở app ngân hàng / đếm tiền rồi nhập số dư thật:</p>
      <label>Số dư thật<span class="o-tinh"><input data-so data-tinh name="that" autofocus></span></label>
      <p class="mo nho" id="ds-lech"></p></div>`,
    nut: [{ chu: 'Huỷ' }, { chu: 'Khớp số dư', kieu: 'chinh', bam: async n => {
      const that = Number(String($('[name=that]', n).value).replace(/\D/g, '')) * (String($('[name=that]', n).value).trim().startsWith('-') ? -1 : 1);
      if ($('[name=that]', n).value.trim() === '') { toast('Thầy nhập số dư thật giúp em', 'canh'); return false; }
      const lech = that - hien;
      if (lech) await luuCT( { ngay: homNay(), so_tien: Math.abs(lech), loai: lech < 0 ? 'chi' : 'thu', danh_muc: 'Chênh lệch chưa ghi', ghi_chu: `Đối soát ${v.ten}`, vi: v.id });
      await luuCaiDat('doi_soat_cuoi', homNay()); toast(lech ? `Đã ghi chênh lệch ${lech < 0 ? '−' : '+'}${tien(Math.abs(lech))} ✓` : 'Khớp rồi, không lệch đồng nào ✓'); ve();
    } }],
    khiMo: n => { ganOTien(n); const o = $('[name=that]', n), p = $('#ds-lech', n); o.addEventListener('input', () => { const t = Number(o.value.replace(/\D/g, '')) * (o.value.trim().startsWith('-') ? -1 : 1); const l = t - hien; p.textContent = o.value.trim() ? (l ? `Lệch ${l < 0 ? '−' : '+'}${tien(Math.abs(l))} → web ghi 1 khoản "${l < 0 ? 'chi' : 'thu'} · Chênh lệch chưa ghi" để khớp.` : 'Khớp, không lệch.') : ''; }); },
  });
}
function moChuyenVi(tu, den) {
  const ds = dsVi(); if (ds.length < 2) return toast('Cần ít nhất 2 ví để chuyển', 'canh');
  const opt = sel => ds.map(v => `<option value="${esc(v.id)}" ${v.id === sel ? 'selected' : ''}>${esc(v.ten)}</option>`).join('');
  moHop({
    tieuDe: '⇄ Chuyển giữa các ví',
    noiDung: `<div class="form luoi-form"><label>Từ ví<select name="vi">${opt(tu || (viMacDinh() || ds[0]).id)}</select></label><label>Sang ví<select name="vi_den">${opt(den || (ds.find(v => v.loai === 'tk') || ds[1]).id)}</select></label>
      <label>Số tiền<span class="o-tinh"><input data-so data-tinh name="so_tien"></span></label><label>Ngày<input type="date" name="ngay" value="${homNay()}"></label>
      <label class="ca-dong">Ghi chú<input name="ghi_chu" placeholder="VD: rút tiền mặt, gửi tiết kiệm 6 tháng"></label></div>
      <p class="mo nho">Chuyển giữa ví không tính là chi tiêu.</p>`,
    nut: [{ chu: 'Huỷ' }, { chu: 'Chuyển', kieu: 'chinh', bam: async n => {
      const f = docForm(n); if (!f.so_tien) { toast('Thầy nhập số tiền giúp em', 'canh'); return false; } if (f.vi === f.vi_den) { toast('Hai ví phải khác nhau', 'canh'); return false; }
      await luuCT( { ngay: f.ngay || homNay(), so_tien: f.so_tien, loai: 'chuyen', danh_muc: 'Chuyển ví', ghi_chu: f.ghi_chu || null, vi: f.vi, vi_den: f.vi_den });
      toast(`Đã chuyển ${tien(f.so_tien)} ✓`); ve();
    } }],
    khiMo: ganOTien,
  });
}

/* ---------- chi cố định hằng tháng ---------- */
const dsCoDinh = () => caiDat('chi_co_dinh', []) || [];
const cdDaGhi = th => ((caiDat('cd_da_ghi', {}) || {})[th]) || [];
function cdDenHan(th = homNay().slice(0, 7)) {
  const hn = homNay(), [y, m] = th.split('-').map(Number), cuoi = new Date(y, m, 0).getDate(), xong = cdDaGhi(th);
  return dsCoDinh().map(c => ({ ...c, han: `${th}-${pad(Math.min(Number(c.ngay) || 1, cuoi))}`, xong: xong.includes(c.id) })).filter(c => !c.xong && c.han <= congNgay(hn, 3) && th <= hn.slice(0, 7));
}
async function danhDauCD(id, th) { const all = { ...(caiDat('cd_da_ghi', {}) || {}) }; all[th] = [...new Set([...(all[th] || []), id])]; await luuCaiDat('cd_da_ghi', all); }
async function ghiCoDinh(id, th = homNay().slice(0, 7)) {
  const c = dsCoDinh().find(x => x.id === id); if (!c) return;
  const ngay = th === homNay().slice(0, 7) ? homNay() : `${th}-${pad(Number(c.ngay) || 1)}`;
  await luuCT( { ngay, so_tien: Number(c.so_tien) || 0, loai: 'chi', danh_muc: c.danh_muc || 'Hoá đơn', ghi_chu: c.ten, ...(c.vi ? { vi: c.vi } : {}) });
  const all = { ...(caiDat('cd_da_ghi', {}) || {}) }; all[th] = [...(all[th] || []), id];
  Object.keys(all).forEach(k => { if (k < congNgay(homNay(), -400).slice(0, 7)) delete all[k]; });
  await luuCaiDat('cd_da_ghi', all);
}
function theCoDinh(th) {
  const ds = dsCoDinh(), xong = cdDaGhi(th), [y, m] = th.split('-').map(Number), cuoi = new Date(y, m, 0).getDate();
  const tong = ds.reduce((s, c) => s + (Number(c.so_tien) || 0), 0);
  return `<section class="the-giay cd"><div class="dau-muc"><h2>Chi cố định hằng tháng</h2><button class="nut nho" data-act="cd-sua">✎ Sửa danh sách</button></div>
    ${ds.length ? `<div class="cd-ds">${ds.slice().sort((a, b) => (a.ngay || 1) - (b.ngay || 1)).map(c => { const da = xong.includes(c.id), han = `${th}-${pad(Math.min(Number(c.ngay) || 1, cuoi))}`, tre = !da && han < homNay();
      return `<div class="cd-dong ${da ? 'xong' : ''} ${tre ? 'tre' : ''}"><span class="cd-ngay">${pad(Number(c.ngay) || 1)}</span><span><b>${esc(c.ten)}</b><small>${esc(c.danh_muc || '')}${c.vi && viTheoId(c.vi) ? ' · ' + esc(viTheoId(c.vi).ten) : ''}</small></span><strong>${tien(c.so_tien)}</strong>${da ? '<em>✓ đã ghi</em>' : `<button class="nut nho ${tre ? 'chinh' : ''}" data-act="cd-ghi" data-id="${esc(c.id)}" data-th="${th}">Ghi</button>`}</div>`; }).join('')}</div>
      <p class="mo nho">Tổng mỗi tháng ${tien(tong)} · web nhắc trên trang Hôm nay khi đến hạn.</p>`
    : '<p class="mo">Chưa có khoản nào. Thêm tiền nhà, điện nước, internet, Zoom, các gói app… để web nhắc và ghi sẵn mỗi tháng.</p>'}
  </section>`;
}
function moSuaCoDinh() {
  const ds = dsCoDinh(), dms = dmChi(), vis = dsVi().filter(v => v.loai !== 'tk');
  const dong = c => `<div class="cd-sua-dong"><input name="ten" value="${esc(c.ten || '')}" placeholder="VD: Tiền nhà"><span class="o-tinh"><input data-so data-tinh name="so_tien" value="${c.so_tien || ''}" placeholder="Số tiền"></span>
    <input type="number" name="ngay" min="1" max="31" value="${c.ngay || 1}" title="Ngày trong tháng"><select name="danh_muc">${[...new Set([...dms, c.danh_muc].filter(Boolean))].map(d => `<option ${d === (c.danh_muc || (dms.includes('Hoá đơn') ? 'Hoá đơn' : '')) ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select>
    ${vis.length ? `<select name="vi"><option value="">Ví mặc định</option>${vis.map(v => `<option value="${esc(v.id)}" ${v.id === c.vi ? 'selected' : ''}>${esc(v.ten)}</option>`).join('')}</select>` : ''}
    <button type="button" class="nut-tron nho" data-xoa>×</button><input type="hidden" name="id" value="${esc(c.id || '')}"></div>`;
  moHop({
    tieuDe: '📌 Chi cố định hằng tháng', rong: true,
    noiDung: `<p class="mo nho">Mỗi dòng: tên · số tiền · ngày đến hạn trong tháng · danh mục${vis.length ? ' · ví trả' : ''}.</p><div class="cd-bang form">${(ds.length ? ds : [{}]).map(dong).join('')}</div><button type="button" class="nut nho" data-them>＋ Thêm khoản</button>`,
    nut: [{ chu: 'Huỷ' }, { chu: 'Lưu', kieu: 'chinh', bam: async n => {
      const moi = $$('.cd-sua-dong', n).map((r, i) => { const g = k => (r.querySelector(`[name=${k}]`) || {}).value || ''; return { id: g('id') || 'cd' + Date.now().toString(36) + i, ten: g('ten').trim(), so_tien: Number(g('so_tien').replace(/\D/g, '')) || 0, ngay: Math.min(31, Math.max(1, Number(g('ngay')) || 1)), danh_muc: g('danh_muc'), vi: g('vi') }; }).filter(c => c.ten && c.so_tien);
      await luuCaiDat('chi_co_dinh', moi); toast('Đã lưu chi cố định ✓'); ve();
    } }],
    khiMo: n => { ganOTien(n); const gan = () => $$('[data-xoa]', n).forEach(b => b.onclick = () => b.closest('.cd-sua-dong').remove()); n.querySelector('[data-them]').onclick = () => { n.querySelector('.cd-bang').insertAdjacentHTML('beforeend', dong({})); ganOTien(n.querySelector('.cd-bang').lastElementChild); gan(); }; gan(); },
  });
}

/* ---------- dự chi theo mục ---------- */
const duChiMuc = () => caiDat('du_chi_muc', {}) || {};
function moDuChiMuc() {
  const r = duChiMuc();
  moHop({
    tieuDe: '🎯 Dự chi theo từng mục (mỗi tháng)',
    noiDung: `<div class="form luoi-form">${dmChi().map(d => `<label>${esc(d)}<span class="o-tinh"><input data-so data-tinh data-dm="${esc(d)}" value="${r[d] || ''}" placeholder="Không giới hạn"></span></label>`).join('')}</div>
      <p class="mo nho">Để trống = không đặt. Tổng các mục: <b id="dcm-tong"></b></p>`,
    nut: [{ chu: 'Huỷ' }, { chu: 'Lưu', kieu: 'chinh', bam: async n => { const o = {}; $$('[data-dm]', n).forEach(i => { const v = Number(i.value.replace(/\D/g, '')); if (v) o[i.dataset.dm] = v; }); await luuCaiDat('du_chi_muc', o); toast('Đã lưu dự chi theo mục ✓'); ve(); } }],
    khiMo: n => { ganOTien(n); const t = () => { $('#dcm-tong', n).textContent = tien($$('[data-dm]', n).reduce((s, i) => s + (Number(i.value.replace(/\D/g, '')) || 0), 0)); }; $$('[data-dm]', n).forEach(i => i.addEventListener('input', t)); t(); },
  });
}

/* ---------- biểu đồ tài sản 12 tháng ---------- */
function bieuDoTaiSan() {
  if (!coVi()) return '';
  const hn = homNay(), d0 = s2d(hn), ds = [];
  const moc = dsVi().map(v => v.moc_ngay).filter(Boolean).sort()[0] || hn, m0 = s2d(moc);
  const soThang = Math.min(11, (d0.getFullYear() - m0.getFullYear()) * 12 + d0.getMonth() - m0.getMonth());
  if (soThang < 1) return `<section class="the-giay vt-bd"><div class="dau-muc"><h2>Tài sản theo tháng</h2></div><p class="mo">Biểu đồ bắt đầu từ tháng Thầy nhập số dư (${ngayNgan(moc)}/${moc.slice(0, 4)}). Sang tháng sau sẽ có đường đầu tiên, rồi đầy dần mỗi tháng – tối đa 12 tháng.</p></section>`;
  for (let i = soThang; i >= 0; i--) { const d = new Date(d0.getFullYear(), d0.getMonth() - i + 1, 0); const den = i === 0 ? hn : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; const t = tongVi(den); ds.push({ nhan: `T${d.getMonth() + 1}`, tong: t.tong, that: t.dung - giuHo(den) }); }
  const ys = ds.flatMap(x => [x.tong, x.that]), mx = Math.max(...ys, 1), mn = Math.min(0, ...ys), W = 640, H = 220, L = 46, R = 12, T = 14, B = 28;
  const X = i => L + i * (W - L - R) / (ds.length - 1), Y = v => T + (mx - v) / (mx - mn || 1) * (H - T - B);
  const duong = k => ds.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x[k]).toFixed(1)}`).join('');
  const vach = [0, .5, 1].map(f => mn + (mx - mn) * f);
  return `<section class="the-giay vt-bd"><div class="dau-muc"><h2>Tài sản theo tháng</h2><small class="mo"><i class="cham" style="--mau:#3E6A93"></i> Tổng tài sản · <i class="cham" style="--mau:#3F6B4F"></i> Tiền thật sự của Thầy</small></div>
    <svg viewBox="0 0 ${W} ${H}" class="vt-svg" role="img" aria-label="Biểu đồ tài sản 12 tháng">
      ${vach.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity=".6">${tienGon(v)}</text>`).join('')}
      ${mn < 0 ? `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="#A8432F" stroke-opacity=".5" stroke-dasharray="4 3"/>` : ''}
      <path d="${duong('tong')}" fill="none" stroke="#3E6A93" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="${duong('that')}" fill="none" stroke="#3F6B4F" stroke-width="2.4" stroke-linejoin="round"/>
      ${ds.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.tong)}" r="3" fill="#3E6A93"><title>${x.nhan}: tổng ${tien(x.tong)}</title></circle><circle cx="${X(i)}" cy="${Y(x.that)}" r="3" fill="#3F6B4F"><title>${x.nhan}: tiền thật ${tien(x.that)}</title></circle><text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".6">${x.nhan}</text>`).join('')}
    </svg><p class="mo nho">Mỗi điểm là số dư cuối tháng (tháng này: tới hôm nay). Chính xác khi Thầy ghi đủ chi tiêu và đối soát đều.</p></section>`;
}

/* ---------- nhắc trên trang Hôm nay ---------- */
function viHomNay() {
  const cd = cdDenHan(), hn = homNay();
  const dh = dsVi().filter(v => v.loai === 'tk' && v.dao_han && v.dao_han >= hn && v.dao_han <= congNgay(hn, 7));
  if (!cd.length && !dh.length) return '';
  return `<section class="the-giay vt-hn"><div class="dau-muc"><h2 class="co-icon">${ICON['chi-tieu']}Tiền nong cần để ý</h2><a href="#/chi-tieu">Mở →</a></div>
    ${cd.map(c => `<div class="cd-dong ${c.han < hn ? 'tre' : ''}"><span class="cd-ngay">${ngayNgan(c.han)}</span><span><b>${esc(c.ten)}</b><small>${c.han < hn ? 'đã quá hạn' : c.han === hn ? 'đến hạn hôm nay' : 'sắp đến hạn'}</small></span><strong>${tien(c.so_tien)}</strong><span class="nhom-nut"><button class="nut nho" data-act="cd-bo" data-id="${esc(c.id)}" data-th="${hn.slice(0, 7)}" title="Tháng này đã ghi rồi / không phải trả">Bỏ qua</button><button class="nut nho chinh" data-act="cd-ghi" data-id="${esc(c.id)}" data-th="${hn.slice(0, 7)}">Đã trả · Ghi</button></span></div>`).join('')}
    ${dh.map(v => `<p class="mo">🏦 <b>${esc(v.ten)}</b> đáo hạn ${ngayNgan(v.dao_han)}${laiDuKien(v) ? ` · lãi dự kiến ${tien(laiDuKien(v))}` : ''}. Thầy nhớ quyết định tái tục hay rút nhé.</p>`).join('')}
  </section>`;
}

const HD_VT = {
  'vt-sua': () => moSuaVi(),
  'vt-doi-soat': el => moDoiSoat(el.dataset.id),
  'vt-chuyen': () => moChuyenVi(),
  'cd-sua': () => moSuaCoDinh(),
  'cd-ghi': async el => { await ghiCoDinh(el.dataset.id, el.dataset.th); toast('Đã ghi khoản chi cố định ✓'); ve(); },
  'cd-bo': async el => { await danhDauCD(el.dataset.id, el.dataset.th); toast('Đã bỏ qua tháng này'); ve(); },
  'dcm-sua': () => moDuChiMuc(),
};
