/* =========================================================
   NÚT ＋ NỔI · GÕ NHANH MỘT CÂU · TỔNG KẾT TUẦN (bản 7.9)
   - Nút ＋ ở góc phải dưới: Gõ nhanh / Đặt buổi / Ghi chi / Thêm việc / Tuần qua.
   - Gõ nhanh: "cafe 35k" → chi 35.000 Ăn uống · "mai 19h HSK2 Nhung" → đặt buổi
     · "+ thưởng 2tr" → thu · câu khác → việc cần làm (có ngày thì đặt hạn).
   - Tuần qua: số buổi, học phí, thu chi, thói quen, tin chưa gửi; chép/tải ảnh PNG.
   ========================================================= */
const bo_dau = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const TU_DM = [
  ['Ăn uống', 'cafe|ca phe|cf|tra sua|tra|sua|an |an$|com|pho|bun|banh|nuoc ep|nuoc mia|lau|nhau|kem|trua|an sang|an toi|grabfood|shopeefood|do an|mi |hu tieu|xoi'],
  ['Đi lại', 'grab|xang|taxi|xe om|gui xe|ve xe|bus|may bay|be car|gojek|do xang|sua xe'],
  ['Học tập', 'sach|khoa hoc|giao trinh|vo |but|hoc phi'],
  ['Hoá đơn', 'dien|internet|wifi|4g|cuoc|zoom|icloud|netflix|spotify|youtube|google one|chatgpt|claude|canva|goi app|tien nuoc'],
  ['Nhà cửa', 'tien nha|thue nha|nha cua|do gia dung|noi |chen|rem'],
  ['Quần áo', 'ao |ao$|quan |quan$|giay|dep|tui xach|vay'],
  ['Làm đẹp', 'cat toc|toc|my pham|son |skincare|spa|nail|kem chong nang|sua rua mat'],
  ['Sức khoẻ', 'thuoc|kham|benh vien|nha khoa|gym|vitamin|yoga'],
  ['Gia đình', 'gia dinh|me |ba |bo |cho me|cho ba'],
  ['Giải trí', 'phim|game|karaoke|concert|du lich|choi'],
  ['Quà tặng', 'qua|sinh nhat|tang|mung cuoi|li xi|lixi'],
  ['Mua sắm', 'shopee|lazada|tiki|mua|sieu thi|cho '],
];
function dmTheoCau(t, thu) {
  const s = bo_dau(t) + ' ';
  if (thu) { const ds = dmThu(); return /thuong/.test(s) && ds.includes('Thưởng') ? 'Thưởng' : /dau tu|lai /.test(s) && ds.includes('Đầu tư') ? 'Đầu tư' : /tang|cho /.test(s) && ds.includes('Được tặng') ? 'Được tặng' : ds[0]; }
  const ds = dmChi(), r = TU_DM.find(([dm, re]) => ds.includes(dm) && new RegExp(re).test(s));
  return r ? r[0] : (ds.includes('Khác') ? 'Khác' : ds[0]);
}
function tienTrongCau(t) {
  const s = bo_dau(t.normalize('NFC')).replace(/,/g, '.');
  let m = s.match(/(\d+)\s*(tr|trieu|cu)\s*(\d{1,3})?(?![\d.])/);
  if (m) return { so: Math.round(Number(m[1]) * 1e6 + (m[3] ? Number(m[3].padEnd(3, '0')) * 1e3 : 0)), i: m.index, n: m[0].length };
  m = s.match(/(\d+(?:\.\d+)?)\s*(k|nghin|ngan|lit)(?![a-z])/);
  if (m) return { so: Math.round(Number(m[1]) * 1e3), i: m.index, n: m[0].length };
  m = s.match(/(\d{1,3}(?:\.\d{3})+|\d{4,})\s*(d|vnd|dong)?(?![a-z\d])/);
  if (m) return { so: Number(m[1].replace(/\./g, '')), i: m.index, n: m[0].length };
  return null;
}
function ngayTrongCau(t) {
  const s = bo_dau(t), hn = homNay();
  if (/\bhom kia\b/.test(s)) return { ngay: congNgay(hn, -2), khop: true };
  if (/\bhom qua\b/.test(s)) return { ngay: congNgay(hn, -1), khop: true };
  if (/\b(ngay kia|ngay mot)\b/.test(s)) return { ngay: congNgay(hn, 2), khop: true };
  if (/\bmai\b/.test(s)) return { ngay: congNgay(hn, 1), khop: true };
  if (/\b(hom nay|nay)\b/.test(s)) return { ngay: hn, khop: true };
  let m = s.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (m) { let y = m[3] ? Number(m[3].length === 2 ? '20' + m[3] : m[3]) : Number(hn.slice(0, 4)); let n = `${y}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`; if (!m[3] && n < congNgay(hn, -60)) n = `${y + 1}${n.slice(4)}`; return { ngay: n, khop: true }; }
  m = s.match(/\b(?:thu\s*|t)([2-7])\b|\b(chu nhat|cn)\b/);
  if (m) { const thu = m[2] ? 0 : Number(m[1]) - 1, d = s2d(hn).getDay(); let cach = (thu - d + 7) % 7; const w = s.match(/\btuan (sau|toi)\b/); if (w) return { ngay: congNgay(dauTuan(hn), 7 + (thu + 6) % 7), khop: true }; return { ngay: congNgay(hn, cach), khop: true }; }
  return { ngay: hn, khop: false };
}
function gioTrongCau(t) {
  const s = bo_dau(t), m = s.match(/\b(\d{1,2})\s*(?:h|g|gio|:)\s*(\d{2})?\b/); if (!m) return null;
  let h = Number(m[1]); const p = Number(m[2] || 0);
  if (/toi|chieu/.test(s) && h < 12) h += 12;
  if (h > 23 || p > 59) return null; return `${pad(h)}:${pad(p)}`;
}
function lopTrongCau(t) {
  const s = ' ' + bo_dau(t).replace(/[^a-z0-9]+/g, ' ') + ' ';
  let tot = null, diem = 0;
  S.lop.filter(L => L.dang_hoat_dong !== false).forEach(L => {
    const tu = bo_dau(L.ten).split(/[^a-z0-9]+/).filter(w => w.length >= 2), d = tu.filter(w => s.includes(' ' + w + ' ')).length + (L.ma && s.includes(' ' + bo_dau(L.ma) + ' ') ? 2 : 0);
    if (d > diem) { diem = d; tot = L; }
  });
  return tot;
}
/* tên lớp trùng chỉ nhờ chữ chung chung (lớp, học, tối, thứ…) thì không tính là nhắc tới lớp đó */
const TU_CHUNG = /^(lop|hoc|buoi|toi|sang|chieu|trua|thu|tuan|sau|ngay|gio|va|t[2-7]|cn|\d+|tieng|nhom|kem)$/;
function lopRo(t, L) {
  const s = ' ' + bo_dau(t).replace(/[^a-z0-9]+/g, ' ') + ' ';
  if (L.ma && s.includes(' ' + bo_dau(L.ma) + ' ')) return true;
  const tu = bo_dau(L.ten).split(/[^a-z0-9]+/).filter(w => w.length >= 2 && !TU_CHUNG.test(w)), co = tu.filter(w => s.includes(' ' + w + ' '));
  return !!co.length && co.length >= Math.ceil(tu.length / 2);
}
function phanTich(cau) {
  const t = (cau || '').trim(); if (!t) return null;
  const tienX = tienTrongCau(t), gio = gioTrongCau(t), L = lopTrongCau(t), ng = ngayTrongCau(t);
  /* có khoảng giờ (18:30-20:00) mà không phải lớp đang dạy → lịch riêng */
  const lr = typeof lrDoc === 'function' ? lrDoc(t) : null;
  if (lr && !(L && lopRo(t, L))) return { loai: 'rieng', x: lr };
  if (lr && L) return { loai: 'buoi', L, gio: lr.tu, ngay: (lr.ngay && lr.ngay[0]) || ng.ngay, nhieu: lr.ngay ? lr.ngay.length : lr.thu.length, x: lr };
  if ((gio || (L && ng.khop)) && L && !tienX) return { loai: 'buoi', L, gio, ngay: ng.ngay };
  if (tienX && tienX.so > 0) {
    const thu = /^\s*(\+|thu |nhan |duoc |luong|thuong)/.test(bo_dau(t));
    const tn = t.normalize('NFC'), ghi = (tn.slice(0, tienX.i) + tn.slice(tienX.i + tienX.n)).replace(/^\s*\+\s*/, '').replace(/(hôm nay|hôm qua|hôm kia|ngày mai)/gi, '').replace(/\s{2,}/g, ' ').trim();
    return { loai: thu ? 'thu' : 'chi', so: tienX.so, dm: dmTheoCau(t, thu), ghi: ghi || null, ngay: ng.ngay };
  }
  return { loai: 'viec', ten: t, han: ng.ngay };
}
const moTaPT = p => !p ? '' : p.loai === 'rieng' ? lrMoTa(p.x) : p.loai === 'buoi' ? `→ Đặt buổi <b>${esc(p.L.ten)}</b> · ${ngayNgan(p.ngay)}${p.gio ? ' · ' + p.gio : (g => g ? ` · ${g.gio} (theo ${g.tu})` : '')(nhoGioLop(p.L.id, p.ngay))}${p.nhieu > 1 ? '<br><span class="chu-do">Câu có ' + p.nhieu + ' ngày, ô này chỉ đặt buổi đầu. Xếp nhiều buổi dạy thì vào lớp → Lịch học → Đặt lịch cố định.</span>' : ''}`
  : p.loai === 'viec' ? `→ Thêm việc “${esc(p.ten)}”${p.han !== homNay() ? ' · hạn ' + ngayNgan(p.han) : ''}`
  : `→ ${p.loai === 'chi' ? 'Chi' : 'Thu'} <b>${tien(p.so)}</b> · ${esc(p.dm)}${p.ghi ? ' · ' + esc(p.ghi) : ''}${p.ngay !== homNay() ? ' · ' + ngayNgan(p.ngay) : ''}`;
