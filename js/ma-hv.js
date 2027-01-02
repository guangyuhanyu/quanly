/* =========================================================
   MÃ HỌC VIÊN 8 SỐ – quản lý ngay trong web (bản 10.0)
   · Mỗi quyển (h1–h4, q1–q6) vẫn có Google Sheet + Apps Script riêng như cũ; web gửi lệnh kèm "mã quản trị".
   · Đóng tiền là mở CẢ QUYỂN ("all"); hạn = buổi cuối của khoá đã đóng tiền + 15 ngày.
   · Lên quyển mới / bảo lưu / nghỉ: quyển cũ mở thêm 15 ngày rồi tự đóng.
   · Mỗi học viên giữ mã cũ; người mới dùng chung 1 mã cho mọi quyển.
   ========================================================= */
const SHEET_MA = {
  h1: 'https://script.google.com/macros/s/AKfycbzJy67DJhddwKmm0CiiXNuNgZBusrRIsH28KQS8ukOTt9Td-G3_2rH5FzprzuEHy3WIgQ/exec',
  h2: 'https://script.google.com/macros/s/AKfycbx790bcFJwv3-g68ItGZ3iQg1u_oJEsCAZJTNp-ak0UKYscgHMGaIdyV8XpiG8OPkaj/exec',
  h3: 'https://script.google.com/macros/s/AKfycbxiKVqUqHgTEwkRumhTMU6J6_W0PMwdMWaJNgBCdHY16m_zRRXaRoqid25Yn5_o_dOryw/exec',
  h4: 'https://script.google.com/macros/s/AKfycbxVHnMxjjk4ikNV6dhY1OR8sYmF0_33Qf_r6ypH0tJXQ6_WVvvA7CXIuVI_QrbRevoYuQ/exec',
  q1: 'https://script.google.com/macros/s/AKfycbwWO5BGRj9ExmEjCO7SLsSes56c7oioV809dFX-QYT4JERAXldyEUSIBhtZ58Sq2wFZZw/exec',
  q2: 'https://script.google.com/macros/s/AKfycbzHgH1CKULwfYu-FRjOX0Jy1Cpeld8vgHWctJCDjz_QFsNfI8ckk2iHLCZgsEcEa5KmfA/exec',
  q3: 'https://script.google.com/macros/s/AKfycbx0GtwZ_jEUMgECxt52JupJJQTP_HDGVg4RKvZ6QbhzHtuluUcgNDh67agerZ34T7xa/exec',
  q4: 'https://script.google.com/macros/s/AKfycbyPoKxHJMoWFI7zBbdaajCpXsbXYi7WAHr_rkKYKnDILrfForfYjkpTvXxv0Ta5FqTm/exec',
  q5: 'https://script.google.com/macros/s/AKfycbxF_-fnrJQDrCIribKcBqhEOVLYtZ6BdlbWlfiL4LIwZ54gWjKUb-Zr2sc03gdV5iMJkA/exec',
  q6: 'https://script.google.com/macros/s/AKfycbzysZvzBYk5It-Geetc1PlR6ZRJWfzlfmH-KLC7p7i45M66HzXSHhexSWNAso6_0iF2Sw/exec',
};
const TEN_REPO = { h1: 'HSK 3.0 · Cấp 1', h2: 'HSK 3.0 · Cấp 2', h3: 'HSK 3.0 · Cấp 3', h4: 'HSK 3.0 · Cấp 4', q1: 'Cấp tốc Q1', q2: 'Cấp tốc Q2', q3: 'Cấp tốc Q3', q4: 'Cấp tốc Q4', q5: 'Cấp tốc Q5', q6: 'Cấp tốc Q6' };
const MA_THEM_NGAY = 15;
const MAHV = { dang: false, loi: {} };
const repoLop = L => { const c = capCua(L); return c && c.repo && SHEET_MA[c.repo] ? c.repo : ''; };
const maQT = () => (caiDat('ma_quan_tri', '') || '').trim();
const maCua = (h, repo) => ((h.ma_hv_ds || {})[repo]) || h.ma_hv || '';

