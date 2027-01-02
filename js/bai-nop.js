/* =========================================================
   BÀI NỘP (bản 10.0) – đọc kết quả học viên làm trên web bài giảng (Google Sheet HSK1/2/3)
   · Mỗi Sheet nhận bài dán thêm đoạn "BaoBai-HSKx.gs" (em gửi riêng) → web đọc được + email báo bài mới.
   · Trang "Bài nộp": bài chưa xem lên đầu, xem câu sai, nghe ghi âm, viết nhận xét (ghi ngược vào Sheet).
   · Từ học viên quên/sai tự vào Sổ từ cần ôn của bạn đó.
   ========================================================= */
const BN = { ds: null, dang: false, loi: {}, luc: 0, loc: 'chua' };
const BN_SACH = { h1: 'HSK 1', h2: 'HSK 2', h3: 'HSK 3', noi: 'Bài nói' };
const bnUrl = () => caiDat('bai_nop_url', {}) || {};
const bnXem = () => caiDat('bai_nop_xem', {}) || {};
const bnTen = () => caiDat('bai_nop_ten', {}) || {};
const bnChuan = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/^(chi|anh|co|chu|em|ban|thay)\s+/, '').replace(/\s+/g, ' ').trim();

/* học viên đang/đã học quyển này (theo trình độ lớp) – chỉ tự ghép trong nhóm này để khỏi nhầm người trùng tên */
function bnHvCuaSach(repo) {
  const ids = new Set();
  S.lop.forEach(L => { const c = typeof capCua === 'function' ? capCua(L) : null; if (c && c.repo === repo) hvCuaLop(L.id).forEach(h => ids.add(h.id)); });
  return S.hoc_vien.filter(h => ids.has(h.id));
}
const BN_THAY = /^(thay|thay vy|chi quang vy|quang vy|guangyu|guangyu laoshi|test|thu)$/;
function bnHv(ten, repo) {
  const n = bnChuan(ten); if (!n || BN_THAY.test(n)) return null;
  const gan = bnTen()[n]; if (gan === 0) return null;
  if (gan) return S.hoc_vien.find(h => h.id === gan) || null;
  const ten2 = h => [h.ho_ten, h.ten_goi].filter(Boolean).map(bnChuan);
  const nhom = repo ? bnHvCuaSach(repo) : [];
  const dung = a => a.filter(h => ten2(h).includes(n));
  const duoi = a => a.filter(h => ten2(h).some(x => x.endsWith(' ' + n) || n.endsWith(' ' + x)));
  let ds = dung(nhom); if (ds.length === 1) return ds[0];
  ds = duoi(nhom); if (ds.length === 1) return ds[0];
  if (n.includes(' ')) { ds = dung(S.hoc_vien); if (ds.length === 1) return ds[0]; }   // họ tên đầy đủ trùng khớp duy nhất
  return null;
}
const bnThay = ten => BN_THAY.test(bnChuan(ten));
/* ghép bài với học viên: Thầy đã ghép tay → theo đó; có mã → CHỈ theo mã; bài cũ không mã → chỉ nhận họ tên khớp y hệt, duy nhất */
function bnHvGhep(ma, ten, repo) {
  const n = bnChuan(ten); if (!n || BN_THAY.test(n)) return null;
  const gan = bnTen()[n]; if (gan === 0) return null; if (gan) return S.hoc_vien.find(h => h.id === gan) || null;
  if (String(ma || '').replace(/\D/g, '').length === 8) return bnHvMa(ma);
  const khop = S.hoc_vien.filter(h => [h.ho_ten, h.ten_goi].filter(Boolean).map(bnChuan).includes(n));
  return khop.length === 1 ? khop[0] : null;
}
/* bài nói gửi kèm mã học viên 8 số → ghép chắc chắn theo mã */
function bnHvMa(ma) {
  ma = String(ma || '').replace(/\D/g, ''); if (ma.length !== 8) return null;
  return S.hoc_vien.find(h => h.ma_hv === ma || Object.values(h.ma_hv_ds || {}).includes(ma)) || null;
}
/* nghe ghi âm ngay trên trang (file Drive) */
function bnPhat(u) {
  const m = /\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u);
  /* Safari không phát được link tải thẳng của Drive (báo "Lỗi") → bấm Nghe mới nạp trình phát của Drive ngay tại chỗ */
  return m ? `<button class="nut nho bn-nghe" data-act="bn-nghe" data-id="${m[1]}">▶ Nghe</button>` : '';
}
HD_THEM.push({ 'bn-nghe': el => {
  const f = document.createElement('iframe');
  f.src = `https://drive.google.com/file/d/${el.dataset.id}/preview`; f.allow = 'autoplay'; f.className = 'bn-nghe-khung'; f.title = 'Ghi âm';
  el.replaceWith(f);
} });