async function thucHien(p, dong) {
  if (!p) return;
  if (p.loai === 'rieng') { if (p.x.ngay && !p.x.ngay.length) { toast('Các ngày này đã qua rồi', 'canh'); return; } if (!(await lrLuu(p.x))) return; dong && dong(); ve(); return; }
  if (p.loai === 'buoi') { dong && dong(); return moBuoi({ ngay: p.ngay, gio: p.gio || undefined, lopId: p.L.id, phut: p.x ? gio2phut(p.x.den) - gio2phut(p.x.tu) : undefined }); }
  if (p.loai === 'viec') { await luu('cong_viec', { tieu_de: p.ten, han: p.han, xong: false, uu_tien: 2 }); toast('Đã thêm việc ✓'); }
  else {
    const md = typeof viMacDinh === 'function' ? viMacDinh() : null, row = { ngay: p.ngay, so_tien: p.so, loai: p.loai, danh_muc: p.dm, ghi_chu: p.ghi };
    if (md) { row.vi = md.id; await luuCT(row); } else await luu('chi_tieu', row);
    toast(`Đã ghi ${p.loai} ${tien(p.so)} · ${esc(p.dm)} ✓`); if (p.loai === 'chi' && typeof canhGiuHo === 'function') canhGiuHo();
  }
  dong && dong(); ve();
}
function moNhanh(loai) {
  const hn = homNay();
  const { dong } = moHop({
    tieuDe: loai === 'chi' ? 'Ghi chi tiêu nhanh' : '＋ Thêm nhanh',
    noiDung: `<form class="nhanh-form" data-nhanh-form><input name="cau" autocomplete="off" autofocus placeholder="${loai === 'chi' ? 'VD: cafe 35k · grab 52k · tiền điện 650k' : 'VD: cafe 35k · mai 19h HSK2 Nhung · T3, T5 tuần sau 18h-20h học thêm'}" aria-label="Gõ nhanh"><button class="nut chinh">Ghi</button></form>
      <p class="nhanh-xem mo" aria-live="polite">${loai === 'chi' ? 'Gõ số tiền kèm vài chữ, web tự chọn danh mục.' : 'Gõ một câu: có số tiền → ghi chi; có lớp + giờ → đặt buổi; có khoảng giờ (18:30-20:00) → xếp lịch riêng; còn lại → thêm việc.'}</p>
      ${loai === 'chi' ? '' : `<div class="nhanh-luoi">
        <button class="nhanh-o" data-act="them-buoi" data-ngay="${hn}">${ICON.lich}<span>Đặt buổi</span></button>
        <button class="nhanh-o" data-act="nhanh-mo" data-loai="chi">${ICON['chi-tieu']}<span>Ghi chi</span></button>
        <button class="nhanh-o" data-act="them-viec">${ICON['cong-viec']}<span>Thêm việc</span></button>
        <button class="nhanh-o" data-act="tuan-qua">${ICON['tong-ket'] || ICON.lich}<span>Tuần qua</span></button></div>`}`,
    nut: [],
    khiMo: n => {
      const o = $('[name=cau]', n), xem = $('.nhanh-xem', n);
      const doc = () => { let p = phanTich(o.value); if (p && loai === 'chi' && p.loai !== 'chi' && p.loai !== 'thu') p = null; return p; };
      o.addEventListener('input', () => { const p = doc(); xem.innerHTML = o.value.trim() ? (p ? moTaPT(p) : 'Thầy thêm số tiền giúp em (VD 35k)') : ''; });
      $('[data-nhanh-form]', n).addEventListener('submit', async e => { e.preventDefault(); const p = doc(); if (!p) { toast('Em chưa hiểu, Thầy gõ thêm số tiền hoặc tên lớp nhé', 'canh'); return; } await thucHien(p, dong); });
      n.addEventListener('click', e => { if (e.target.closest('.nhanh-o')) dong(); });
    },
  });
}