async function goiSheet(repo, body) {
  let j;
  try {
    const r = await fetch(SHEET_MA[repo], { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ admin: maQT(), ...body }), cache: 'no-store', redirect: 'follow' });
    j = await r.json();
  } catch (e) {
    throw new Error(`Sheet mã học viên ${repo.toUpperCase()} không trả lời – Apps Script của Sheet này đang báo lỗi hoặc chưa triển khai "Phiên bản mới". Thầy mở link /exec của Sheet đó để xem lỗi.`);
  }
  if (!j.ok) throw new Error(j.error === 'admin' ? `Sheet ${repo.toUpperCase()} chưa dán Code.gs mới (hoặc sai mã quản trị)` : (j.detail || j.error || 'lỗi'));
  return j;
}

/* ngày học cuối dự kiến của phần ĐÃ ĐÓNG TIỀN (chưa xếp lịch thì ước theo nhịp học gần đây) */
function ngayCuoiDaDong(L) {
  const ks = khoaCuaLop(L.id), hn = homNay();
  const day = S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai === 'da_day').map(b => b.ngay).sort();
  const cuoiDay = day[day.length - 1] || null;
  if (L.dang_hoat_dong === false) return cuoiDay || hn;
  const k = khoaHienTai(L.id), t = tk(k);
  if (!k || !t || t.daDong <= 0) {                         // khoá hiện tại chưa đóng tiền → tính tới buổi đã dạy cuối
    const truoc = ks.filter(x => tk(x).daDong > 0).pop();
    return cuoiDay || (truoc && truoc.ngay_bat_dau) || hn;
  }
  const duKien = t.duKien.map(b => b.ngay).sort();
  let cuoi = duKien[duKien.length - 1] || cuoiDay || hn;
  const thieu = Math.max(0, Math.ceil(t.conLai) - duKien.length);
  if (thieu > 0) {                                          // còn buổi chưa xếp lịch → ước theo khoảng cách trung bình 4 buổi gần nhất
    const gan = day.slice(-5); let nhip = 3.5;
    if (gan.length >= 2) nhip = Math.max(1, (s2d(gan[gan.length - 1]) - s2d(gan[0])) / 864e5 / (gan.length - 1));
    cuoi = congNgay(cuoi < hn ? hn : cuoi, Math.round(thieu * nhip));
  }
  return cuoi;
}
const hanMaLop = L => congNgay(ngayCuoiDaDong(L), MA_THEM_NGAY);

/* trạng thái mong muốn: mỗi (học viên, quyển) một dòng */
function mongMuonMa() {
  const ghi = caiDat('ma_repo_lop', {}) || {}, hn = homNay(), ds = {};
  for (const L of S.lop) {
    if (!L.ma_lop) continue;
    const hv = hvCuaLop(L.id), repo = repoLop(L), cu = ghi[L.id] || {};
    const them = (r, han) => hv.forEach(h => { const k = h.id + '|' + r; if (!ds[k] || ds[k].exp < han) ds[k] = { h, L, repo: r, exp: han }; });
    if (repo) them(repo, hanMaLop(L));
    Object.entries(cu).forEach(([r, ngay]) => { if (r !== repo && SHEET_MA[r]) them(r, congNgay(ngay || hn, MA_THEM_NGAY)); });
  }
  return Object.values(ds);
}
/* ghi nhớ quyển cũ của lớp & ngày chuyển quyển (để quyển cũ còn mở 15 ngày) */
async function ghiQuyenLop() {
  const ghi = { ...(caiDat('ma_repo_lop', {}) || {}) }; let doi = false;
  for (const L of S.lop) {
    const r = repoLop(L); if (!r) continue;
    const cu = { ...(ghi[L.id] || {}) };
    Object.keys(cu).forEach(x => { if (x !== r && !cu[x]) { cu[x] = homNay(); doi = true; } });
    if (!(r in cu) || cu[r]) { cu[r] = null; doi = true; }
    ghi[L.id] = cu;
  }
  if (doi) await luuCaiDat('ma_repo_lop', ghi);
}