/* chuyển 1 dòng Sheet → bài nộp */
function bnDoc(repo, sh, hd, row) {
  const c = re => hd.findIndex(h => re.test(h));
  const v = row.v, g = i => (i >= 0 ? String(v[i] || '').trim() : '');
  const iTen = c(/(họ.*tên|học viên)/i), iBai = c(/^(bài|đề)/i), iDiem = c(/^(điểm|số ghi âm)/i), iMa = c(/^mã/i), iDe = c(/^đề tài/i), iTong = c(/^tổng$/i), iTg = c(/(thời gian|dấu thời gian)/i);
  const iSai = c(/câu sai/i), iQuen = c(/chưa nhớ/i), iNx = hd.findIndex(h => /nhận xét/i.test(h));
  /* từ 09/12/2026 trang bài gửi kèm mã học viên ở cuối tên: "Phương Thảo #81242229" → ghép theo MÃ, không đoán theo tên */
  const tenGoc = g(iTen); if (!tenGoc || /dòng thử/i.test(tenGoc)) return null;
  const mMa = /\s*#\s*(\d{8})\s*$/.exec(tenGoc), ten = mMa ? tenGoc.slice(0, mMa.index).trim() : tenGoc, maTen = mMa ? mMa[1] : '';
  const tu = [], sai = [];
  if (iQuen >= 0) g(iQuen).split(/\s*[|\n]\s*/).map(s => s.trim()).filter(Boolean).forEach(s => {
    const m = /^([\u4e00-\u9fff]{1,6})\s*(?:\(([^)]*)\))?\s*(?::\s*(.*))?$/.exec(s);
    if (m) tu.push([m[1], (m[2] || '').trim(), (m[3] || '').trim()]); else sai.push(s);    // "Gõ câu … → gõ: …" là lỗi gõ câu, không phải từ
  });
  if (iSai >= 0) {
    const txt = g(iSai);
    txt.split(/\n|\s\|\s/).map(s => s.trim()).filter(Boolean).forEach(s => {
      sai.push(s);
      let m = /^\[Từ vựng\]\s*([一-鿿]{1,6})\s*→.*\(đúng:\s*([^)]+)\)/.exec(s);       // HSK3: [Từ vựng] 身高 → shēnggāo (đúng: shēngāo)
      if (m) { tu.push([m[1], /[一-鿿]/.test(m[2]) ? '' : m[2].trim(), '']); return; }
      m = /^(Từ vựng|Viết|Nghe|Đọc)[^:]*:.*đúng:\s*[“"]([^”"]+)[”"]/.exec(s);                  // HSK2: Từ vựng câu 1: chọn “X” · đúng: “Y”
      if (m && /^[一-鿿]{1,4}$/.test(m[2]) && /Từ vựng|Viết/.test(m[1])) tu.push([m[2], '', '']);
    });
  }
  const ghiAm = Object.entries(row.l || {}).map(([j, u]) => ({ nhan: v[j] || 'Nghe', u }));
  const key = `${repo}|${sh}|${g(iTg)}|${bnChuan(ten)}`;
  return { repo, sh, r: row.r, key, ten, ma: maTen || g(iMa), hv: bnHvGhep(maTen || g(iMa), ten, repo), thay: bnThay(ten), bai: g(iBai) + (iDe >= 0 && g(iDe) ? ' · ' + g(iDe) : ''), diem: g(iDiem) + (iTong >= 0 && g(iTong) ? '/' + g(iTong) : ''), tg: g(iTg), sai, tu, ghiAm, nx: iNx >= 0 ? g(iNx) : null, coNx: sh !== '' };
}

async function taiBaiNop({ im } = {}) {
  const urls = bnUrl(), qt = typeof maQT === 'function' ? maQT() : '';
  const repos = Object.keys(BN_SACH).filter(r => urls[r]);
  if (!repos.length || !qt || BN.dang) return;
  BN.dang = true; BN.loi = {}; if (!im) ve();
  const out = [];
  try {
  await Promise.all(repos.map(async repo => {
    const ac = typeof AbortController === 'function' ? new AbortController() : null, hen = ac ? setTimeout(() => ac.abort(), 30000) : 0;
    try {
      const r = await fetch(urls[repo] + (urls[repo].includes('?') ? '&' : '?') + new URLSearchParams({ admin: qt, act: 'list', n: 300, t: Date.now() }), { cache: 'no-store', redirect: 'follow', signal: ac ? ac.signal : undefined });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error === 'admin' ? 'Sheet chưa dán đoạn BaoBai (hoặc sai mã quản trị)' : j.error === 'missing' ? 'đây là link của Sheet mã học viên, Thầy thay bằng link Sheet kết quả bài nộp (⚙ Link Sheet)' : (j.detail || j.error));
      j.sheets.forEach(s => s.rows.forEach(row => { const x = bnDoc(repo, s.sh, s.hd, row); if (x) out.push(x); }));
    } catch (e) { BN.loi[repo] = e && e.name === 'AbortError' ? 'Sheet không trả lời sau 30 giây (Google đang chậm) – bấm ⟳ Tải bài mới để thử lại' : (e.message || String(e)); }
    finally { clearTimeout(hen); }
  }));
  } catch (e) { console.warn('bai-nop', e); }
  const buoc = async (ten, fn) => { try { await fn(); } catch (e) { console.warn('bai-nop/' + ten, e); } };
  await buoc('tu-vung', () => typeof taiTuVung === 'function' && taiTuVung());
  BN.ds = out.sort((a, b) => bnThoiGian(b) - bnThoiGian(a)); BN.luc = Date.now(); BN.dang = false;
  try { localStorage.setItem('gyq_bn_chua', String(bnChuaXem().length)); } catch (e) { }
  try { bnBaoMoi(); } catch (e) { console.warn('bn-bao', e); }
  if ((location.hash || '').includes('bai-nop')) { try { ve(); } catch (e) { } }   // hiện danh sách ngay, các bước đồng bộ chạy sau
  await buoc('chua-nop', bnLuuChuaNop);
  await buoc('so-tu', bnNhapSoTu);
  await buoc('day-len', bnDayLen);
  if (typeof vcBocTham === 'function') await buoc('voucher', vcBocTham);
  const trg = (location.hash.replace(/^#\/?/, '') || 'hom-nay').split('/')[0];
  if (!im || trg === 'bai-nop' || (trg === 'hom-nay' && !document.querySelector('#main input:focus, #main textarea:focus'))) ve(); else if (typeof veMenu === 'function') veMenu();
}
function bnThoiGian(x) {
  const s = x.tg; let m = /(\d{1,2}):(\d{2})(?::\d{2})?\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
  if (m) return new Date(+m[5], m[4] - 1, +m[3], +m[1], +m[2]).getTime();
  m = /(\d{1,2})\/(\d{1,2})\/(\d{4})\s*(\d{1,2})?:?(\d{2})?/.exec(s);
  if (m) return new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)).getTime();
  return x.r;
}
const bnChuaXem = () => (BN.ds || []).filter(x => !x.thay && !bnXem()[x.key]);