/* ---------- nút ＋ nổi ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const b = document.createElement('button'); b.id = 'nut-noi'; b.type = 'button'; b.setAttribute('aria-label', 'Thêm nhanh'); b.dataset.act = 'nhanh-mo'; b.textContent = '＋';
  document.body.appendChild(b);
});

/* ---------- tổng kết tuần 1 màn ---------- */
let TQ_LUI = 0;
function soLieuTuanQua(lui) {
  const hn = homNay(), dauNay = dauTuan(hn), a = congNgay(dauNay, -7 * lui), b = congNgay(a, 6), den = b > hn ? hn : b;
  const bs = S.buoi_hoc.filter(x => x.ngay >= a && x.ngay <= b);
  const day = bs.filter(x => x.trang_thai === 'da_day'), nghi = bs.filter(x => x.trang_thai === 'nghi');
  const ky = tongKy(a, b), hp = (S.thanh_toan || []).filter(x => x.ngay >= a && x.ngay <= b).reduce((s, x) => s + x.so_tien, 0);
  const ct = (S.chi_tieu || []).filter(x => x.ngay >= a && x.ngay <= b), chi = ct.filter(x => x.loai === 'chi').reduce((s, x) => s + x.so_tien, 0), thu = ct.filter(x => x.loai === 'thu').reduce((s, x) => s + x.so_tien, 0);
  const hs = S.thoi_quen.filter(h => h.dang_dung !== false); let dat = 0, can = 0;
  for (let n = a; n <= den; n = congNgay(n, 1)) hs.forEach(h => { can++; if (datTQ(h, giaTriTQ(h.id, n))) dat++; });
  const tq = hs.map(h => { let d = 0, c = 0; for (let n = a; n <= den; n = congNgay(n, 1)) { c++; if (datTQ(h, giaTriTQ(h.id, n))) d++; } return { ten: h.ten, d, c }; });
  const dm = {}; ct.filter(x => x.loai === 'chi').forEach(x => dm[x.danh_muc || 'Khác'] = (dm[x.danh_muc || 'Khác'] || 0) + x.so_tien);
  const lop = [...new Set(day.map(x => x.lop_id))].map(lopTheoId).filter(Boolean);
  const sapHet = S.lop.filter(L => { const k = khoaHienTai(L.id), t = k ? tk(k) : null; return k && !k.ket_thuc && t && t.conLai > 0 && t.conLai <= nguongGiaHan() && !khoaCuaLop(L.id).some(x => x.id > k.id); });
  return { a, b, day, nghi, phut: day.reduce((s, x) => s + (Number(x.thoi_luong_phut) || 0), 0), cong: ky.doanhThu, hp, chi, thu, tqPhan: can ? Math.round(dat / can * 100) : null, tq, dm: Object.entries(dm).sort((x, y) => y[1] - x[1]).slice(0, 3), lop, sapHet, tin: typeof goiYTin === 'function' ? goiYTin().length : 0 };
}
function htmlTuan(x) {
  return `<div class="tq-tuan">
    <div class="tq-o4"><div><span>Buổi đã dạy</span><b>${x.day.length}</b><small>${gioNgan(x.phut)}${x.nghi.length ? ` · nghỉ ${x.nghi.length}` : ''}</small></div>
      <div><span>Học phí nhận</span><b>${tienGon(x.hp)}</b><small>công dạy ${tienGon(x.cong)}</small></div>
      <div><span>Chi tiêu</span><b>${tienGon(x.chi)}</b><small>${x.thu ? `thu khác ${tienGon(x.thu)}` : x.dm.length ? esc(x.dm[0][0]) + ' nhiều nhất' : '—'}</small></div>
      <div><span>Thói quen</span><b>${x.tqPhan == null ? '—' : x.tqPhan + '%'}</b><small>${x.tq.length} thói quen</small></div></div>
    ${x.lop.length ? `<p><b>Lớp đã dạy:</b> ${x.lop.map(L => esc(L.ten)).join(' · ')}</p>` : ''}
    ${x.tq.length ? `<div class="tq-thanh">${x.tq.map(t => `<div><span>${esc(t.ten)}</span><i><em style="width:${t.c ? t.d / t.c * 100 : 0}%"></em></i><small>${t.d}/${t.c}</small></div>`).join('')}</div>` : ''}
    ${x.dm.length ? `<p class="mo nho">Chi nhiều: ${x.dm.map(([d, v]) => `${esc(d)} ${tienGon(v)}`).join(' · ')}</p>` : ''}
    ${x.sapHet.length || x.tin ? `<p class="tq-can">${x.sapHet.length ? `⚑ ${x.sapHet.length} lớp sắp hết khoá: ${x.sapHet.map(L => esc(L.ten)).join(', ')}. ` : ''}${x.tin ? `✉ ${x.tin} tin nên gửi.` : ''}</p>` : ''}
  </div>`;
}
function moTuanQua() {
  const ve2 = n => { const x = soLieuTuanQua(TQ_LUI); $('.tq-tieu', n).textContent = `${ngayNgan(x.a)} – ${ngayNgan(x.b)}${TQ_LUI === 0 ? ' (tuần này)' : ''}`; $('.tq-than', n).innerHTML = htmlTuan(x); $('[data-tq=toi]', n).disabled = TQ_LUI === 0; };
  moHop({
    tieuDe: 'Tuần qua', rong: true,
    noiDung: `<div class="tq-dieu"><button class="nut-tron" data-tq="lui" aria-label="Tuần trước">${ICON.trai}</button><b class="tq-tieu"></b><button class="nut-tron" data-tq="toi" aria-label="Tuần sau">${ICON.phai}</button></div><div class="tq-than"></div><p class="mo nho" id="tq-tt"></p>`,
    nut: [{ chu: '⤓ Tải PNG', trai: true, bam: () => { anhTuan(soLieuTuanQua(TQ_LUI)).then(b => taiFile(b, `tuan-${soLieuTuanQua(TQ_LUI).a}.png`, 'image/png')); return false; } },
      { chu: 'Chép ảnh', bam: n => { const hua = anhTuan(soLieuTuanQua(TQ_LUI)); try { navigator.clipboard.write([new ClipboardItem({ 'image/png': hua })]).then(() => { $('#tq-tt', n).textContent = 'Đã chép ảnh – dán (⌘V) vào Zalo / ghi chú ✓'; }).catch(e => { $('#tq-tt', n).textContent = 'Máy chưa cho chép ảnh, Thầy bấm Tải PNG nhé.'; }); } catch (e) { $('#tq-tt', n).textContent = 'Máy chưa cho chép ảnh, Thầy bấm Tải PNG nhé.'; } return false; } },
      { chu: 'Xong', kieu: 'chinh' }],
    khiMo: n => { TQ_LUI = TQ_LUI || 0; ve2(n); n.addEventListener('click', e => { const b = e.target.closest('[data-tq]'); if (!b) return; TQ_LUI = Math.max(0, TQ_LUI + (b.dataset.tq === 'lui' ? 1 : -1)); ve2(n); }); },
  });
}
/* vẽ ảnh PNG 1080×1350 bằng canvas (màu theo phong cách đang dùng) */
async function anhTuan(x) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cs = getComputedStyle(document.documentElement), nhan = cs.getPropertyValue('--nhan').trim() || '#7C2C20';
  try { await document.fonts.ready; } catch (e) { }
  const tieu = '"Lora", "Noto Serif", Georgia, serif', than = '"Be Vietnam Pro", -apple-system, "Helvetica Neue", sans-serif';
  g.fillStyle = '#F7F1E3'; g.fillRect(0, 0, W, H);
  g.strokeStyle = nhan; g.globalAlpha = .35; g.lineWidth = 2; g.strokeRect(36, 36, W - 72, H - 72); g.strokeRect(46, 46, W - 92, H - 92); g.globalAlpha = 1;
  g.fillStyle = nhan; g.font = `600 30px ${than}`; g.fillText('TỔNG KẾT TUẦN', 96, 140);
  g.fillStyle = '#2B2013'; g.font = `700 64px ${tieu}`; g.fillText(`${ngayNgan(x.a)} – ${ngayNgan(x.b)}`, 96, 220);
  const o = [['Buổi đã dạy', String(x.day.length), gioNgan(x.phut)], ['Học phí nhận', tienGon(x.hp), 'công dạy ' + tienGon(x.cong)], ['Chi tiêu', tienGon(x.chi), x.thu ? 'thu khác ' + tienGon(x.thu) : ''], ['Thói quen', x.tqPhan == null ? '—' : x.tqPhan + '%', x.tq.length + ' thói quen']];
  o.forEach(([nh, so, phu], i) => { const X = 96 + (i % 2) * 450, Y = 290 + Math.floor(i / 2) * 230;
    g.fillStyle = '#FFFFFF'; g.globalAlpha = .75; g.beginPath(); g.roundRect(X, Y, 420, 200, 22); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#7A6A55'; g.font = `500 28px ${than}`; g.fillText(nh, X + 30, Y + 54);
    g.fillStyle = nhan; g.font = `700 72px ${tieu}`; g.fillText(so, X + 30, Y + 136);
    g.fillStyle = '#7A6A55'; g.font = `400 24px ${than}`; g.fillText(phu, X + 30, Y + 176); });
  let y = 800;
  g.fillStyle = '#2B2013'; g.font = `600 30px ${than}`;
  if (x.lop.length) { g.fillText('Lớp đã dạy', 96, y); y += 46; g.font = `400 28px ${than}`; const s = x.lop.map(L => L.ten).join(' · '); g.fillText(s.length > 60 ? s.slice(0, 58) + '…' : s, 96, y); y += 64; }
  x.tq.slice(0, 5).forEach(t => { g.fillStyle = '#2B2013'; g.font = `500 26px ${than}`; g.fillText(t.ten.slice(0, 22), 96, y); g.fillStyle = '#E8DEC8'; g.fillRect(470, y - 20, 420, 16); g.fillStyle = nhan; g.fillRect(470, y - 20, t.c ? 420 * t.d / t.c : 0, 16); g.fillStyle = '#7A6A55'; g.fillText(`${t.d}/${t.c}`, 910, y); y += 48; });
  g.fillStyle = nhan; g.font = `600 26px ${than}`; g.fillText('— Guangyu Laoshi', 96, H - 96);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
const HD_NH = {
  'nhanh-mo': el => moNhanh(el.dataset.loai || ''),
  'tuan-qua': () => { TQ_LUI = 0; moTuanQua(); },
};