async function dongBoMa({ im } = {}) {
  if (MAHV.dang) return;
  if (!maQT()) { if (!im) toast('Thầy dán "mã quản trị" ở trang Mã học viên trước nhé', 'loi'); return; }
  if (!caiDat('ma_da_nhap', false)) { if (!im) moNhapMaCu(); return; }
  MAHV.dang = true; MAHV.loi = {};
  try {
    await ghiQuyenLop();
    const mm = mongMuonMa(), theoRepo = {};
    mm.forEach(x => (theoRepo[x.repo] = theoRepo[x.repo] || []).push(x));
    let soDong = 0;
    for (const [repo, ds] of Object.entries(theoRepo)) {
      try {
        const rows = ds.map(x => ({ key: x.h.id + '|' + repo, code: maCua(x.h, repo) || undefined, name: x.h.ho_ten || x.h.ten_goi, cls: x.L.ma_lop, exp: x.exp, lessons: 'all', status: '' }));
        const kq = await goiSheet(repo, { act: 'sync', data: { rows } });
        for (const r of kq.rows) {
          const h = S.hoc_vien.find(x => x.id === Number(r.key.split('|')[0])); if (!h) continue;
          const dsMa = { ...(h.ma_hv_ds || {}) };
          if (dsMa[repo] !== r.code || !h.ma_hv) { dsMa[repo] = r.code; await luu('hoc_vien', { ma_hv_ds: dsMa, ma_hv: h.ma_hv || r.code }, h.id); }
        }
        soDong += rows.length;
      } catch (e) { MAHV.loi[repo] = e.message; }
    }
    await luuCaiDat('ma_dong_bo', { luc: Date.now(), so: soDong, loi: MAHV.loi });
    if (!im) toast(Object.keys(MAHV.loi).length ? `Đồng bộ xong, ${Object.keys(MAHV.loi).length} quyển lỗi – xem chi tiết` : `Đã đồng bộ ${soDong} mã ✓`, Object.keys(MAHV.loi).length ? 'loi' : '');
  } finally { MAHV.dang = false; if (location.hash.startsWith('#/ma-hv')) ve(); }
}
/* tự đồng bộ nhẹ: khi mở web (cách lần trước > 6 giờ) và sau khi ghi thu */
function henDongBoMa(ms = 2500) { clearTimeout(MAHV.hen); MAHV.hen = setTimeout(() => dongBoMa({ im: true }), ms); }
function tuDongBoMa() { const d = caiDat('ma_dong_bo', {}) || {}; if (maQT() && caiDat('ma_da_nhap', false) && Date.now() - (d.luc || 0) > 6 * 36e5) henDongBoMa(8000); }

