/* =====================================================================
   sach.js · (10.23) 📚 Sách & đáp án
   Tủ sách PDF riêng (Supabase Storage 'sach', chỉ Thầy đăng nhập mới mở được)
   · đọc trên điện thoại/máy tính bằng pdf.js · lưu sẵn trên máy để mở không cần mạng
   · mục lục bài → trang, trang đánh dấu, nhớ trang đang đọc
   · ghi chú vẽ (bút, dạ quang, tẩy) đồng bộ máy tính ↔ điện thoại (bảng sach_net)
   · từ thẻ buổi học ở Hôm nay: nút 📕 Sách mở đúng bài đang học
   ===================================================================== */
const SACH = { ds: null, dangTai: false, loi: '', luuMay: {} };
const LOAI_SACH = { sach: ['📗', 'Sách'], bai_tap: ['📘', 'Bài tập'], dap_an: ['📕', 'Đáp án'], tong_hop: ['🎓', 'Tổng hợp cuối khoá'], khac: ['📄', 'Khác'] };
const NHOM_SACH = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'Khác'];
const KHO_MAY = 'gyq-sach-v1';
const MB = n => (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' MB';

/* (12/2026) 棒 khen / 等一下 – dùng chung gy-khen.js của trang chủ */
function svKhen(k) {
  const chay = () => { if (k === 'bang') window.GYKhen.bang(); else window.GYKhen.doi(); };
  if (window.GYKhen) return chay();
  const sc = document.createElement('script'); sc.src = 'https://guangyuhanyu.github.io/gy-khen.js?v=2'; sc.onload = () => window.GYKhen && chay(); document.head.appendChild(sc);
}
/* ---------- dữ liệu: Supabase, hoặc bộ nhớ máy khi chạy thử ---------- */
const SACH_LOCAL = { ds: [], net: {}, file: {} };
const SDB = {
  async ds() {
    if (!coSupa()) return SACH_LOCAL.ds.slice();
    const { data, error } = await DBX.sb.from('sach').select('*').order('nhom').order('thu_tu').order('id'); if (error) throw error; return data || [];
  },
  async them(r) {
    if (!coSupa()) { const x = { id: Date.now(), muc_luc: {}, danh_dau: [], trang_doc: 1, ...r }; SACH_LOCAL.ds.push(x); return x; }
    const { data, error } = await DBX.sb.from('sach').insert(r).select().single(); if (error) throw error; return data;
  },
  async sua(id, p) {
    if (!coSupa()) { Object.assign(SACH_LOCAL.ds.find(x => x.id === id) || {}, p); return; }
    const { error } = await DBX.sb.from('sach').update(p).eq('id', id); if (error) throw error;
  },
  async xoa(s) {
    if (!coSupa()) { SACH_LOCAL.ds = SACH_LOCAL.ds.filter(x => x.id !== s.id); return; }
    await DBX.sb.storage.from('sach').remove([s.duong_dan]);
    const { error } = await DBX.sb.from('sach').delete().eq('id', s.id); if (error) throw error;
  },
  async up(path, file) {
    if (!coSupa()) { SACH_LOCAL.file[path] = file; return; }
    const { error } = await DBX.sb.storage.from('sach').upload(path, file, { contentType: 'application/pdf', upsert: false }); if (error) throw error;
  },
  async tai(path, tienDo) {
    if (!coSupa()) return SACH_LOCAL.file[path];
    const { data, error } = await DBX.sb.storage.from('sach').createSignedUrl(path, 600); if (error) throw error;
    const r = await fetch(data.signedUrl); if (!r.ok) throw new Error('Không tải được sách (' + r.status + ')');
    const tong = +r.headers.get('content-length') || 0; if (!r.body || !tong) return await r.blob();
    const rd = r.body.getReader(), phan = []; let co = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; phan.push(value); co += value.length; tienDo && tienDo(co / tong); }
    return new Blob(phan, { type: 'application/pdf' });
  },
  async net(id) {
    if (!coSupa()) return { ...(SACH_LOCAL.net[id] || {}) };
    const { data, error } = await DBX.sb.from('sach_net').select('trang,net').eq('sach_id', id); if (error) throw error;
    const o = {}; (data || []).forEach(x => o[x.trang] = x.net || []); return o;
  },
  async luuNet(id, trang, net) {
    if (!coSupa()) { (SACH_LOCAL.net[id] = SACH_LOCAL.net[id] || {})[trang] = net; return; }
    const { error } = await DBX.sb.from('sach_net').upsert({ sach_id: id, trang, net, cap_nhat: new Date().toISOString() }); if (error) throw error;
  },
};
async function sachTai(veLai = true) {
  if (SACH.dangTai) return; SACH.dangTai = true;
  try { SACH.ds = await SDB.ds(); SACH.loi = ''; await sachKiemMay(); }
  catch (e) { SACH.ds = []; SACH.loi = /relation|does not exist|schema cache/i.test(e.message || '') ? 'chua-sql' : (e.message || String(e)); }
  SACH.dangTai = false; if (veLai) ve();
}
/* bản lưu trên máy (Cache API) */
async function sachKiemMay() {
  SACH.luuMay = {};
  try { const c = await caches.open(KHO_MAY); (await c.keys()).forEach(r => SACH.luuMay[new URL(r.url).pathname.replace(/^\/__sach\//, '')] = 1); } catch (e) { }
}
const khoaMay = p => new Request(location.origin + '/__sach/' + p);
async function sachFile(s, tienDo) {
  try { const c = await caches.open(KHO_MAY), m = await c.match(khoaMay(s.duong_dan)); if (m) return await m.blob(); } catch (e) { }
  const b = await SDB.tai(s.duong_dan, tienDo);
  try { const c = await caches.open(KHO_MAY); await c.put(khoaMay(s.duong_dan), new Response(b, { headers: { 'Content-Type': 'application/pdf' } })); SACH.luuMay[s.duong_dan] = 1; } catch (e) { }
  return b;
}
async function sachBoMay(s) { try { const c = await caches.open(KHO_MAY); await c.delete(khoaMay(s.duong_dan)); delete SACH.luuMay[s.duong_dan]; } catch (e) { } }

/* ---------- pdf.js (nạp khi cần) ---------- */
let PDFJS = null;
async function napPdf() {
  if (PDFJS) return PDFJS;
  PDFJS = await import(new URL('vendor/pdfjs/pdf.min.mjs?v=4.10', location.href).href);
  PDFJS.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs?v=4.10', location.href).href;
  return PDFJS;
}

/* ---------- lớp ↔ nhóm sách, bài đang học ---------- */
function nhomSachLop(L) {
  if (!L) return '';
  const k = typeof khoaHienTai === 'function' ? khoaHienTai(L.id) : null;
  const s = `${(typeof trinhDoCua === 'function' && trinhDoCua(L, k)) || ''} ${L.ten || ''}`.toLowerCase();
  const m = /hsk\s*([1-9])/.exec(s); return m ? 'HSK ' + m[1] : '';
}
function baiDangHoc(L, b) {
  const lay = t => { const m = /b[àa]i\s*(\d+)/i.exec(t || ''); return m ? +m[1] : null; };
  if (b && lay(b.noi_dung)) return lay(b.noi_dung);
  const ds = S.buoi_hoc.filter(x => x.lop_id === L.id && x.trang_thai === 'da_day' && x.noi_dung).sort(soBuoi);
  for (let i = ds.length - 1; i >= 0; i--) { const n = lay(ds[i].noi_dung); if (n) return n; }
  return null;
}
const sachCuaNhom = n => (SACH.ds || []).filter(s => s.nhom === n).sort((a, b) => Object.keys(LOAI_SACH).indexOf(a.loai) - Object.keys(LOAI_SACH).indexOf(b.loai));
function nutSachBuoi(L, b) {
  if (SACH.ds === null && !SACH.dangTai && typeof coSupa === 'function' && coSupa()) sachTai();
  if (!L || !SACH.ds) return '';
  const n = nhomSachLop(L); if (!n || !sachCuaNhom(n).length) return '';
  return `<button class="nut nho" data-act="sach-lop" data-lop="${L.id}" data-b="${b ? b.id : ''}" title="Mở sách ${esc(n)}">📕 Sách</button>`;
}
function moSachLop(L, b) {
  const n = nhomSachLop(L), ds = sachCuaNhom(n), bai = baiDangHoc(L, b);
  const trangCho = s => (bai && s.muc_luc && s.muc_luc[bai]) || s.trang_doc || 1;
  if (ds.length === 1) return moDocSach(ds[0], trangCho(ds[0]));
  moHop({
    tieuDe: `📚 ${esc(n)}${bai ? ` · Bài ${bai}` : ''}`,
    noiDung: `<div class="sa-chon">${ds.map(s => `<button class="sa-chon-1" data-sach-mo="${s.id}"><i>${LOAI_SACH[s.loai] ? LOAI_SACH[s.loai][0] : '📄'}</i><span><b>${esc(s.ten)}</b><small>${bai && s.muc_luc && s.muc_luc[bai] ? `Bài ${bai} · trang ${s.muc_luc[bai]}` : `đang đọc trang ${s.trang_doc || 1}`}</small></span></button>`).join('')}</div>`,
    nut: [{ chu: 'Đóng', bam: () => { } }],
    khiMo: (nd, dong) => nd.addEventListener('click', e => { const x = e.target.closest('[data-sach-mo]'); if (!x) return; const s = ds.find(z => z.id === Number(x.dataset.sachMo)); dong(); moDocSach(s, trangCho(s)); }),
  });
}

/* ---------- trang Tủ sách ---------- */
function vSach() {
  if (SACH.ds === null) { sachTai(); return `<div class="dau-trang"><h1>Sách & đáp án <small class="zh">教材</small></h1></div><p class="mo">Đang tải tủ sách…</p>`; }
  const dau = `<div class="dau-trang sa-dau"><h1>Sách & đáp án <small class="zh">教材</small></h1><button class="nut chinh" data-act="sach-them">＋ Thêm sách PDF</button></div>${typeof khoiSachLink === 'function' ? khoiSachLink() : ''}`;
  if (SACH.loi === 'chua-sql') return dau + `<div class="the-giay"><p>Thầy chạy file <b>23-sach.sql</b> trong Supabase → SQL Editor một lần để bật tủ sách nhé.</p></div>`;
  if (SACH.loi) return dau + `<div class="the-giay"><p class="mo">Chưa tải được tủ sách: ${esc(SACH.loi)}</p><button class="nut" data-act="sach-tai-lai">Thử lại</button></div>`;
  if (!SACH.ds.length) return dau + `<div class="the-giay sa-trong"><p>Tủ sách đang trống.</p><p class="mo">Bấm <b>＋ Thêm sách PDF</b> (nên làm trên máy tính), chọn file sách / bài tập / đáp án HSK 1–2. Mỗi file tối đa 50 MB.</p></div>`;
  const nhom = [...new Set([...NHOM_SACH, ...SACH.ds.map(s => s.nhom)])].filter(n => SACH.ds.some(s => s.nhom === n));
  return dau + nhom.map(n => `<section class="sa-nhom"><h2>${esc(n)}</h2><div class="sa-luoi">${sachCuaNhom(n).map(s => {
    const [ic, tl] = LOAI_SACH[s.loai] || LOAI_SACH.khac;
    return `<div class="sa-the" data-act="sach-mo" data-id="${s.id}"><div class="sa-gay sa-${esc(s.loai)}"><i>${ic}</i></div><div class="sa-tt"><b>${esc(s.ten)}</b>
      <small>${tl}${s.so_trang ? ` · ${s.so_trang} trang` : ''}${s.kich_thuoc ? ` · ${MB(s.kich_thuoc)}` : ''}</small>
      <small class="sa-tt2">${SACH.luuMay[s.duong_dan] ? '<span class="sa-may">✓ Có trên máy</span>' : '<span class="mo">Lần đầu mở sẽ tải về</span>'}${s.trang_doc > 1 ? ` · đang đọc tr. ${s.trang_doc}` : ''}${Object.keys(s.muc_luc || {}).length ? ` · ${Object.keys(s.muc_luc).length} bài` : ''}</small></div>
      <button class="sa-them" data-act="sach-sua" data-id="${s.id}" title="Sửa">⋯</button></div>`; }).join('')}</div></section>`).join('');
}
function moThemSach() {
  const dsNhom = [...new Set([...NHOM_SACH, ...(SACH.ds || []).map(s => s.nhom)])];
  moHop({
    tieuDe: '📚 Thêm sách PDF',
    noiDung: `<div class="form luoi-form">
      <label class="ca-dong">File PDF <small class="mo">(chọn được nhiều file · tối đa 50 MB/file)</small><input type="file" name="f" accept="application/pdf,.pdf" multiple></label>
      <label>Nhóm<select name="nhom">${dsNhom.map(n => `<option>${esc(n)}</option>`).join('')}</select></label>
      <label>Loại<select name="loai">${Object.entries(LOAI_SACH).map(([k, v]) => `<option value="${k}">${v[0]} ${v[1]}</option>`).join('')}</select></label>
      <p class="mo nho ca-dong sa-up-tt"></p></div>`,
    nut: [{ chu: 'Huỷ', bam: () => { } }, { chu: 'Tải lên', kieu: 'chinh', bam: async n => {
      const fs = [...$('[name=f]', n).files], tt = $('.sa-up-tt', n);
      if (!fs.length) { toast('Thầy chọn file PDF trước nhé', 'canh'); return false; }
      const to = fs.filter(f => f.size > 52428800); if (to.length) { toast(`${to.map(f => f.name).join(', ')} lớn hơn 50 MB – cần nén nhỏ lại`, 'canh'); return false; }
      const nhom = $('[name=nhom]', n).value, loai = $('[name=loai]', n).value; let xong = 0;
      $$('.hop-chan .nut', n.closest('.hop') || n).forEach(b => b.disabled = true);
      for (const f of fs) {
        try {
          tt.textContent = `Đang tải lên ${f.name} (${xong + 1}/${fs.length})…`;
          const path = `${Date.now()}-${f.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '-').slice(-60)}`;
          await SDB.up(path, f);
          let so = null; try { const P = await napPdf(); const d = await P.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise; so = d.numPages; d.destroy(); } catch (e) { }
          try { const c = await caches.open(KHO_MAY); await c.put(khoaMay(path), new Response(f, { headers: { 'Content-Type': 'application/pdf' } })); } catch (e) { }
          await SDB.them({ ten: f.name.replace(/\.pdf$/i, ''), nhom, loai, duong_dan: path, kich_thuoc: f.size, so_trang: so, thu_tu: (SACH.ds || []).length + xong });
          xong++;
        } catch (e) { baoLoi(e); }
      }
      toast(`Đã thêm ${xong}/${fs.length} sách ✓`); await sachTai();
    } }],
  });
}
function moSuaSach(s) {
  moHop({
    tieuDe: '✎ ' + esc(s.ten),
    noiDung: `<div class="form luoi-form">
      <label class="ca-dong">Tên<input name="ten" value="${esc(s.ten)}"></label>
      <label>Nhóm<input name="nhom" value="${esc(s.nhom || '')}" list="sa-nhom-ds"><datalist id="sa-nhom-ds">${NHOM_SACH.map(n => `<option>${n}</option>`).join('')}</datalist></label>
      <label>Loại<select name="loai">${Object.entries(LOAI_SACH).map(([k, v]) => `<option value="${k}" ${k === s.loai ? 'selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select></label>
      <p class="mo nho ca-dong">${s.so_trang || '?'} trang · ${s.kich_thuoc ? MB(s.kich_thuoc) : ''} · ${SACH.luuMay[s.duong_dan] ? 'đã lưu trên máy này' : 'chưa lưu trên máy này'}</p></div>`,
    nut: [
      { chu: 'Xoá sách', kieu: 'nguy', trai: true, bam: async () => { if (!confirm(`Xoá "${s.ten}" và mọi ghi chú trong sách?`)) return false; await SDB.xoa(s); await sachBoMay(s); toast('Đã xoá'); await sachTai(); } },
      ...(SACH.luuMay[s.duong_dan] ? [{ chu: 'Bỏ bản trên máy', trai: true, bam: async () => { await sachBoMay(s); toast('Đã bỏ bản lưu trên máy (sách vẫn còn trên mạng)'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => { const p = { ten: $('[name=ten]', n).value.trim() || s.ten, nhom: $('[name=nhom]', n).value.trim() || 'Khác', loai: $('[name=loai]', n).value }; await SDB.sua(s.id, p); Object.assign(s, p); toast('Đã lưu ✓'); ve(); } }],
  });
}

/* ---------- trình đọc ---------- */
const SV = { s: null, doc: null, trang: 1, zoom: 1, net: {}, ve: false, cong: 'do', lich: [], tre: {}, dangVe: null };
const BUT = { do: ['#CF3D2F', 4, 0], xanh: ['#2F6FB5', 4, 0], vang: ['#F5D90A', 22, 1] };
async function moDocSach(s, trang) {
  if (!s) return;
  document.querySelector('.sv') && document.querySelector('.sv').remove();
  Object.assign(SV, { s, doc: null, trang: Math.max(1, trang || s.trang_doc || 1), zoom: 1, net: {}, ve: false, cong: 'do', lich: [] });
  const o = document.createElement('div'); o.className = 'sv'; o.innerHTML = `
    <div class="sv-dau">
      <button class="sv-n" data-sv="dong" title="Đóng (Esc)">✕</button>
      <b class="sv-ten">${esc(s.ten)}</b>
      <div class="sv-tr"><button class="sv-n" data-sv="truoc" title="Trang trước (←)">‹</button><button class="sv-so" data-sv="nhay">…</button><button class="sv-n" data-sv="sau" title="Trang sau (→)">›</button></div>
      <button class="sv-n" data-sv="ml" title="Mục lục bài">☰</button><button class="sv-n sv-dd" data-sv="dd" title="Đánh dấu trang">🔖</button><button class="sv-n sv-but" data-sv="ve" title="Ghi chú">✏️</button><button class="sv-n" data-sv="bang" title="Khen cả lớp: 棒 tràn màn hình (C)" style="color:#CF3D2F;font-weight:900">棒</button><button class="sv-n" data-sv="doi" title="等一下 · chờ một chút (L, bấm lần nữa để tắt)">⏳</button>
    </div>
    <div class="sv-cong" hidden>
      ${Object.entries(BUT).map(([k, b]) => `<button class="sv-mau ${k === 'do' ? 'on' : ''}" data-cong="${k}" style="--m:${b[0]}" title="${k === 'vang' ? 'Dạ quang' : 'Bút'}"><i></i></button>`).join('')}
      <button class="sv-n" data-cong="tay" title="Tẩy (chạm vào nét để xoá)">⌫</button><button class="sv-n" data-sv="hoan" title="Hoàn tác">↶</button>
      <span class="sv-luu mo"></span><button class="sv-xong" data-sv="ve">Xong</button>
    </div>
    <div class="sv-than"><div class="sv-trang"><canvas></canvas><svg class="sv-net" xmlns="http://www.w3.org/2000/svg"></svg></div><p class="sv-cho">Đang mở sách…</p></div>
    <div class="sv-zoom"><button data-sv="nho">−</button><button data-sv="vua" class="sv-pt">100%</button><button data-sv="to">＋</button></div>
    <aside class="sv-ml" hidden></aside>`;
  document.body.appendChild(o); document.body.classList.add('sv-mo');
  ganDocSach(o);
  try {
    const cho = o.querySelector('.sv-cho');
    const [P, blob] = await Promise.all([napPdf(), sachFile(s, p => { cho.textContent = `Đang tải sách về máy… ${Math.round(p * 100)}%`; })]);
    if (!document.body.contains(o)) return;
    cho.textContent = 'Đang mở sách…';
    SV.doc = await P.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
    if (!s.so_trang) { s.so_trang = SV.doc.numPages; SDB.sua(s.id, { so_trang: s.so_trang }).catch(() => { }); }
    cho.remove();
    SDB.net(s.id).then(n => { SV.net = n; veNet(); }).catch(() => { });
    await veTrang();
  } catch (e) { const c = o.querySelector('.sv-cho'); if (c) c.textContent = 'Chưa mở được sách: ' + (e.message || e); }
}
function dongDocSach() {
  const o = document.querySelector('.sv'); if (!o) return;
  Object.keys(SV.tre).forEach(k => { clearTimeout(SV.tre[k]); });
  luuTrangDoc(true); luuNetNgay();
  if (SV.doc) { try { SV.doc.destroy(); } catch (e) { } }
  o.remove(); document.body.classList.remove('sv-mo'); SV.doc = null;
  if ((location.hash || '').startsWith('#/tu-sach')) ve();
}
let _veSo = 0;
async function veTrang() {
  const o = document.querySelector('.sv'); if (!o || !SV.doc) return;
  const n = SV.doc.numPages; SV.trang = Math.min(Math.max(1, SV.trang), n);
  o.querySelector('.sv-so').textContent = `${SV.trang} / ${n}`;
  o.querySelector('.sv-dd').classList.toggle('on', (SV.s.danh_dau || []).includes(SV.trang));
  o.querySelector('.sv-pt').textContent = Math.round(SV.zoom * 100) + '%';
  const so = ++_veSo, pg = await SV.doc.getPage(SV.trang); if (so !== _veSo) return;
  const than = o.querySelector('.sv-than'), W = than.clientWidth - 16, H = than.clientHeight - 16;
  const v1 = pg.getViewport({ scale: 1 }), doc = W < H * 0.9;   // điện thoại dựng: vừa bề ngang; máy tính: vừa cả trang
  const vua = doc ? W / v1.width : Math.min(W / v1.width, H / v1.height);
  const sc = vua * SV.zoom, dpr = Math.min(window.devicePixelRatio || 1, 3);
  let px = sc * dpr; const toiDa = 16e6 / (v1.width * v1.height); if (px * px > toiDa) px = Math.sqrt(toiDa);
  const vp = pg.getViewport({ scale: px }), cv = document.createElement('canvas');
  cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
  await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; if (so !== _veSo) return;
  const tr = o.querySelector('.sv-trang'), w = Math.floor(v1.width * sc), h = Math.floor(v1.height * sc);
  tr.style.width = w + 'px'; tr.style.height = h + 'px'; tr.style.transform = '';
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  tr.replaceChild(cv, tr.querySelector('canvas'));
  SV.ty = v1.height / v1.width;
  veNet();
  luuTrangDoc();
  // vẽ trước trang sau cho lật nhanh
  if (SV.trang < n) SV.doc.getPage(SV.trang + 1).catch(() => { });
}
function sangTrang(t) { if (!SV.doc) return; const m = Math.min(Math.max(1, t), SV.doc.numPages); if (m === SV.trang) return; luuNetNgay(); SV.trang = m; SV.lich = []; const th = document.querySelector('.sv-than'); if (th) th.scrollTop = 0; veTrang(); }
function luuTrangDoc(ngay) {
  clearTimeout(SV.tre.doc); const s = SV.s; if (!s) return; const t = SV.trang;
  const lam = () => { if (s.trang_doc !== t) { s.trang_doc = t; SDB.sua(s.id, { trang_doc: t }).catch(() => { }); } };
  if (ngay) lam(); else SV.tre.doc = setTimeout(lam, 1500);
}
/* --- nét vẽ: toạ độ theo khung 1000 × (1000·tỉ lệ trang) nên đúng trên mọi màn hình --- */
const netPath = x => `<path d="M${x.p}" stroke="${x.m}" stroke-width="${x.w}" ${x.h ? 'stroke-opacity=".38" stroke-linecap="butt"' : 'stroke-linecap="round"'} stroke-linejoin="round" fill="none"/>`;
function veNet() {
  const sv = document.querySelector('.sv-net'); if (!sv || !SV.ty) return;
  sv.setAttribute('viewBox', `0 0 1000 ${Math.round(1000 * SV.ty)}`); sv.setAttribute('preserveAspectRatio', 'none');
  sv.innerHTML = (SV.net[SV.trang] || []).map((x, i) => netPath(x).replace('<path ', `<path data-i="${i}" `)).join('');
  sv.classList.toggle('dang-ve', SV.ve);
}
function luuNet() { const o = document.querySelector('.sv-luu'); if (o) o.textContent = 'đang lưu…'; clearTimeout(SV.tre.net); const id = SV.s.id, t = SV.trang; SV.tre.net = setTimeout(() => guiNet(id, t), 900); SV.choNet = [id, t]; }
function luuNetNgay() { if (SV.choNet) { clearTimeout(SV.tre.net); guiNet(...SV.choNet); } }
function guiNet(id, t) {
  SV.choNet = null;
  SDB.luuNet(id, t, (SV.s && SV.s.id === id ? SV.net[t] : null) || []).then(() => { const o = document.querySelector('.sv-luu'); if (o) o.textContent = '✓ đã lưu'; })
    .catch(e => { const o = document.querySelector('.sv-luu'); if (o) o.textContent = '⚠ chưa lưu được'; console.error(e); });
}
function diemNet(e, sv) { const r = sv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000 * SV.ty)]; }
function xoaNetTai(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY); if (!el || el.tagName !== 'path' || el.dataset.i == null) return;
  const ds = SV.net[SV.trang] || []; const i = +el.dataset.i; SV.lich.push(ds.slice()); ds.splice(i, 1); SV.net[SV.trang] = ds; veNet(); luuNet();
}
/* --- mục lục / đánh dấu --- */
function veMucLuc() {
  const a = document.querySelector('.sv-ml'); if (!a) return; const s = SV.s, ml = s.muc_luc || {};
  const bai = Object.keys(ml).map(Number).sort((x, y) => x - y), dd = (s.danh_dau || []).slice().sort((x, y) => x - y);
  const goiY = (bai.length ? Math.max(...bai) : 0) + 1;
  a.innerHTML = `<div class="sv-ml-dau"><b>Mục lục</b><button class="sv-n" data-sv="ml">✕</button></div>
    <div class="sv-gan"><span>Trang ${SV.trang} là</span><label>Bài <input type="number" min="1" max="99" inputmode="numeric" value="${Object.keys(ml).find(k => ml[k] === SV.trang) || goiY}" class="sv-gan-so"></label><button class="nut nho chinh" data-sv="gan">Gắn</button></div>
    ${bai.length ? `<div class="sv-ml-ds">${bai.map(b => `<button data-di="${ml[b]}" class="${ml[b] === SV.trang ? 'on' : ''}"><b>Bài ${b}</b><span>tr. ${ml[b]}</span><i data-bo-bai="${b}" title="Bỏ">×</i></button>`).join('')}</div>` : '<p class="mo nho">Chưa gắn bài nào. Lật tới trang đầu của mỗi bài rồi bấm <b>Gắn</b> – lần sau bấm 📕 Sách ở buổi học là mở đúng bài.</p>'}
    <h4>🔖 Trang đánh dấu</h4>${dd.length ? `<div class="sv-ml-ds">${dd.map(t => `<button data-di="${t}" class="${t === SV.trang ? 'on' : ''}"><b>Trang ${t}</b><i data-bo-dd="${t}" title="Bỏ">×</i></button>`).join('')}</div>` : '<p class="mo nho">Bấm 🔖 trên thanh trên để đánh dấu trang hay dùng.</p>'}`;
}
function luuSach(p) { Object.assign(SV.s, p); SDB.sua(SV.s.id, p).catch(baoLoi); const x = (SACH.ds || []).find(z => z.id === SV.s.id); if (x && x !== SV.s) Object.assign(x, p); }

function ganDocSach(o) {
  const than = o.querySelector('.sv-than'), tr = o.querySelector('.sv-trang'), sv = o.querySelector('.sv-net');
  o.addEventListener('click', e => {
    const b = e.target.closest('[data-sv],[data-cong],[data-di],[data-bo-bai],[data-bo-dd]'); if (!b) return;
    if (b.dataset.boBai) { e.stopPropagation(); const ml = { ...(SV.s.muc_luc || {}) }; delete ml[b.dataset.boBai]; luuSach({ muc_luc: ml }); return veMucLuc(); }
    if (b.dataset.boDd) { e.stopPropagation(); luuSach({ danh_dau: (SV.s.danh_dau || []).filter(t => t !== +b.dataset.boDd) }); veMucLuc(); return veTrang(); }
    if (b.dataset.di) { sangTrang(+b.dataset.di); if (window.innerWidth < 760) o.querySelector('.sv-ml').hidden = true; else setTimeout(veMucLuc, 50); return; }
    if (b.dataset.cong) { SV.cong = b.dataset.cong; o.querySelectorAll('[data-cong]').forEach(x => x.classList.toggle('on', x === b)); return; }
    const a = b.dataset.sv;
    if (a === 'bang' || a === 'doi') return svKhen(a);
    if (a === 'dong') dongDocSach();
    else if (a === 'truoc') sangTrang(SV.trang - 1);
    else if (a === 'sau') sangTrang(SV.trang + 1);
    else if (a === 'nhay') { const t = prompt(`Tới trang (1–${SV.doc ? SV.doc.numPages : '?'}):`, SV.trang); if (t && +t) sangTrang(+t); }
    else if (a === 'ml') { const m = o.querySelector('.sv-ml'); m.hidden = !m.hidden; if (!m.hidden) veMucLuc(); }
    else if (a === 'gan') { const so = +o.querySelector('.sv-gan-so').value; if (!so) return; const ml = { ...(SV.s.muc_luc || {}) }; Object.keys(ml).forEach(k => { if (ml[k] === SV.trang) delete ml[k]; }); ml[so] = SV.trang; luuSach({ muc_luc: ml }); veMucLuc(); toast(`Đã gắn Bài ${so} → trang ${SV.trang} ✓`); }
    else if (a === 'dd') { const d = SV.s.danh_dau || [], co = d.includes(SV.trang); luuSach({ danh_dau: co ? d.filter(t => t !== SV.trang) : [...d, SV.trang] }); b.classList.toggle('on', !co); toast(co ? 'Đã bỏ đánh dấu' : `Đã đánh dấu trang ${SV.trang} 🔖`); if (!o.querySelector('.sv-ml').hidden) veMucLuc(); }
    else if (a === 've') { SV.ve = !SV.ve; o.querySelector('.sv-cong').hidden = !SV.ve; o.querySelector('.sv-but').classList.toggle('on', SV.ve); o.classList.toggle('dang-ve', SV.ve); veNet(); if (!SV.ve) luuNetNgay(); }
    else if (a === 'hoan') { if (SV.lich.length) { SV.net[SV.trang] = SV.lich.pop(); veNet(); luuNet(); } }
    else if (a === 'to' || a === 'nho' || a === 'vua') { SV.zoom = a === 'vua' ? 1 : Math.min(4, Math.max(1, Math.round((SV.zoom + (a === 'to' ? .5 : -.5)) * 2) / 2)); veTrang(); }
  });
  /* vẽ */
  sv.addEventListener('pointerdown', e => {
    if (!SV.ve) return; e.preventDefault(); sv.setPointerCapture(e.pointerId);
    if (SV.cong === 'tay') { SV.dangVe = { tay: 1 }; return xoaNetTai(e); }
    const b = BUT[SV.cong] || BUT.do, [x, y] = diemNet(e, sv);
    SV.dangVe = { m: b[0], w: b[1], h: b[2], d: [[x, y]] };
    sv.insertAdjacentHTML('beforeend', netPath({ ...SV.dangVe, p: `${x},${y}` }).replace('<path ', '<path class="dang" '));
  });
  sv.addEventListener('pointermove', e => {
    const d = SV.dangVe; if (!d) return; e.preventDefault();
    if (d.tay) return xoaNetTai(e);
    const [x, y] = diemNet(e, sv), q = d.d[d.d.length - 1]; if (Math.abs(x - q[0]) + Math.abs(y - q[1]) < 3) return;
    if (d.h) d.d = [d.d[0], [x, Math.round(d.d[0][1] + (y - d.d[0][1]) * .15)]]; else d.d.push([x, y]);   // dạ quang: kẻ gần như thẳng
    const p = sv.querySelector('path.dang'); if (p) p.setAttribute('d', 'M' + d.d.map(z => z.join(',')).join(' L'));
  });
  const thaVe = () => {
    const d = SV.dangVe; SV.dangVe = null; if (!d || d.tay) return;
    if (d.d.length < 2) d.d.push([d.d[0][0] + 1, d.d[0][1] + 1]);
    const ds = SV.net[SV.trang] || []; SV.lich.push(ds.slice());
    SV.net[SV.trang] = [...ds, { m: d.m, w: d.w, h: d.h, p: d.d.map(z => z.join(',')).join(' L') }]; veNet(); luuNet();
  };
  sv.addEventListener('pointerup', thaVe); sv.addEventListener('pointercancel', thaVe);
  /* vuốt lật trang · chụm 2 ngón phóng to · chạm 2 lần */
  let t0 = null, chum = null, lanCham = 0;
  than.addEventListener('touchstart', e => {
    if (SV.ve && e.touches.length < 2) return;
    if (e.touches.length === 2) { const [a, b] = e.touches; chum = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: SV.zoom }; t0 = null; return; }
    const c = e.touches[0]; t0 = { x: c.clientX, y: c.clientY, t: Date.now(), sx: than.scrollLeft };
  }, { passive: true });
  than.addEventListener('touchmove', e => {
    if (chum && e.touches.length === 2) { e.preventDefault(); const [a, b] = e.touches; const z = Math.min(4, Math.max(1, chum.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / chum.d)); chum.moi = z; tr.style.transform = `scale(${z / SV.zoom})`; }
  }, { passive: false });
  than.addEventListener('touchend', e => {
    if (chum) { if (!e.touches.length) { const z = chum.moi; chum = null; if (z && Math.abs(z - SV.zoom) > .05) { SV.zoom = Math.round(z * 4) / 4; veTrang(); } else tr.style.transform = ''; } return; }
    if (!t0 || SV.ve) return; const c = e.changedTouches[0], dx = c.clientX - t0.x, dy = c.clientY - t0.y, nhanh = Date.now() - t0.t < 600;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { const bay = Date.now(); if (bay - lanCham < 300) { SV.zoom = SV.zoom > 1 ? 1 : 2; veTrang(); lanCham = 0; } else lanCham = bay; }
    else if (nhanh && Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) * .6) {
      const bien = than.scrollWidth - than.clientWidth;   // khi đang phóng to: chỉ lật khi đã kéo tới mép
      if (SV.zoom <= 1 || (dx < 0 && than.scrollLeft >= bien - 2 && t0.sx >= bien - 2) || (dx > 0 && than.scrollLeft <= 0 && t0.sx <= 0)) sangTrang(SV.trang + (dx < 0 ? 1 : -1));
    }
    t0 = null;
  });
  /* phím tắt trên máy tính */
  o._phim = e => {
    if (!document.body.contains(o)) return document.removeEventListener('keydown', o._phim);
    if (e.target.matches('input,textarea')) return;
    if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); return svKhen('bang'); }
    if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); return svKhen('doi'); }
    if (e.key === 'Escape') { if (!o.querySelector('.sv-ml').hidden) o.querySelector('.sv-ml').hidden = true; else dongDocSach(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); sangTrang(SV.trang + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); sangTrang(SV.trang - 1); }
    else if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); o.querySelector('[data-sv=hoan]').click(); }
  };
  document.addEventListener('keydown', o._phim);
  let rs; window.addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => document.body.contains(o) && veTrang(), 250); });
}

HD_THEM.push({
  'sach-them': () => moThemSach(),
  'sach-tai-lai': () => { SACH.ds = null; ve(); },
  'sach-mo': (el, e) => { if (e && e.target.closest('.sa-them')) return; const s = (SACH.ds || []).find(x => x.id === Number(el.dataset.id)); if (s) moDocSach(s); },
  'sach-sua': el => { const s = (SACH.ds || []).find(x => x.id === Number(el.dataset.id)); if (s) moSuaSach(s); },
  'sach-lop': el => moSachLop(lopTheoId(Number(el.dataset.lop)), el.dataset.b ? S.buoi_hoc.find(b => b.id === Number(el.dataset.b)) : null),
});