/* từ quên/sai → sổ từ (mỗi bài chỉ nhập 1 lần) */
/* dọn từ đã vào nhầm sổ: từ lấy từ bài nộp HSK x nhưng học viên không học quyển đó (và Thầy không tự ghép tên), hoặc không phải chữ Hán */
async function donSoTuNham() {
  if (typeof coSoTu !== 'function' || !coSoTu() || DON_DANG) return 0;
  DON_DANG = true; let n = 0;
  try {
    const ghep = new Set(Object.values(bnTen()).filter(Boolean)), nhom = {};
    for (const t of (S.so_tu || []).slice()) {
      const m = /^HSK (\d) · /.exec(t.nguon || ''); if (!m) continue;
      const repo = 'h' + m[1]; nhom[repo] = nhom[repo] || new Set(bnHvCuaSach(repo).map(h => h.id));
      const sai = !/^[\u4e00-\u9fff]{1,8}$/.test(t.tu || '') || (!nhom[repo].has(t.hoc_vien_id) && !ghep.has(t.hoc_vien_id));
      if (sai) { await xoa('so_tu', t.id); n++; }
    }
  } finally { DON_DANG = false; }
  return n;
}
let DON_DANG = false;
/* đưa kết quả bài làm lên Supabase để học viên xem trên trang "Lớp của tôi" (cần file SQL 12) */
BN.nxWeb = {}; BN.coBang = null;
async function bnDayLen() {
  BN.loiDay = '';
  if (typeof coSupa !== 'function' || !coSupa() || !BN.ds || BN.coBang === false) return;
  try {
    const { data, error } = await DBX.sb.from('bai_lam').select('khoa,nhan_xet,hoc_vien_id,diem,ghi_am,sach');
    if (error) { BN.coBang = !/bai_lam|relation|schema cache/i.test(error.message || '') ; if (!BN.coBang) return; throw error; }
    BN.coBang = true; const cu = {}; data.forEach(r => { cu[r.khoa] = r; if (r.nhan_xet) BN.nxWeb[r.khoa] = r.nhan_xet; });
    const rows = BN.ds.filter(x => x.hv && !x.thay).filter(x => { const c = cu[x.key]; return !c || c.hoc_vien_id !== x.hv.id || c.diem !== x.diem || (x.nx && x.nx !== c.nhan_xet) || c.sach !== bnSach(x) || JSON.stringify(c.ghi_am || []) !== JSON.stringify(bnGa(x)); }).map(x => {
      const t = bnThoiGian(x), r = { khoa: x.key, hoc_vien_id: x.hv.id, sach: bnSach(x), bai: x.bai, diem: x.diem, thoi_gian: x.tg, ngay: t > 1e10 ? new Date(t).toISOString() : null, sai: x.sai, ghi_am: bnGa(x) };
      r.nhan_xet = bnNx(x) || null; return r; });
    /* bỏ dòng trùng khoá (học viên bấm nộp 2 lần cùng phút) – trùng trong 1 lượt là cả lượt bị từ chối */
    const theoKhoa = new Map(); rows.forEach(r => theoKhoa.set(r.khoa, r)); const ds = [...theoKhoa.values()];
    for (let i = 0; i < ds.length; i += 100) {
      const lo = ds.slice(i, i + 100), { error: e2 } = await DBX.sb.from('bai_lam').upsert(lo, { onConflict: 'khoa' });
      if (!e2) continue;
      console.warn('bai_lam lượt', e2);
      /* lượt lỗi → gửi từng bài để 1 bài hỏng không chặn cả lớp */
      for (const r of lo) { const { error: e3 } = await DBX.sb.from('bai_lam').upsert(r, { onConflict: 'khoa' }); if (e3) { console.warn('bai_lam', r.khoa, e3); BN.loiDay = (e3.message || String(e3)) + ' · ' + r.bai; } }
    }
    /* bài đổi người (Thầy ghép lại tên) hoặc thành bài thử của Thầy → gỡ khỏi trang học viên cũ */
    const boDi = Object.keys(cu).filter(k => { const x = BN.ds.find(y => y.key === k); return x && (!x.hv || x.thay); });
    if (boDi.length) await DBX.sb.from('bai_lam').delete().in('khoa', boDi);
  } catch (e) { console.warn('bai_lam', e); BN.loiDay = e.message || String(e); }
}
const BN_THU = { rec: null };
const bnNx = x => x.nx || BN.nxWeb[x.key] || '';
/* HSK4 nộp chung Sheet HSK3 → nhận ra bằng tên bài */
const bnSach = x => x.repo === 'h3' && /HSK\s*4/i.test(x.bai) ? 'HSK 4' : BN_SACH[x.repo];
const bnGa = x => x.ghiAm.map(a => ({ u: a.u, n: a.nhan }));