/* lần đầu: đọc mã đang có ở các Sheet, ghép với học viên trong web (Thầy duyệt) – KHÔNG đổi gì ở Sheet */
async function moNhapMaCu() {
  if (!maQT()) { toast('Thầy dán mã quản trị trước nhé', 'loi'); return; }
  toast('Đang đọc mã ở các Sheet…');
  const tim = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/^(chi|anh|co|chu|em|ban)\s+/, '').trim();
  const dong = [], loi = [];
  for (const repo of Object.keys(SHEET_MA)) {
    try { (await goiSheet(repo, { act: 'list' })).rows.forEach(r => dong.push({ repo, ...r })); } catch (e) { loi.push(`${repo.toUpperCase()}: ${e.message}`); }
  }
  const doan = r => {
    const n = tim(r.name); if (!n || /thay vy|hoc vien mau|vi du|\(mau\)/.test(n)) return '';
    const h = S.hoc_vien.find(h => [h.ho_ten, h.ten_goi].some(x => x && tim(x) === n)) || S.hoc_vien.find(h => [h.ho_ten, h.ten_goi].some(x => x && (tim(x).endsWith(' ' + n) || n.endsWith(' ' + tim(x)))));
    return h ? h.id : '';
  };
  const hvOpt = chon => '<option value="">— bỏ qua —</option>' + S.hoc_vien.slice().sort((a, b) => (a.ten_goi || a.ho_ten).localeCompare(b.ten_goi || b.ho_ten, 'vi')).map(h => `<option value="${h.id}" ${h.id === chon ? 'selected' : ''}>${esc(h.ten_goi || h.ho_ten)}${h.ho_ten && h.ten_goi ? ' · ' + esc(h.ho_ten) : ''}</option>`).join('');
  moHop({
    tieuDe: 'Nhập mã học viên đang có', rong: true,
    noiDung: `<p class="mo">Em đọc được <b>${dong.length}</b> mã ở các Sheet. Thầy chọn mỗi mã thuộc học viên nào (em đã đoán theo tên). Mã của học viên <b>giữ nguyên</b>, học viên không phải đổi gì. Dòng nào là mã của Thầy / dòng mẫu thì để "bỏ qua".</p>
      ${loi.length ? `<p class="bao-loi">⚠ ${loi.map(esc).join('<br>')}</p>` : ''}
      <div class="bang-cuon"><table class="bang gon"><thead><tr><th>Quyển</th><th>Tên trong Sheet</th><th>Lớp (Sheet)</th><th>Mã</th><th>Hạn</th><th>Là học viên</th></tr></thead><tbody>
      ${dong.map((r, i) => `<tr><td>${r.repo.toUpperCase()}</td><td>${esc(r.name)}</td><td class="mo">${esc(r.cls)}</td><td class="ma">${esc(r.code)}</td><td class="mo">${r.exp ? ngayNgan(r.exp) : ''}</td><td><select name="m_${i}">${hvOpt(doan(r))}</select></td></tr>`).join('')}
      </tbody></table></div>`,
    nut: [{ chu: 'Để sau', bam: () => {} }, { chu: 'Lưu & bật đồng bộ', kieu: 'chinh', bam: async (n) => {
      const f = docForm(n), gan = {};
      dong.forEach((r, i) => { const hid = Number(f['m_' + i]); if (!hid || !/^\d{8}$/.test(r.code)) return; (gan[hid] = gan[hid] || []).push(r); });
      for (const [hid, rs] of Object.entries(gan)) {
        const h = S.hoc_vien.find(x => x.id === Number(hid)); const ds = { ...(h.ma_hv_ds || {}) };
        rs.forEach(r => { ds[r.repo] = r.code; });
        const moiNhat = rs.slice().sort((a, b) => (b.exp || '').localeCompare(a.exp || ''))[0];
        await luu('hoc_vien', { ma_hv_ds: ds, ma_hv: h.ma_hv || moiNhat.code }, h.id);
      }
      await luuCaiDat('ma_da_nhap', true);
      toast(`Đã ghép mã cho ${Object.keys(gan).length} học viên ✓`); ve();
    } }],
  });
}

/* tin gửi mã cho một lớp – mã nằm riêng 1 dòng để chạm giữ là copy được */
function tinGuiMa(L) {
  const repo = repoLop(L), link = repo ? `https://guangyuhanyu.github.io/${repo}/` : '';
  const ds = hvCuaLop(L.id).map(h => ({ h, ma: maCua(h, repo) })).filter(x => x.ma);
  const han = ngayVN(hanMaLop(L));
  return `📚 ${TEN_REPO[repo] || nhanCap(L)} · Guangyu Hanyu\nCách mở bài:\n1️⃣ Mở trang: ${link}\n2️⃣ Nhập MÃ CỦA MÌNH vào ô "Mã học viên" (chạm giữ dãy số để sao chép)\n3️⃣ Bấm "Mở khóa"\n\nMã này cũng dùng để vào trang "Lớp của tôi" xem lịch học, bài tập.\n\n` +
    ds.map(x => `👤 ${x.h.ten_goi || x.h.ho_ten} (hạn đến ${han})\n🔑 Mã:\n${x.ma}`).join('\n\n') + `\n\n${KY}`;
}

