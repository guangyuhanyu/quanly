/* =========================================================
   🧩 NỘI DUNG WEB (bản 10.85) – Thầy tự sửa những thông tin dùng chung trên mọi trang:
   - cai_dat 'lien_he'      : Zalo, email, ngân hàng, số TK, chủ TK, ảnh QR Zalo / QR chuyển khoản
   - cai_dat 'quy_dinh_lop' : các dòng quy định hiện trên "Lớp của tôi"
   - cai_dat 'giam_nhom'    : % giảm mỗi bạn cho lớp 2 / 3 / 4 bạn
   - cai_dat 'khoa_dk'      : khoá học trên trang Đăng ký (bật/tắt, "sắp ra mắt", tên, mô tả)
   Trang Đăng ký, trang chủ, Lớp của tôi đọc qua hàm noi_dung_cong_khai().
   ========================================================= */
window.HD_THEM = window.HD_THEM || [];
const LH_MAC = { zalo: '0358 840 411', email: 'guangyuhanyu@gmail.com', ngan_hang: 'VietinBank', stk: '1098 7076 3995', chu_tk: 'Chi Quang Vy', qr_zalo: '', qr_ck: '' };
const lhCfg = () => Object.assign({}, LH_MAC, caiDat('lien_he', {}) || {});
const lhSoZalo = () => String(lhCfg().zalo || '').replace(/\D/g, '');
const GN_MAC = { 2: 25, 3: 40, 4: 50 };
const KDK_DS = [
  ['hsk1', 'HSK 1', 'HSK 3.0'], ['hsk2', 'HSK 2', 'HSK 3.0'], ['hsk3', 'HSK 3', 'HSK 3.0'], ['hsk4', 'HSK 4', 'HSK 3.0'], ['hsk5', 'HSK 5', 'HSK 3.0'],
  ['q1', 'Quyển 1 · Cơ bản', 'Giao tiếp'], ['q2', 'Quyển 2 · Sơ cấp 1', 'Giao tiếp'], ['q3', 'Quyển 3 · Sơ cấp 2', 'Giao tiếp'], ['q4', 'Quyển 4 · Sơ cấp 3', 'Giao tiếp'], ['q5', 'Quyển 5 · Tiền trung cấp', 'Giao tiếp'], ['q6', 'Quyển 6 · Trung cấp', 'Giao tiếp'],
];
const KDK_SAP_MAC = {}, KDK_AN_MAC = { hsk5: true };