/* ---------- học viên chưa nộp bài trong 7 ngày (lớp đang học, có buổi trong 2 tuần qua) ---------- */
function bnChuaNop() {
  if (!BN.ds) return null;
  const hn = homNay(), moc = s2d(congNgay(hn, -7)).getTime(), tu14 = congNgay(hn, -14), da = new Set(), ra = [];
  S.lop.filter(L => L.dang_hoat_dong !== false && S.buoi_hoc.some(b => b.lop_id === L.id && b.trang_thai === 'da_day' && b.ngay >= tu14 && b.ngay <= hn)).forEach(L => {
    hvCuaLop(L.id).forEach(h => {
      if (!h || da.has(h.id)) return; da.add(h.id);
      const ts = BN.ds.filter(x => x.hv && x.hv.id === h.id).map(bnThoiGian).filter(t => t > 1e10);
      const cuoi = ts.length ? Math.max(...ts) : 0;
      if (cuoi < moc) ra.push({ h, L, cuoi, key: `3.7:h${h.id}:${dauTuan(hn)}` });
    });
  });
  return ra.sort((a, b) => a.cuoi - b.cuoi);
}
function bnLuuChuaNop() {
  if (!BN_CHUA_NOP) { try { localStorage.removeItem('gyq_bn_chua_nop'); } catch (e) { } return; }
  try { const ds = bnChuaNop() || [], gui = typeof daGui === 'function' ? daGui() : {}; localStorage.setItem('gyq_bn_chua_nop', String(ds.filter(x => !gui[x.key]).length)); } catch (e) { }
}
const BN_CHUA_NOP = false; /* Thầy tắt hẳn mục nhắc chưa nộp bài (09/12/2026) */
function khoiChuaNop() {
  if (!BN_CHUA_NOP) return '';
  const ds = bnChuaNop(); if (!ds) return '';
  const gui = typeof daGui === 'function' ? daGui() : {}, chua = ds.filter(x => !gui[x.key]).length;
  if (!ds.length) return `<section class="the-giay"><p class="mo nho" style="margin:0">✓ Tất cả học viên đang học đều đã nộp bài trong 7 ngày qua.</p></section>`;
  return `<section class="the-giay"><details ${chua ? 'open' : ''}><summary><b>⏰ Chưa nộp bài 7 ngày qua (${ds.length})</b> <span class="mo nho">${chua ? `${chua} bạn chưa nhắc tuần này` : 'đã nhắc hết tuần này'}</span></summary>
    ${Object.keys(BN.loi).length ? `<p class="canh-bao nho">Có Sheet đang lỗi nên danh sách có thể thiếu bài.</p>` : ''}
    <ul class="bn-cn">${ds.map(x => `<li><div><b>${esc(x.h.ten_goi || x.h.ho_ten)}</b> <small class="mo">${esc(tenLopIn(x.L))} · ${x.cuoi ? 'nộp lần cuối ' + ngayNgan(d2s(new Date(x.cuoi))) : 'chưa nộp bài nào'}</small></div>
      ${gui[x.key] ? '<span class="mo nho">✓ đã nhắc</span>' : `<button class="nut nho chinh" data-act="tm-mo" data-id="3.7" data-lop="${x.L.id}" data-hv="${x.h.id}" data-key="${esc(x.key)}">Soạn tin nhắc</button>`}</li>`).join('')}</ul>
    <p class="mo nho">Chỉ tính học viên của lớp đang học, có buổi trong 2 tuần qua. Tin nhắc tự điền tên và link bài giảng của lớp.</p></details></section>`;
}
async function bnNhapSoTu() {
  await donSoTuNham();
  if (typeof coSoTu !== 'function' || !coSoTu() || !BN.ds) return;
  const da = caiDat('bai_nop_nhap', {}) || {}; let doi = 0;
  const cu = caiDat('bai_nop_sua', 0) !== 1;   // lần đầu bản 10.0.1: gỡ từ đã ghép nhầm người
  for (const x of BN.ds) {
    const hid = x.hv ? x.hv.id : 0, truoc = da[x.key];
    const nguon = `${BN_SACH[x.repo]} · `;
    let hvCu = typeof truoc === 'number' && truoc > 1 ? truoc : null;
    if (truoc === 1 && cu) { const n = bnChuan(x.ten); hvCu = (S.hoc_vien.find(h => [h.ho_ten, h.ten_goi].some(t => t && (bnChuan(t) === n || bnChuan(t).endsWith(' ' + n)))) || {}).id || null; }
    if (hvCu && hvCu !== hid) {   // trước đây vào nhầm sổ → gỡ những từ chưa ôn lần nào
      for (const t of (S.so_tu || []).filter(t => t.hoc_vien_id === hvCu && (t.nguon || '').startsWith(nguon) && !t.buoc && x.tu.some(w => w[0] === t.tu))) await xoa('so_tu', t.id);
      delete da[x.key]; doi++;
    }
    if (truoc === 1 && hvCu === hid && hid) { da[x.key] = hid; doi++; continue; }
    if (!x.hv || !x.tu.length || da[x.key]) continue;
    for (const [tu, py, ng] of x.tu) await themTu(x.hv.id, tu, py, ng, `${nguon}${x.bai.split('·')[0].split('-')[0].trim()}`);
    da[x.key] = hid; doi++;
  }
  if (cu) await luuCaiDat('bai_nop_sua', 1);
  if (doi) { const ks = Object.keys(da); if (ks.length > 3000) ks.slice(0, ks.length - 3000).forEach(k => delete da[k]); await luuCaiDat('bai_nop_nhap', da); }
}

/* ---- báo bài mới: chuông + thông báo máy + số trên tab ---- */
function bnBaoMoi() {
  const ds = bnChuaXem(), n = ds.length;
  try { document.title = (n ? `(${n}) ` : '') + document.title.replace(/^\(\d+\)\s*/, ''); } catch (e) { }
  let biet = null; try { biet = JSON.parse(localStorage.getItem('gyq_bn_biet') || 'null'); } catch (e) { }
  const keys = (BN.ds || []).map(x => x.key);
  try { localStorage.setItem('gyq_bn_biet', JSON.stringify(keys.slice(0, 600))); } catch (e) { }
  if (!Array.isArray(biet)) return;                       // lần đầu trên máy này: chỉ ghi nhớ, không báo dồn
  const cu = new Set(biet), moi = ds.filter(x => !cu.has(x.key));
  if (!moi.length) return;
  const ten = x => x.hv ? (x.hv.ten_goi || x.hv.ho_ten) : x.ten;
  const dong = moi.slice(0, 3).map(x => `${ten(x)} · ${String(x.bai || '').split(' (')[0]}`).join('\n') + (moi.length > 3 ? `\n… và ${moi.length - 3} bài nữa` : '');
  if (typeof toast === 'function') toast(`📥 ${moi.length} bài mới: ${dong.replace(/\n/g, ' · ')}`);
  try { if ('Notification' in window && Notification.permission === 'granted') {
    const tb = { body: dong, tag: 'gy-bai-nop', renotify: true, icon: 'assets/icon-512.png' };
    const thuong = () => { try { new Notification('📥 Học viên vừa nộp bài', tb); } catch (e) { } };
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(r => r ? r.showNotification('📥 Học viên vừa nộp bài', tb) : thuong()).catch(thuong);
    else thuong();
  } } catch (e) { }
}
HD_THEM.push({ 'bn-bao-bat': async () => {
  if (!('Notification' in window)) { toast('Trình duyệt này chưa hỗ trợ thông báo. Trên iPhone: thêm web quản lý ra Màn hình chính rồi mở từ biểu tượng đó.', 'canh'); return; }
  const kq = await Notification.requestPermission();
  toast(kq === 'granted' ? 'Đã bật: máy này sẽ báo khi học viên nộp bài' : 'Thầy chưa cho phép thông báo trên máy này', kq === 'granted' ? '' : 'canh'); ve();
} });
function tuDongTaiBaiNop() {
  const urls = bnUrl(); if (!Object.values(urls).some(Boolean) || !maQT()) return;
  if (Date.now() - BN.luc > 3 * 60e3) taiBaiNop({ im: true });
}