function vMaHv() {
  const d = caiDat('ma_dong_bo', {}) || {}, mm = mongMuonMa(), hn = homNay();
  const theoLop = {};
  mm.forEach(x => (theoLop[x.L.id] = theoLop[x.L.id] || []).push(x));
  const loi = d.loi || {};
  return `
  <header class="dau-trang gon"><div><p class="mat-tren">Mở bài giảng</p><h1>Mã học viên</h1></div>
    <div class="nhom-nut"><button class="nut" data-act="ma-thay">🔑 Mã của Thầy</button><button class="nut" data-act="ma-nhap">Nhập mã đang có</button><button class="nut chinh" data-act="ma-dong-bo" ${MAHV.dang ? 'disabled' : ''}>${MAHV.dang ? 'Đang đồng bộ…' : '⟳ Đồng bộ lên Sheet'}</button></div></header>
  <section class="the-giay">
    <div class="luoi-form ba form">
      <label class="hai-cot">Mã quản trị <small class="mo">(em gửi riêng – dán 1 lần)</small><input type="password" id="ma-qt" value="${esc(maQT())}" autocomplete="off" placeholder="dán mã quản trị vào đây"></label>
      <div class="nhom-nut trai"><button class="nut" data-act="ma-luu-qt">Lưu mã quản trị</button>${maQT() ? '<button class="nut" data-act="ma-copy-qt">📋 Copy mã quản trị</button>' : ''}</div>
    </div>
    <p class="mo nho">Quy tắc: đóng tiền là mở <b>cả quyển</b>; hạn = buổi cuối của phần đã đóng + ${MA_THEM_NGAY} ngày. Lên quyển mới / bảo lưu / nghỉ: quyển cũ còn mở ${MA_THEM_NGAY} ngày rồi tự đóng.
    ${d.luc ? `Lần đồng bộ gần nhất: ${new Date(d.luc).toLocaleString('vi-VN')} · ${d.so || 0} mã.` : 'Chưa đồng bộ lần nào.'}</p>
    ${Object.keys(loi).length ? `<p class="bao-loi">⚠ ${Object.entries(loi).map(([r, m]) => `<b>${r.toUpperCase()}</b>: ${esc(m)}`).join('<br>')}</p>` : ''}
  </section>
  ${Object.keys(theoLop).length ? Object.entries(theoLop).map(([lid, ds]) => { const L = lopTheoId(Number(lid)); return `
  <section class="the-giay">
    <div class="dau-muc"><h2>${chamMau(L)}${esc(tenLopIn(L))} <small class="mo">${esc(nhanCap(L))}</small></h2><button class="nut nho" data-act="ma-tin" data-lop="${L.id}">✉️ Soạn tin gửi mã</button></div>
    <table class="bang gon"><thead><tr><th>Học viên</th><th>Quyển</th><th>Mã</th><th>Hết hạn</th><th></th></tr></thead><tbody>
    ${ds.sort((a, b) => a.repo.localeCompare(b.repo)).map(x => { const ma = maCua(x.h, x.repo); return `<tr><td>${esc(x.h.ten_goi || x.h.ho_ten)}</td><td>${TEN_REPO[x.repo]}</td><td class="ma">${ma ? `<button class="lien-ket" data-act="ma-copy" data-v="${ma}">${ma}</button>` : '<span class="mo">chưa có – bấm Đồng bộ</span>'}</td><td>${ngayVN(x.exp)}</td><td>${x.exp < hn ? the('đã đóng', 'xam') : x.repo !== repoLop(x.L) ? the('quyển cũ', 'vang') : the('đang mở', 'xanh')}</td></tr>`; }).join('')}
    </tbody></table>
  </section>`; }).join('') : `<section class="the-giay">${oTrong('Chưa có lớp nào có mã lớp + trình độ thuộc bộ bài giảng (h1–h4, q1–q6).', '<a class="nut" href="#/lop">Mở danh sách lớp</a>')}</section>`}`;
}
const HD_MA = {
  'ma-dong-bo': () => dongBoMa(),
  'ma-nhap': () => moNhapMaCu(),
  'ma-luu-qt': async () => { await luuCaiDat('ma_quan_tri', ($('#ma-qt') || {}).value || ''); toast('Đã lưu mã quản trị ✓'); ve(); },
  'ma-copy-qt': () => { const v = maQT(); if (!v) return; navigator.clipboard.writeText(v).then(() => toast('Đã copy mã quản trị ✓ – dán vào dòng MA_QUAN_TRI trong Apps Script'), () => { const o = $('#ma-qt'); if (o) { o.type = 'text'; o.focus(); o.select(); } toast('Máy chưa cho copy tự động – mã đang hiện trong ô, Thầy chạm giữ để copy', 'canh'); }); },
  'ma-copy': el => { navigator.clipboard.writeText(el.dataset.v).then(() => toast('Đã copy mã ' + el.dataset.v)); },
  'ma-tin': el => { const L = lopTheoId(Number(el.dataset.lop)); moHop({ tieuDe: '✉️ Tin gửi mã · ' + esc(tenLopIn(L)), rong: true, noiDung: `<textarea class="o-tin" rows="16" readonly>${esc(tinGuiMa(L))}</textarea>`, nut: [{ chu: 'Đóng', bam: () => {} }, { chu: 'Copy tin', kieu: 'chinh', bam: () => { navigator.clipboard.writeText(tinGuiMa(L)); toast('Đã copy ✓'); } }] }); },
};