/* áp cấu hình vào code đang chạy */
function ndApDung() {
  const l = lhCfg();
  if (typeof TK_NGAN_HANG !== 'undefined') TK_NGAN_HANG = `${l.stk} · ${l.chu_tk} · ${l.ngan_hang}`;
  const g = Object.assign({}, GN_MAC, caiDat('giam_nhom', {}) || {});
  if (typeof GIAM_NHOM_PT !== 'undefined') [2, 3, 4].forEach(n => { GIAM_NHOM_PT[n] = Number(g[n]) || 0; });
  if (typeof GIAM_NHOM !== 'undefined') GIAM_NHOM.forEach(x => { if (x[0] > 1) x[1] = Number(g[x[0]]) || 0; });
}
/* thay thông tin liên hệ cũ bằng thông tin Thầy đã sửa (tin nhắn, ảnh PNG) */
function ndThay(s) {
  const l = lhCfg(), m = LH_MAC; s = String(s || '');
  const cap = [[m.zalo, l.zalo], [m.zalo.replace(/\s/g, ''), String(l.zalo).replace(/\s/g, '')], [m.stk, l.stk], [m.email, l.email], [m.ngan_hang, l.ngan_hang], [m.chu_tk.toUpperCase(), String(l.chu_tk).toUpperCase()], [m.chu_tk, l.chu_tk]];
  cap.forEach(([a, b]) => { if (a && b && a !== b) s = s.split(a).join(b); });
  return s;
}
function ndPng(w) {
  try {
    const d = w.document, l = lhCfg(), m = LH_MAC, doi = ['zalo', 'stk', 'email', 'ngan_hang', 'chu_tk'].some(k => l[k] !== m[k]);
    if (doi) { const it = d.createTreeWalker(d.body, 4); let n; while ((n = it.nextNode())) { const t = ndThay(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; } }
    if (l.qr_zalo) d.querySelectorAll('img[src*="ee9a2daedc"]').forEach(i => { i.crossOrigin = 'anonymous'; i.src = l.qr_zalo; });
    if (l.qr_ck) d.querySelectorAll('img[src*="abef4fa442"]').forEach(i => { i.crossOrigin = 'anonymous'; i.src = l.qr_ck; });
  } catch (e) { }
}

/* ---------- trang 🧩 Nội dung web ---------- */
function vNoiDung() {
  const l = lhCfg(), qd = caiDat('quy_dinh_lop', null) || (typeof LUU_Y_LOP !== 'undefined' ? LUU_Y_LOP : []);
  const g = Object.assign({}, GN_MAC, caiDat('giam_nhom', {}) || {}), kd = caiDat('khoa_dk', {}) || {};
  const o = (k, t, ph = '') => `<label>${t}<input data-lh="${k}" value="${esc(l[k] || '')}" placeholder="${esc(ph)}"></label>`;
  const qr = (k, t) => `<div class="nd-qr"><b>${t}</b>${l[k] ? `<img src="${esc(l[k])}" alt="">` : '<span class="mo nho">Đang dùng ảnh QR cũ</span>'}
      <label class="nut nho" style="cursor:pointer">${l[k] ? 'Đổi ảnh' : 'Tải ảnh QR mới'}<input type="file" accept="image/*" data-lh-qr="${k}" hidden></label>${l[k] ? `<button class="nut nho" data-lh-bo="${k}">Dùng ảnh cũ</button>` : ''}</div>`;
  return `<header class="dau-trang gon"><div><p class="mat-tren">Sửa một lần · cập nhật mọi nơi</p><h1>${ICON['noi-dung'] || '🧩'} Nội dung web</h1></div></header>
  <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>📞 Liên hệ & chuyển khoản</h2><button class="nut chinh nho" data-act="lh-luu">Lưu</button></div>
    <div class="form"><div class="luoi-form">${o('zalo', 'Số Zalo')}${o('email', 'Email')}</div>
    <div class="luoi-form ba">${o('ngan_hang', 'Ngân hàng')}${o('stk', 'Số tài khoản')}${o('chu_tk', 'Chủ tài khoản')}</div></div>
    <div class="nd-qr-hang">${qr('qr_zalo', 'QR Zalo')}${qr('qr_ck', 'QR chuyển khoản')}</div>
    <p class="mo nho">Áp vào: tin nhắn mẫu, ảnh PNG (số, email, tài khoản, ảnh QR), trang Lớp của tôi, trang Đăng ký và trang chủ. Đổi ngân hàng thì nhớ tải ảnh QR chuyển khoản mới.</p></section>

  <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>📋 Quy định lớp</h2><div><button class="nut nho" data-act="qd-them">＋ Thêm dòng</button> <button class="nut chinh nho" data-act="qd-luu">Lưu</button></div></div>
    <p class="mo nho" style="margin-top:0">Hiện ở mục "Lưu ý" trên trang Lớp của tôi của mọi lớp.</p>
    <div id="qd-ds">${qd.map((t, i) => `<div class="qd-dong"><span class="qd-so">${i + 1}</span><textarea rows="2" data-qd>${esc(t)}</textarea><div class="qd-nut"><button class="nut nho" data-qd-len title="Lên">↑</button><button class="nut nho" data-qd-xuong title="Xuống">↓</button><button class="nut nho" data-qd-xoa title="Xoá">✕</button></div></div>`).join('')}</div>
    ${caiDat('quy_dinh_lop', null) ? '<button class="nut nho" data-act="qd-goc" style="margin-top:6px">↩ Về bản gốc</button>' : ''}</section>

  <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>👥 Giảm giá lớp nhóm</h2><button class="nut chinh nho" data-act="gn-luu">Lưu</button></div>
    <div class="form luoi-form ba">${[2, 3, 4].map(n => `<label>Lớp ${n} bạn · mỗi bạn giảm (%)<input type="number" min="0" max="80" data-gn="${n}" value="${g[n]}"></label>`).join('')}</div>
    <p class="mo nho">Dùng để tự tính học phí lớp nhóm và bảng học phí PNG mẫu 08. Học phí cả lớp = đơn giá 1-1 × số bạn × (100% − % giảm). Khoá đã tạo không đổi.</p></section>

  <section class="the-giay"><div class="dau-the"><h2>📝 Khoá học trên trang Đăng ký</h2><button class="nut chinh nho" data-act="kd-luu">Lưu</button></div>
    <p class="mo nho" style="margin-top:0">Tắt = ẩn khỏi trang Đăng ký. "Sắp ra mắt" = vẫn hiện, có nhãn để học viên đăng ký giữ chỗ. Để trống mô tả = giữ mô tả cũ.</p>
    ${KDK_DS.map(([id, ten, nhom]) => { const x = kd[id] || {}; const sap = x.sap ?? !!KDK_SAP_MAC[id]; return `<div class="kd-dong" data-kd="${id}">
      <div class="kd-ten"><b>${ten}</b><small class="mo">${nhom}</small></div>
      <label class="hop-chon-dong"><input type="checkbox" data-k="bat" ${(x.bat ?? !KDK_AN_MAC[id]) ? 'checked' : ''}> Hiện</label>
      <label class="hop-chon-dong"><input type="checkbox" data-k="sap" ${sap ? 'checked' : ''}> Sắp ra mắt</label>
      <input data-k="mo" value="${esc(x.mo || '')}" placeholder="Mô tả mới (không bắt buộc)"></div>`; }).join('')}
    <p class="mo nho"><a href="https://guangyuhanyu.github.io/dangky/" target="_blank" rel="noopener">Mở trang Đăng ký ↗</a></p></section>
  ${vBaiGiang()}`;
}
async function ndTaiAnh(f, ten) {
  const f2 = typeof tcNenAnh === 'function' ? await tcNenAnh(f) : f, duoi = (f2.name.match(/\.\w+$/) || ['.png'])[0].toLowerCase(), path = 'lien-he/' + ten + '-' + Date.now() + duoi;
  const up = await DBX.sb.storage.from('tai-lieu').upload(path, f2, { contentType: f2.type || 'image/png' }); if (up.error) { baoLoi(up.error); return ''; }
  return DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl;
}
const ndDongBo = () => { ndApDung(); if (typeof henDongBo === 'function') henDongBo(true); };
HD_THEM.push({
  'lh-luu': async () => { const l = lhCfg(); document.querySelectorAll('[data-lh]').forEach(i => { l[i.dataset.lh] = i.value.trim(); });
    if (!l.zalo || !l.stk) { toast('Thầy điền đủ Zalo và số tài khoản nhé', 'canh'); return; }
    await luuCaiDat('lien_he', l); ndDongBo(); toast('Đã lưu liên hệ ✓ – các trang cập nhật trong ít phút'); ve(); },
  'qd-them': () => { const d = document.getElementById('qd-ds'); d.insertAdjacentHTML('beforeend', `<div class="qd-dong"><span class="qd-so">${d.children.length + 1}</span><textarea rows="2" data-qd placeholder="Quy định mới…"></textarea><div class="qd-nut"><button class="nut nho" data-qd-len>↑</button><button class="nut nho" data-qd-xuong>↓</button><button class="nut nho" data-qd-xoa>✕</button></div></div>`); d.lastElementChild.querySelector('textarea').focus(); },
  'qd-luu': async () => { const ds = [...document.querySelectorAll('[data-qd]')].map(t => t.value.trim()).filter(Boolean); if (!ds.length) { toast('Cần ít nhất 1 dòng quy định', 'canh'); return; }
    await luuCaiDat('quy_dinh_lop', ds); ndDongBo(); toast('Đã lưu quy định ✓ – Lớp của tôi cập nhật trong ít phút'); ve(); },
  'qd-goc': async () => { if (!(await hoi('Đưa quy định về bản gốc ban đầu?', 'Về bản gốc'))) return; await luuCaiDat('quy_dinh_lop', null); ndDongBo(); toast('Đã về bản gốc ✓'); ve(); },
  'gn-luu': async () => { const g = {}; document.querySelectorAll('[data-gn]').forEach(i => { g[i.dataset.gn] = Math.max(0, Math.min(80, Number(i.value) || 0)); });
    await luuCaiDat('giam_nhom', g); ndApDung(); toast('Đã lưu giảm giá lớp nhóm ✓'); ve(); },
  'kd-luu': async () => { const kd = {}; document.querySelectorAll('[data-kd]').forEach(r => { const x = {}; r.querySelectorAll('[data-k]').forEach(i => { x[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); if (!x.mo) delete x.mo; kd[r.dataset.kd] = x; });
    await luuCaiDat('khoa_dk', kd); toast('Đã lưu ✓ – trang Đăng ký cập nhật ngay'); },
});
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-qd-len],[data-qd-xuong],[data-qd-xoa],[data-lh-bo]'); if (!b) return;
  if (b.dataset.lhBo) { const l = lhCfg(); l[b.dataset.lhBo] = ''; await luuCaiDat('lien_he', l); toast('Đã chuyển về ảnh QR cũ'); ve(); return; }
  const r = b.closest('.qd-dong'), p = r.parentNode;
  if (b.hasAttribute('data-qd-xoa')) r.remove(); else if (b.hasAttribute('data-qd-len') && r.previousElementSibling) p.insertBefore(r, r.previousElementSibling); else if (b.hasAttribute('data-qd-xuong') && r.nextElementSibling) p.insertBefore(r.nextElementSibling, r);
  [...p.children].forEach((x, i) => { const s = x.querySelector('.qd-so'); if (s) s.textContent = i + 1; });
});
document.addEventListener('change', async e => {
  const i = e.target.closest && e.target.closest('[data-lh-qr]'); if (!i || !i.files[0]) return;
  if (!coSupa()) { toast('Cần đăng nhập Supabase', 'canh'); return; }
  toast('Đang tải ảnh…'); const url = await ndTaiAnh(i.files[0], i.dataset.lhQr); if (!url) return;
  const l = lhCfg(); l[i.dataset.lhQr] = url; await luuCaiDat('lien_he', l); toast('Đã lưu ảnh QR ✓'); ve();
});