/* thẻ 1 bài nộp – dùng chung cho mục Bài nộp và thẻ Bài tập của từng lớp */
function bnThe1(x) {
    const xem = bnXem();
    const h = x.hv, L = h ? (S.lop_hoc_vien.filter(y => y.hoc_vien_id === h.id).map(y => lopTheoId(y.lop_id)).find(l => l && l.dang_hoat_dong !== false)) : null;
    return `<article class="the-giay bn-the ${xem[x.key] ? 'da-xem' : ''}">
      <div class="dau-muc"><div><h3>${esc(h ? (h.ten_goi || h.ho_ten) : x.ten)} ${h ? '' : the('chưa ghép tên', 'vang')} <small class="mo">${L ? esc(tenLopIn(L)) : ''}</small></h3>
        <p class="mo nho">${the(bnSach(x))} ${esc(x.bai)} · ${esc(x.tg)}</p></div>
        <b class="bn-diem">${esc(x.diem)}</b>${typeof vcCuaBai === 'function' && vcCuaBai(x.key) ? `<span class="bn-vc" title="Bài này trúng voucher học tập">🎁 ${vcCuaBai(x.key).phan_tram}%</span>` : ''}</div>
      ${x.sai.length ? `<details ${x.sai.length <= 4 ? 'open' : ''}><summary>Câu sai (${x.sai.length})</summary><ul class="bn-sai">${x.sai.map(bnDongSai).join('')}</ul></details>` : ''}
      ${x.tu.length ? `<p class="nho">📒 Vào sổ từ: ${x.tu.map(t => `<b>${esc(t[0])}</b>`).join('、')}</p>` : ''}
      ${x.ghiAm.length ? (x.repo === 'noi' || x.ghiAm.some(a => a.nhan.includes('‖')) ? `<div class="bn-ga">${x.ghiAm.map(a => `<div><span>${esc(a.nhan.replace(/^▶\s*/, '')).replace(' ‖ ', '<br><small>').replace(/$/, a.nhan.includes('‖') ? '</small>' : '')}</span>${bnPhat(a.u)}<a class="nut nho" href="${esc(a.u)}" target="_blank" rel="noopener">Mở</a></div>`).join('')}</div>` : `<p class="nhom-nut trai">${x.ghiAm.map(a => `<a class="nut nho" href="${esc(a.u)}" target="_blank" rel="noopener">${esc(a.nhan)}</a>`).join('')}</p>`) : ''}
      ${h ? `<div class="bn-nx">${bnNx(x) ? '<p class="bn-nx-da">✓ Đã gửi nhận xét · học viên xem được trên trang Lớp của tôi</p>' : ''}${bnCoNhap(x) ? '<p class="bn-nx-nhap">✎ Bản nháp chưa gửi – bấm Gửi nhận xét để học viên thấy</p>' : ''}<textarea rows="2" data-bn-nx="${esc(x.key)}" placeholder="Sửa bài / nhận xét của Thầy – học viên xem được trên trang Lớp của tôi">${esc(bnCoNhap(x) ? bnNhap()[x.key] : bnNx(x))}</textarea></div>` : ''}
      <div class="nhom-nut trai">
        ${h ? `<button class="nut nho" data-act="bn-luu-nx" data-key="${esc(x.key)}">${bnNx(x) ? 'Lưu nhận xét' : 'Gửi nhận xét'}</button><button class="nut nho" data-act="bn-thu" data-key="${esc(x.key)}" title="Thu giọng Thầy sửa bài (tối đa 3 phút) – gửi kèm nhận xét">🎙 Thu giọng</button>` : ''}
        ${!h ? `<button class="nut nho" data-act="bn-ghep" data-key="${esc(x.key)}">Ghép với học viên…</button>` : `<button class="nut nho" data-act="so-tu" data-hv="${h.id}">📒 Sổ từ</button>`}
        <button class="nut nho ${xem[x.key] ? '' : 'chinh'}" data-act="bn-xem" data-key="${esc(x.key)}">${xem[x.key] ? '↺ Đánh dấu chưa xem' : '✓ Đã xem / đã sửa'}</button>
      </div></article>`;
  }

function vBaiNop() {
  const urls = bnUrl(), coUrl = Object.values(urls).some(Boolean);
  if (coUrl && maQT() && !BN.ds && !BN.dang) setTimeout(() => taiBaiNop(), 0);
  const xem = bnXem(), timC = bnChuan(BN.tim || '');
  const ds = (BN.ds || []).filter(x => BN.loc === 'tat' ? true : BN.loc === 'nx' ? !!bnNx(x) : (!xem[x.key] && !x.thay))
    .filter(x => !timC || bnChuan(`${x.hv ? (x.hv.ten_goi || '') + ' ' + (x.hv.ho_ten || '') : x.ten} ${x.bai} ${bnNx(x) || ''}`).includes(timC));
  const soNx = (BN.ds || []).filter(x => bnNx(x)).length;
  const chua = bnChuaXem().length;
  return `
  <header class="dau-trang gon"><div><p class="mat-tren">Học viên làm bài trên web</p><h1>Bài nộp ${chua ? `<span class="dem-nho">${chua}</span>` : ''}</h1></div>
    <div class="nhom-nut"><button class="nut" data-act="kt-mo" title="Rà trang hỏng, tranh/file thiếu trên 9 bộ bài">🩺 Kiểm tra web</button><button class="nut" data-act="bn-cai">⚙ Link Sheet</button><button class="nut chinh" data-act="bn-tai" ${BN.dang ? 'disabled' : ''}>${BN.dang ? 'Đang tải…' : '⟳ Tải bài mới'}</button></div></header>
  ${typeof khoiLoiNop === 'function' ? khoiLoiNop() : ''}
  ${!maQT() ? `<section class="the-giay"><p class="canh-bao">Thầy dán mã quản trị ở trang <a href="#/ma-hv">Mã học viên</a> trước nhé.</p></section>` : ''}
  ${!coUrl ? `<section class="the-giay">${oTrong('Chưa nối Sheet nhận bài. Thầy dán đoạn BaoBai-HSKx.gs vào Apps Script của từng Sheet kết quả, triển khai, rồi dán link /exec vào đây.', '<button class="nut chinh" data-act="bn-cai">Dán link Sheet</button>')}</section>` : ''}
  ${BN.loiDay ? `<p class="bao-loi">⚠ Có bài chưa đưa được lên trang Lớp của tôi: ${esc(BN.loiDay)} – Thầy chụp dòng này gửi em nhé.</p>` : ''}${BN.coBang === false ? `<p class="bao-loi">⚠ Chưa đưa được bài lên trang Lớp của tôi: Supabase chưa có bảng bai_lam (chạy file SQL 12).</p>` : ''}
  ${('Notification' in window) && Notification.permission !== 'granted' ? `<p class="bn-bao-goi">🔔 Muốn máy này tự báo khi học viên nộp bài? <button class="nut nho chinh" data-act="bn-bao-bat">Bật thông báo</button></p>` : ''}
  ${Object.keys(BN.loi).length ? `<p class="bao-loi">⚠ ${Object.entries(BN.loi).map(([r, m]) => `<b>${BN_SACH[r]}</b>: ${esc(m)}`).join('<br>')}</p>` : ''}
  ${khoiChuaNop()}
  ${BN.ds ? `<nav class="phan-doan">${[['chua', `Chưa xem (${chua})`], ['nx', `Đã nhận xét (${soNx})`], ['tat', `Tất cả (${BN.ds.length})`]].map(([v, c]) => `<button data-act="bn-loc" data-v="${v}" class="${BN.loc === v ? 'on' : ''}">${c}</button>`).join('')}
    ${chua && BN.loc === 'chua' ? `<button class="nut nho" data-act="bn-xem-het">✓ Đánh dấu đã xem hết</button>` : ''}
</nav>
    ${BN.loc !== 'chua' ? `<div class="bn-tim-o"><input type="search" class="bn-tim" placeholder="🔍 Tìm theo tên học viên, bài, nội dung nhận xét…" value="${esc(BN.tim || '')}"></div>` : ''}
    ${ds.length ? ds.slice(0, 120).map(x => bnThe1(x)).join('') : `<section class="the-giay">${oTrong(timC ? 'Không tìm thấy bài nào khớp.' : BN.loc === 'chua' ? 'Không còn bài nào chưa xem 🎉' : BN.loc === 'nx' ? 'Chưa gửi nhận xét nào.' : 'Chưa có bài nộp.')}</section>`}` : ''}`;
}