HD_THEM.push(HD_MA);


/* mã mở bài của lớp đang học sắp hết hạn trong 7 ngày (chỉ quyển đang học; quyển cũ tự đóng là cố ý) */
function maSapHet(ngay = 7) {
  const hn = homNay(), moc = congNgay(hn, ngay), gui = typeof daGui === 'function' ? daGui() : {}, ra = [];
  if (!maQT()) return ra;
  S.lop.filter(L => L.ma_lop && L.dang_hoat_dong !== false).forEach(L => {
    const r = repoLop(L); if (!r) return; const han = hanMaLop(L);
    if (!han || han < hn || han > moc) return;
    hvCuaLop(L.id).forEach(h => { const key = `3.8:h${h.id}:${han}`; if (!gui[key]) ra.push({ h, L, repo: r, han, key }); });
  });
  return ra.sort((a, b) => a.han.localeCompare(b.han));
}

/* ---------- (10.6) cảnh báo mã bị dùng chung: 1 mã mở bài trên quá nhiều thiết bị trong 7 ngày ---------- */
const TB = { ds: null, nguong: 5 };
async function tbTai() {
  if (typeof coSupa !== 'function' || !coSupa()) return;
  const tu = new Date(Date.now() - 7 * 864e5).toISOString();
  const { data, error } = await DBX.sb.from('thiet_bi').select('*').gte('lan_cuoi', tu);
  TB.ds = error ? [] : (data || []);
  if (typeof veCanLam === 'function') veCanLam(); else if ((location.hash || '#/').match(/^#\/?(hom-nay)?$/)) ve();
}
const hvTheoMa = ma => S.hoc_vien.find(h => h.ma_hv === ma || Object.values(h.ma_hv_ds || {}).includes(ma)) || null;
function maDungChung() {
  if (!TB.ds) return [];
  const nhom = {}; TB.ds.forEach(r => (nhom[r.ma] = nhom[r.ma] || []).push(r));
  const bo = (caiDat('tb_bo_qua', {}) || {});
  return Object.entries(nhom).filter(([ma, ds]) => ds.length >= TB.nguong && !(bo[ma] >= ds.length))
    .map(([ma, ds]) => ({ ma, ds: ds.sort((a, b) => b.lan_cuoi.localeCompare(a.lan_cuoi)), h: hvTheoMa(ma) }))
    .sort((a, b) => b.ds.length - a.ds.length);
}
function moTbChiTiet(ma) {
  const x = maDungChung().find(y => y.ma === ma) || { ma, ds: (TB.ds || []).filter(r => r.ma === ma), h: hvTheoMa(ma) };
  moHop({ tieuDe: `🔐 Mã ${esc(ma)}${x.h ? ' · ' + esc(x.h.ho_ten || x.h.ten_goi) : ''}`,
    noiDung: `<p class="mo nho">Trong 7 ngày qua, mã này mở bài trên <b>${x.ds.length} thiết bị / trình duyệt</b> khác nhau. Một người thường dùng 2–3 (điện thoại, máy tính, mở trong Zalo…). Nhiều hơn hẳn thì có thể mã đã được chia cho người khác.</p>
      <table class="bang gon"><thead><tr><th>Thiết bị</th><th>Quyển</th><th>Lần đầu</th><th>Gần nhất</th><th class="phai">Số ngày</th></tr></thead><tbody>
      ${x.ds.map(r => `<tr><td>${esc(r.nhan || '?')}</td><td>${esc((r.sach || '').toUpperCase())}</td><td>${new Date(r.lan_dau).toLocaleDateString('vi-VN')}</td><td>${new Date(r.lan_cuoi).toLocaleString('vi-VN')}</td><td class="phai">${r.so_ngay || 1}</td></tr>`).join('')}</tbody></table>
      <p class="mo nho">Muốn khoá mã này: vào Sheet mã học viên của quyển đó, cột Trạng thái ghi "khoá" (hoặc đổi mã mới cho học viên).</p>`,
    nut: [{ chu: 'Bỏ qua (người quen dùng nhiều máy)', trai: true, bam: async () => { const bo = { ...(caiDat('tb_bo_qua', {}) || {}) }; bo[ma] = x.ds.length + 2; await luuCaiDat('tb_bo_qua', bo); toast('Đã bỏ qua – chỉ báo lại nếu mã mở thêm thiết bị mới'); ve(); } }, { chu: 'Đóng', kieu: 'chinh', bam: () => { } }] });
}
HD_THEM.push({ 'tb-xem': el => moTbChiTiet(el.dataset.ma) });

/* lớp vẫn đang học mà mã đã đóng trong 14 ngày qua (thường do chưa ghi học phí khoá mới) */
function maDaHet(ngay = 14) {
  const hn = homNay(), tu = congNgay(hn, -ngay);
  return S.lop.filter(L => L.ma_lop && L.dang_hoat_dong !== false && repoLop(L) && hvCuaLop(L.id).length)
    .map(L => ({ L, repo: repoLop(L), han: hanMaLop(L) })).filter(x => x.han && x.han < hn && x.han >= tu).sort((a, b) => a.han.localeCompare(b.han));
}
/* nhãn 🔑 ở danh sách lớp: còn ≤ 7 ngày hoặc vừa hết */
function maNhan(L) {
  if (!L.ma_lop || L.dang_hoat_dong === false || !repoLop(L) || !hvCuaLop(L.id).length) return '';
  const hn = homNay(), han = hanMaLop(L); if (!han || han > congNgay(hn, 7) || han < congNgay(hn, -14)) return '';
  return han < hn ? the('🔑 Mã đã hết hạn ' + ngayNgan(han), 'do') : the('🔑 Mã hết hạn ' + ngayNgan(han), 'vang');
}

/* ---------- 🔑 Mã của Thầy: đọc từ các Sheet 1 lần, lưu trong cai_dat 'ma_thay' = { repo: mã } (không nằm trong code) ---------- */
const MA_THAY = { dang: false, loi: '' };
const laMaThay = ten => /thay vy|quang vy|guang ?yu|giao vien|^thay( giao)?$/.test(String(ten || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim());
async function maThayDoc() {
  if (!maQT()) throw new Error('Máy này chưa có mã quản trị – Thầy dán ở trang Mã học viên trước nhé');
  const ra = { ...(caiDat('ma_thay', {}) || {}) }, loi = [], hn = homNay();
  await Promise.all(Object.keys(SHEET_MA).map(async r => {
    try {
      const ds = (await goiSheet(r, { act: 'list' })).rows.filter(x => laMaThay(x.name) && /^\d{8}$/.test(String(x.code)) && !(x.exp && x.exp < hn) && !/kh[oó][aá]/i.test(x.status || ''));
      if (ds.length) ra[r] = String(ds.sort((a, b) => (b.exp || '').localeCompare(a.exp || ''))[0].code);
    } catch (e) { loi.push(r.toUpperCase()); }
  }));
  MA_THAY.loi = loi.length ? 'Chưa đọc được Sheet: ' + loi.join(', ') : '';
  if (JSON.stringify(ra) !== JSON.stringify(caiDat('ma_thay', {}) || {})) await luuCaiDat('ma_thay', ra);
}
function maThayHtml(sua) {
  const m = caiDat('ma_thay', {}) || {}, ks = Object.keys(SHEET_MA);
  if (sua) return `<p class="mo nho">Gõ mã 8 số của Thầy cho từng quyển. Chỉ lưu trong web quản lý, không đổi gì ở Sheet.</p><div class="mt-ds">${ks.map(r => `<label class="mt-dong"><span>${TEN_REPO[r]}</span><input data-mt="${r}" inputmode="numeric" maxlength="8" value="${esc(m[r] || '')}" placeholder="8 chữ số"></label>`).join('')}</div>`;
  const nhom = {}; ks.forEach(r => { if (m[r]) (nhom[m[r]] = nhom[m[r]] || []).push(r); });
  const thieu = ks.filter(r => !m[r]);
  return `${MA_THAY.dang ? '<p class="mo">Đang đọc mã từ các Sheet…</p>' : ''}
    <div class="mt-ds">${Object.entries(nhom).map(([ma, rs]) => `<div class="mt-dong"><div><b class="ma">${ma}</b><small>${rs.map(r => `<a href="https://guangyuhanyu.github.io/${r}/" target="_blank" rel="noopener">${TEN_REPO[r]}</a>`).join(' · ')}</small></div><button type="button" class="nut chinh" data-act="ma-copy" data-v="${ma}">📋 Copy</button></div>`).join('')}</div>
    ${!MA_THAY.dang && thieu.length ? `<p class="mo nho">${thieu.length === ks.length ? 'Chưa có mã nào.' : 'Chưa thấy mã của Thầy ở: ' + thieu.map(r => TEN_REPO[r]).join(', ') + '.'} Thầy bấm "Sửa tay" để điền.</p>` : ''}${MA_THAY.loi ? `<p class="bao-loi">⚠ ${esc(MA_THAY.loi)}</p>` : ''}`;
}
function moMaThay() {
  let sua = false, khung = null;
  const lai = () => { const o = khung && khung.querySelector('.mt-khung'); if (o && o.isConnected) o.innerHTML = maThayHtml(sua); };
  const nutSua = n => { const b = [...n.querySelectorAll('button')].find(x => /^(Sửa tay|Lưu mã)$/.test(x.textContent.trim())); if (b) b.textContent = sua ? 'Lưu mã' : 'Sửa tay'; };
  const doc = async () => { if (MA_THAY.dang) return; MA_THAY.dang = true; MA_THAY.loi = ''; lai(); try { await maThayDoc(); } catch (e) { MA_THAY.loi = e.message; } MA_THAY.dang = false; if (!sua) lai(); };
  moHop({ tieuDe: '🔑 Mã của Thầy', noiDung: `<div class="mt-khung">${maThayHtml(false)}</div>`,
    khiMo: n => { khung = n; if (!Object.keys(caiDat('ma_thay', {}) || {}).length) doc(); },
    nut: [{ chu: '⟳ Đọc lại từ Sheet', trai: true, bam: n => { sua = false; nutSua(n); doc(); return false; } },
      { chu: 'Sửa tay', bam: async n => {
        if (!sua) { sua = true; lai(); nutSua(n); return false; }
        const m = {}; let sai = 0; n.querySelectorAll('[data-mt]').forEach(o => { const v = o.value.trim(); if (/^\d{8}$/.test(v)) m[o.dataset.mt] = v; else if (v) sai++; });
        if (sai) { toast('Có mã chưa đủ 8 chữ số', 'canh'); return false; }
        await luuCaiDat('ma_thay', m); sua = false; lai(); nutSua(n); toast('Đã lưu ✓'); return false;
      } }, { chu: 'Đóng', kieu: 'chinh', bam: () => { } }] });
}
HD_THEM.push({ 'ma-thay': () => moMaThay() });
document.head.insertAdjacentHTML('beforeend', '<style>.mt-ds{display:grid;gap:8px}.mt-dong{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1px solid var(--vien);border-radius:12px;background:rgba(255,255,255,.6)}.mt-dong b.ma{font-size:22px;letter-spacing:.06em;user-select:all;-webkit-user-select:all}.mt-dong small{display:block;font-size:12.5px;line-height:1.6}.mt-dong .nut{flex:none}.mt-dong input{width:130px;padding:7px 10px;border:1px solid var(--vien);border-radius:8px;font-size:16px}</style>');