/* ---------- 📚 Trang bài giảng: C thông báo · B lời dặn · A chỗ đã sửa ---------- */
const BG_BO = [['*', 'Tất cả bộ sách'], ['nhapmon', 'Nhập môn'], ['q1', 'Quyển 1'], ['q2', 'Quyển 2'], ['q3', 'Quyển 3'], ['q4', 'Quyển 4'], ['q5', 'Quyển 5'], ['q6', 'Quyển 6'], ['h1', 'HSK 1'], ['h2', 'HSK 2'], ['h3', 'HSK 3'], ['h4', 'HSK 4'], ['h5', 'HSK 5']];
const bgTen = k => (BG_BO.find(x => x[0] === k) || [k, k])[1];
const bgTb = () => (caiDat('bai_tb', null) || { ds: [] });
const BGX = { dan: null, sua: null };
function vBaiGiang() {
  setTimeout(bgTai, 0);
  const tb = bgTb().ds, hn = homNay();
  return `<section class="the-giay" style="margin-top:16px"><div class="dau-the"><h2>📚 Trang bài giảng</h2></div>
    <p class="mo nho" style="margin-top:0">Trên máy đã đăng nhập web quản lý, mở trang bài giảng bất kỳ sẽ thấy nút <b>✏️</b> ở góc trái dưới: sửa chữ trên trang, viết lời dặn cho bài. Học viên thấy ngay.</p>
    <h4 style="margin:12px 0 6px">📣 Thông báo trên trang bài giảng <button class="nut chinh nho" data-act="bgtb-sua" data-id="">＋ Thêm</button></h4>
    ${tb.length ? tb.map(x => { const chay = x.bat !== false && (!x.tu || x.tu <= hn) && (!x.den || x.den >= hn); return `<div class="ud-dong"><div class="ud-nd"><b>${esc(bgTen(x.bo || '*'))}</b> <span class="the ${chay ? 'tot' : 'mo'}">${x.bat === false ? 'Đã tắt' : chay ? 'Đang hiện' : x.tu && x.tu > hn ? 'Bắt đầu ' + ngayVN(x.tu) : 'Đã hết'}</span><small class="mo">${x.tu ? 'từ ' + ngayVN(x.tu) : ''}${x.den ? ' đến ' + ngayVN(x.den) : ''}</small><p class="nho" style="margin:4px 0 0">${esc(x.chu)}</p></div><div class="ud-nut"><button class="nut nho" data-act="bgtb-sua" data-id="${x.id}">Sửa</button></div></div>`; }).join('') : '<p class="mo nho">Chưa có thông báo.</p>'}
    <h4 style="margin:16px 0 6px">📝 Lời dặn theo bài</h4><div id="bg-dan"><p class="mo nho">Đang tải…</p></div>
    <h4 style="margin:16px 0 6px">✏️ Các chỗ Thầy đã sửa</h4><div id="bg-sua"><p class="mo nho">Đang tải…</p></div></section>`;
}
async function bgTai() {
  if (!coSupa()) return;
  const [a, b] = await Promise.all([DBX.sb.from('bai_dan').select('*').order('cap_nhat', { ascending: false }), DBX.sb.from('bai_sua').select('*').order('cap_nhat', { ascending: false })]);
  BGX.dan = a.data || []; BGX.sua = b.data || [];
  const lk = (k, t) => `<a href="https://guangyuhanyu.github.io/${k}/${t === '*' ? '' : t}" target="_blank" rel="noopener">${esc(bgTen(k))}${t === '*' ? ' · cả bộ' : ' · ' + esc(t.replace(/\.html$/, ''))}</a>`;
  const o1 = document.getElementById('bg-dan'), o2 = document.getElementById('bg-sua');
  if (o1) o1.innerHTML = BGX.dan.filter(x => x.html).length ? BGX.dan.filter(x => x.html).map(x => `<div class="ud-dong"><div class="ud-nd">${lk(x.khoa, x.trang)} <small class="mo">${new Date(x.cap_nhat).toLocaleDateString('vi-VN')}</small><p class="nho" style="margin:4px 0 0;white-space:pre-wrap">${esc(x.html)}</p></div><div class="ud-nut"><button class="nut nho" data-bg-xoa-dan="${esc(x.khoa)}|${esc(x.trang)}">Xoá</button></div></div>`).join('') : '<p class="mo nho">Chưa có lời dặn nào.</p>';
  if (o2) o2.innerHTML = BGX.sua.length ? BGX.sua.map(x => `<div class="ud-dong"><div class="ud-nd">${lk(x.khoa, x.trang)}<p class="nho" style="margin:4px 0 0"><s class="mo">${esc(x.goc)}</s> → <b>${esc(x.moi)}</b></p></div><div class="ud-nut"><button class="nut nho" data-bg-bo-sua="${x.id}">↩ Bỏ sửa</button></div></div>`).join('') : '<p class="mo nho">Chưa có chỗ nào Thầy sửa.</p>';
}
function bgTbSua(id) {
  const c = bgTb(), x0 = c.ds.find(x => x.id === id), x = x0 || { id: 'tb' + Date.now().toString(36), bo: '*', chu: '', tu: homNay(), den: '', bat: true };
  moHop({ tieuDe: x0 ? 'Sửa thông báo' : '＋ Thông báo trên trang bài giảng', noiDung: `<div class="form">
    <label>Hiện ở<select name="bo">${BG_BO.map(([k, t]) => `<option value="${k}" ${x.bo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Nội dung <small class="mo">(dán link là tự thành nút; **chữ** để in đậm)</small><textarea name="chu" rows="3">${esc(x.chu)}</textarea></label>
    <div class="luoi-form"><label>Từ ngày<input type="date" name="tu" value="${x.tu || ''}"></label><label>Đến ngày <small class="mo">(trống = không giới hạn)</small><input type="date" name="den" value="${x.den || ''}"></label></div>
    <label class="hop-chon-dong" style="flex-direction:row;align-items:center"><input type="checkbox" name="bat" ${x.bat !== false ? 'checked' : ''}> Đang bật</label></div>`,
    nut: [...(x0 ? [{ chu: 'Xoá', trai: true, bam: async () => { c.ds = c.ds.filter(y => y.id !== x.id); await luuCaiDat('bai_tb', c); toast('Đã xoá ✓'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } }, { chu: 'Lưu', kieu: 'chinh', bam: async n => { const f = docForm(n); if (!(f.chu || '').trim()) { toast('Thầy nhập nội dung nhé', 'canh'); return false; }
        const moi = { ...x, bo: f.bo, chu: f.chu.trim(), tu: f.tu || '', den: f.den || '', bat: !!f.bat }; const i = c.ds.findIndex(y => y.id === x.id); if (i >= 0) c.ds[i] = moi; else c.ds.push(moi);
        await luuCaiDat('bai_tb', c); toast('Đã lưu ✓ – trang bài giảng hiện ngay'); ve(); } }] });
}
HD_THEM.push({ 'bgtb-sua': el => bgTbSua(el.dataset.id) });
document.addEventListener('click', async e => {
  const a = e.target.closest && e.target.closest('[data-bg-xoa-dan],[data-bg-bo-sua]'); if (!a) return;
  if (a.dataset.bgBoSua) { if (!(await hoi('Bỏ chỗ sửa này, về chữ gốc?', 'Bỏ sửa'))) return; const r = await DBX.sb.from('bai_sua').delete().eq('id', Number(a.dataset.bgBoSua)); if (r.error) { baoLoi(r.error); return; } toast('Đã về chữ gốc ✓'); bgTai(); return; }
  const [k, t] = a.dataset.bgXoaDan.split('|'); if (!(await hoi('Xoá lời dặn của bài này?', 'Xoá', 'nguy'))) return;
  const r = await DBX.sb.from('bai_dan').delete().eq('khoa', k).eq('trang', t); if (r.error) { baoLoi(r.error); return; } toast('Đã xoá ✓'); bgTai();
});