async function bnDanhDau(keys, co) {
  const x = { ...bnXem() }; keys.forEach(k => { if (co) x[k] = 1; else delete x[k]; });
  const ks = Object.keys(x); if (ks.length > 3000) ks.slice(0, ks.length - 3000).forEach(k => delete x[k]);
  await luuCaiDat('bai_nop_xem', x);
  try { localStorage.setItem('gyq_bn_chua', String(bnChuaXem().length)); } catch (e) { }
}

const HD_BN = {
  'bn-tai': () => taiBaiNop(),
  /* (29) nhận xét bằng giọng nói: thu → tải lên kho 'nhan-xet' → chèn dòng "🎙 link" vào nhận xét → tự gửi */
  'bn-thu': async el => {
    const x = (BN.ds || []).find(y => y.key === el.dataset.key); if (!x) return;
    if (BN_THU.rec) { BN_THU.rec.stop(); return; }
    if (!(typeof coSupa === 'function' && coSupa())) { toast('Cần đăng nhập Supabase mới gửi được giọng nói', 'canh'); return; }
    let st;
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast('Safari chưa cho dùng micro – Thầy bấm Cho phép khi Safari hỏi nhé', 'canh'); return; }
    const kieu = ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    const rec = new MediaRecorder(st, kieu ? { mimeType: kieu, audioBitsPerSecond: 48000 } : undefined), phan = [], bd = Date.now();
    BN_THU.rec = rec; el.classList.add('chinh');
    const dem = setInterval(() => { const g = Math.round((Date.now() - bd) / 1000); el.textContent = `⏹ Dừng · ${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}`; if (g >= 180) rec.stop(); }, 250);
    rec.ondataavailable = e => { if (e.data && e.data.size) phan.push(e.data); };
    rec.onstop = async () => {
      clearInterval(dem); st.getTracks().forEach(t => t.stop()); BN_THU.rec = null; el.classList.remove('chinh');
      if (Date.now() - bd < 1500) { el.textContent = '🎙 Thu giọng'; toast('Đoạn thu ngắn quá, Thầy thu lại nhé', 'canh'); return; }
      el.disabled = true; el.textContent = 'Đang gửi giọng…';
      try {
        const loai = (rec.mimeType || kieu || 'audio/mp4').split(';')[0], duoi = /webm/.test(loai) ? 'webm' : 'm4a';
        const path = `${homNay().slice(0, 7)}/${x.hv ? x.hv.id : 'chua-ghep'}-${Date.now()}.${duoi}`;
        const up = await DBX.sb.storage.from('nhan-xet').upload(path, new Blob(phan, { type: loai }), { contentType: loai });
        if (up.error) throw new Error(/bucket|not found/i.test(up.error.message || '') ? 'Chưa có kho giọng nói – Thầy chạy file SQL 20 trước nhé' : up.error.message);
        const url = DBX.sb.storage.from('nhan-xet').getPublicUrl(path).data.publicUrl;
        const o = (el.closest('.bn-the') && el.closest('.bn-the').querySelector('[data-bn-nx]')) || document.querySelector(`[data-bn-nx="${CSS.escape(x.key)}"]`);
        if (o) o.value = (o.value.trim() ? o.value.trim() + '\n' : '') + '🎙 ' + url;
        const nut = (el.closest('.bn-the') && el.closest('.bn-the').querySelector('[data-act="bn-luu-nx"]')) || document.querySelector(`[data-act="bn-luu-nx"][data-key="${CSS.escape(x.key)}"]`);
        if (nut) await HD_BN['bn-luu-nx'](nut);
      } catch (e) { baoLoi(e); }
      finally { el.disabled = false; el.textContent = '🎙 Thu giọng'; }
    };
    rec.start(1000);
  },
  'bn-loc': el => { BN.loc = el.dataset.v; BN.tim = ''; ve(); },
  'bn-xem': async el => { const k = el.dataset.key; await bnDanhDau([k], !bnXem()[k]); ve(); },
  'bn-xem-het': async () => { await bnDanhDau(bnChuaXem().map(x => x.key), true); toast('Đã đánh dấu xem hết ✓'); ve(); },
  'bn-luu-nx': async el => {
    const x = (BN.ds || []).find(y => y.key === el.dataset.key); if (!x) return;
    /* lấy đúng ô của thẻ có nút vừa bấm (2 thẻ trùng khoá không lấy nhầm ô trống của thẻ kia) */
    const the = el.closest('.bn-the'), o = (the && the.querySelector('[data-bn-nx]')) || document.querySelector(`[data-bn-nx="${CSS.escape(x.key)}"]`);
    const text = (o ? o.value : (bnNhap()[x.key] || '')).trim();
    if (!text && !bnNx(x)) { toast('Ô nhận xét đang trống – Thầy gõ nhận xét rồi bấm Gửi nhé', 'canh'); if (o) o.focus(); return; }
    if (!text && !confirm('Ô đang trống – Thầy muốn XOÁ nhận xét đã gửi cho bài này?')) return;
    el.disabled = true;
    try {
      let web = false, sheet = false;
      if (typeof coSupa === 'function' && coSupa() && BN.coBang !== false && x.hv) {
        const t = bnThoiGian(x);
        const { error } = await DBX.sb.from('bai_lam').upsert({ khoa: x.key, hoc_vien_id: x.hv.id, sach: bnSach(x), bai: x.bai, diem: x.diem, thoi_gian: x.tg, ngay: t > 1e10 ? new Date(t).toISOString() : null, sai: x.sai, ghi_am: bnGa(x), nhan_xet: text, nx_luc: new Date().toISOString() }, { onConflict: 'khoa' });
        if (!error) { web = true; BN.nxWeb[x.key] = text; } else if (/bai_lam|relation|schema cache/i.test(error.message || '')) BN.coBang = false; else throw error;
      }
      try {
        const r = await fetch(bnUrl()[x.repo] + '?' + new URLSearchParams({ admin: maQT(), act: 'nx', sh: x.sh, r: x.r, text, t: Date.now() }), { cache: 'no-store', redirect: 'follow' });
        const j = await r.json(); if (j.ok) { sheet = true; x.nx = text; }
      } catch (e) { }
      if (!web && !sheet) throw new Error('Chưa lưu được nhận xét, Thầy thử lại nhé');
      if (text) bnBaoMail(x, text);   // email báo học viên (nếu đã dán link BaoSuaBai ở ⚙ Link Sheet)
      bnLuuNhap(x.key, null);
      await bnDanhDau([x.key], true);
      toast(web ? 'Đã gửi nhận xét – học viên xem được trên trang Lớp của tôi ✓' : !x.hv ? 'Đã ghi vào Sheet ✓ – nhưng bài này CHƯA GHÉP với học viên nên học viên chưa thấy. Bấm “Ghép với học viên…”' : 'Đã ghi nhận xét vào Sheet ✓ (chạy file SQL 12 để học viên xem trên trang Lớp của tôi)', !x.hv ? 'canh' : undefined); ve();
    } catch (e) { baoLoi(e); } finally { el.disabled = false; }
  },
  'bn-ghep': el => {
    const x = (BN.ds || []).find(y => y.key === el.dataset.key); if (!x) return;
    moHop({ tieuDe: 'Ghép tên “' + esc(x.ten) + '”', noiDung: `<p class="mo nho">Tên này trong Sheet là của học viên nào? Các bài sau có cùng tên sẽ tự ghép.</p>
      <select name="hv"><option value="">— chọn —</option><option value="0">Không phải học viên (bài thử của Thầy…)</option>${S.hoc_vien.slice().sort((a, b) => (a.ten_goi || a.ho_ten).localeCompare(b.ten_goi || b.ho_ten, 'vi')).map(h => `<option value="${h.id}">${esc(h.ten_goi || h.ho_ten)}${h.ho_ten && h.ten_goi ? ' · ' + esc(h.ho_ten) : ''}</option>`).join('')}</select>`,
      nut: [{ chu: 'Huỷ', bam: () => {} }, { chu: 'Lưu', kieu: 'chinh', bam: async m => {
        const v = docForm(m).hv; if (v === '') return false;
        await luuCaiDat('bai_nop_ten', { ...bnTen(), [bnChuan(x.ten)]: Number(v) });
        (BN.ds || []).forEach(y => { y.hv = bnHvGhep(y.ma, y.ten, y.repo); });
        if (Number(v) === 0) await bnDanhDau((BN.ds || []).filter(y => bnChuan(y.ten) === bnChuan(x.ten)).map(y => y.key), true);
        await bnNhapSoTu(); ve();
      } }] });
  },
  'bn-cai': () => {
    const u = bnUrl();
    moHop({ tieuDe: '⚙ Link Sheet nhận bài', rong: true, noiDung: `<p class="mo nho">Mỗi Sheet kết quả: dán đoạn BaoBai-HSKx.gs (em gửi riêng) vào Apps Script → Triển khai (Ứng dụng web · Tôi · Bất kỳ ai) → copy link <b>/exec</b> dán vào đây.</p>
      ${Object.entries(BN_SACH).map(([r, t]) => `<label>${t}<input name="${r}" value="${esc(u[r] || '')}" placeholder="https://script.google.com/macros/s/…/exec"></label>`).join('')}
      <hr><p class="mo nho">📧 <b>Email báo học viên khi Thầy sửa bài</b>: dán BaoSuaBai.gs vào Apps Script riêng → Triển khai → dán link <b>/exec</b> vào đây. Để trống = không gửi email.</p>
      <label>Link BaoSuaBai (gửi email)<input name="mail" value="${esc(caiDat('mail_sua_url', '') || '')}" placeholder="https://script.google.com/macros/s/…/exec"></label>`,
      nut: [{ chu: 'Huỷ', bam: () => {} }, { chu: 'Lưu', kieu: 'chinh', bam: async m => {
        const f = docForm(m), x = {};
        for (const r of Object.keys(BN_SACH)) { const s = (f[r] || '').trim().replace(/\/u\/\d+\//, '/'); if (s && !/^https:\/\/script\.google\.com\/.+\/exec$/.test(s)) { toast(`Link ${BN_SACH[r]} phải là link …/exec`, 'canh'); return false; }
          if (s && typeof SHEET_MA !== 'undefined' && Object.values(SHEET_MA).includes(s)) { toast(`Link ${BN_SACH[r]} là link Sheet MÃ HỌC VIÊN, Thầy lấy link của Sheet KẾT QUẢ bài nộp nhé`, 'canh'); return false; }
          x[r] = s; }
        const mail = (f.mail || '').trim().replace(/\/u\/\d+\//, '/');
        if (mail && !/^https:\/\/script\.google\.com\/.+\/exec$/.test(mail)) { toast('Link BaoSuaBai phải là link …/exec', 'canh'); return false; }
        await luuCaiDat('mail_sua_url', mail);
        await luuCaiDat('bai_nop_url', x); BN.ds = null; toast('Đã lưu ✓'); ve();
      } }] });
  },
};
HD_THEM.push(HD_BN);


/* Câu sai: tách "học viên chọn" (đỏ) và "đáp án đúng" (xanh) */
function bnDongSai(s) {
  let m = s.match(/^(.*?):?\s*chọn\s*[“"](.*?)[”"]\s*·\s*đúng:?\s*[“"](.*?)[”"]\s*$/);
  if (!m) { const k = s.match(/^(.*?)\s*→\s*(.*?)\s*\((?:đúng|câu sai là):\s*(.*?)\)\s*$/); if (k) m = k; }
  if (!m) { const v = s.match(/^\[(.+?)\]\s*(.*?)\s*→\s*(.+)$/); if (v) return `<li><b>${esc(v[1])}</b>${v[2] ? `<div class="bn-cau">${esc(v[2])}</div>` : '<br>'}<span>✎ ${esc(v[3])}</span></li>`; }
  if (!m) { const g = s.match(/^Gõ câu\s*(.*?)\s*→\s*gõ:\s*(.*)$/); if (g) m = [s, 'Gõ câu', g[2], g[1], 'Gõ']; }
  if (!m) return `<li>${esc(s)}</li>`;
  let [nhan, ...cau] = String(m[1]).split(' ‖ ');
  const ng = !cau.length && nhan.match(/^\[(.+?)\]\s*(.+)$/); if (ng) { nhan = ng[1]; cau = [ng[2]]; }
  return `<li><b>${esc(nhan)}</b>${cau.length ? `<div class="bn-cau">${esc(cau.join(' · '))}</div>` : '<br>'}<span class="do-chu">✗ ${m[4] || 'Chọn'}: ${esc(m[2] || '(bỏ trống)')}</span> · <span class="xanh-chu">✓ Đúng: ${esc(m[3])}</span></li>`;
}

/* (10.25) ô tìm trong Bài nộp – giữ con trỏ khi gõ */
document.addEventListener('input', e => {
  if (!e.target.matches || !e.target.matches('.bn-tim')) return;
  BN.tim = e.target.value; clearTimeout(BN._tt);
  BN._tt = setTimeout(() => { const v = BN.tim; ve(); const o = document.querySelector('.bn-tim'); if (o) { o.focus(); o.setSelectionRange(v.length, v.length); } }, 250);
});

/* (16/12) giữ bản nháp nhận xét: trang tự làm mới mỗi phút / khi quay lại app không còn xoá chữ Thầy đang gõ dở */
function bnNhap() { if (!BN._nhap) { try { BN._nhap = JSON.parse(localStorage.getItem('gyq_bn_nhap') || '{}') || {}; } catch (e) { BN._nhap = {}; } } return BN._nhap; }
function bnLuuNhap(k, v) { const d = bnNhap(); if (v == null) delete d[k]; else d[k] = v; try { localStorage.setItem('gyq_bn_nhap', JSON.stringify(d)); } catch (e) { } }
const bnCoNhap = x => { const v = bnNhap()[x.key]; return v != null && v.trim() !== (bnNx(x) || '').trim(); };
document.addEventListener('input', e => {
  if (!e.target.matches || !e.target.matches('[data-bn-nx]')) return;
  bnLuuNhap(e.target.dataset.bnNx, e.target.value);
});

/* =========================================================
   EMAIL BÁO HỌC VIÊN KHI THẦY SỬA BÀI (bản 10.27)
   · Web gửi từng lần sửa sang Apps Script BaoSuaBai.gs; script gom và gửi email kèm PDF.
   · Quy tắc: học viên nộp 1 bài trong ngày → gửi ngay khi sửa xong; nhiều bài trong ngày → gom 1 email
     khi sửa hết (hoặc 3 tiếng sau lần lưu cuối); không gửi 22h–7h (giữ đến 7h sáng).
   ========================================================= */
const bnNgayVN = x => new Date(bnThoiGian(x)).toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
async function bnBaoMail(x, text) {
  const url = (caiDat('mail_sua_url', '') || '').trim();
  if (!url || !x.hv) return;
  const ten = x.hv.ten_goi || x.hv.ho_ten || 'học viên';
  if (!x.hv.email) { toast(`${ten} chưa có email nên chưa gửi được email báo sửa bài`, 'canh'); return; }
  const ngay = bnNgayVN(x);
  const cung = (BN.ds || []).filter(y => y.hv && y.hv.id === x.hv.id && !y.thay && bnNgayVN(y) === ngay);
  const tong = Math.max(1, cung.length), da = Math.max(1, cung.filter(y => y.key === x.key || bnNx(y)).length);
  const L = (S.lop_hoc_vien || []).filter(r => r.hoc_vien_id === x.hv.id).map(r => (S.lop || []).find(l => l.id === r.lop_id)).filter(Boolean)[0];
  const cd = L && typeof congCD === 'function' ? congCD()[L.id] : null, mh = maCua(x.hv, x.repo);
  const u = typeof congUrl === 'function' ? congUrl() : 'https://guangyuhanyu.github.io/lop/';
  const link = mh ? `${u}?ma=${mh}` : cd && cd.ma ? `${u}?ma=${cd.ma}` : u;
  const body = JSON.stringify({ admin: maQT(), act: 'sua', hv: { id: x.hv.id, ten, email: String(x.hv.email).trim() }, link, ngay, tong, da,
    bai: { khoa: x.key, sach: bnSach(x) || '', bai: x.bai, diem: x.diem, tg: x.tg, sai: (x.sai || []).slice(0, 80), tu: (x.tu || []).slice(0, 80), ga: bnGa(x), nx: text } });
  try {
    const r = await fetch(url, { method: 'POST', body, redirect: 'follow' });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error === 'admin' ? 'sai mã quản trị' : (j.error || 'lỗi'));
    toast(j.trang === 'gui' ? `Đã gửi email báo sửa bài cho ${ten} ✓` : `Email báo ${ten} sẽ gửi sau (đang gom bài / ngoài giờ 7h–22h) ✓`);
  } catch (e) { toast('Chưa gửi được email báo học viên: ' + (e.message || e) + ' (nhận xét vẫn đã lưu)', 'canh'); }
}
