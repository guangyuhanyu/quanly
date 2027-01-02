/* =====================================================================
   gio-rieng.js · (10.21) Giữ giờ riêng
   Chặn một khung giờ (việc riêng, để trống cho mình, giữ chỗ cho lớp sắp mở…)
   – một ngày cụ thể hoặc lặp lại mỗi tuần. Khung đã giữ không tính là "giờ trống",
   không hiện trên trang lịch trống công khai / chấm vàng trang đăng ký.
   cai_dat 'gio_rieng' = [{ id, ngay | thu, tu, den, ghi, het? }]
   ===================================================================== */
const dsGioRieng = () => caiDat('gio_rieng', []) || [];
function gioRiengNgay(n) {
  const t = s2d(n).getDay();
  return dsGioRieng().filter(r => r.ngay ? r.ngay === n : (r.thu === t && (!r.tu_ngay || n >= r.tu_ngay) && (!r.het || n <= r.het)));
}
function moGioRieng(ngay, id) {
  const r = dsGioRieng().find(x => x.id === id), thu = s2d(ngay).getDay();
  const ten = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][thu];
  moHop({
    tieuDe: r ? '🔒 Sửa giờ giữ riêng' : '🔒 Giữ giờ riêng',
    noiDung: `<p class="mo">Khung này sẽ không tính là giờ trống: không gợi ý xếp lớp, không hiện trên trang lịch trống. </p>
      <div class="form luoi-form"><label>Từ<input type="time" name="tu" value="${r ? r.tu : '19:00'}"></label><label>Đến<input type="time" name="den" value="${r ? r.den : '21:00'}"></label>
      <label class="ca-dong">Ghi chú <small class="mo">(chỉ Thầy thấy)</small><input name="ghi" value="${esc(r ? r.ghi || '' : '')}" placeholder="VD: Việc riêng, giữ chỗ cho lớp mới, đi khám…"></label>
      <label class="st-chk ca-dong"><input type="checkbox" name="lap" ${r && r.thu != null ? 'checked' : ''}> Lặp lại mỗi ${ten} <small class="mo">(bỏ chọn = chỉ ngày ${ngayNgan(ngay)})</small></label></div>
      <p class="mo nho">Nghỉ cả ngày thì dùng "Ngày off" trong Lịch để các buổi tự chuyển sang Nghỉ.</p>`,
    nut: [
      ...(r ? [{ chu: r.thu != null ? 'Bỏ (từ hôm nay)' : 'Bỏ giữ giờ', kieu: 'nguy', trai: true, bam: async () => {
        const ds = dsGioRieng().filter(x => x.id !== r.id);
        if (r.thu != null && homNay() > (r.tu_ngay || '')) ds.push({ ...r, het: congNgay(homNay(), -1) });
        await luuCaiDat('gio_rieng', ds); toast('Đã bỏ giữ giờ ✓'); ve(); } }] : []),
      ...(r && r.loat && dsGioRieng().filter(x => x.loat === r.loat).length > 1 ? [{ chu: `Bỏ cả ${dsGioRieng().filter(x => x.loat === r.loat).length} buổi`, kieu: 'nguy', trai: true, bam: async () => {
        if (!(await hoi(`Bỏ hết các buổi “${esc(r.ghi || 'Việc riêng')}” cùng đợt này?`, 'Bỏ hết', 'nguy'))) return false;
        await luuCaiDat('gio_rieng', dsGioRieng().filter(x => x.loat !== r.loat)); toast('Đã bỏ cả đợt ✓'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const tu = $('[name=tu]', n).value, den = $('[name=den]', n).value, lap = $('[name=lap]', n).checked;
        if (!tu || !den || gio2phut(den) <= gio2phut(tu)) { toast('Giờ kết thúc phải sau giờ bắt đầu', 'canh'); return false; }
        const moi = { ...(r && r.loat ? { loat: r.loat } : {}), id: r ? r.id : 'gr' + Date.now().toString(36), tu, den, ghi: $('[name=ghi]', n).value.trim() };
        if (lap) { moi.thu = thu; moi.tu_ngay = r && r.tu_ngay ? r.tu_ngay : ngay; } else moi.ngay = r && r.ngay ? r.ngay : ngay;
        await luuCaiDat('gio_rieng', [...dsGioRieng().filter(x => x.id !== moi.id), moi]);
        toast(lap ? `Đã giữ ${tu}–${den} mỗi ${ten} ✓` : `Đã giữ ${tu}–${den} ngày ${ngayNgan(ngay)} ✓`); ve();
      } },
    ],
  });
}
HD_THEM.push({ 'gr-mo': el => moGioRieng(el.dataset.ngay, el.dataset.id) });

/* =====================================================================
   (11.3) LỊCH RIÊNG GÕ NHANH – "thứ 2, 3, 4, 6, 7 tuần sau 18:30-20:00 học lớp Nghiệp vụ Sư phạm"
   → mỗi ngày 1 khung giờ riêng, cùng mã loat; hiện trong Lịch dạy, Hôm nay, và không còn là giờ trống
   ===================================================================== */
const LR_THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
/* tìm khoảng giờ trong câu (chuỗi đã bỏ dấu) → { tu, den, i, n } */
function lrGio(s, goc) {
  const re = /(^|[^\d\/:])(\d{1,2})(?:\s*(h|g|gio|:)\s*(\d{2})?)?\s*(?:-|–|—|->|den|toi(?=\s*\d))\s*(\d{1,2})(?:\s*(h|g|gio|:)\s*(\d{2})?)?(?![\d\/])/g;
  let m; while ((m = re.exec(s))) {
    if (!m[3] && !m[6]) { re.lastIndex = m.index + m[1].length + m[2].length; continue; }
    let a = Number(m[2]) * 60 + Number(m[4] || 0), b = Number(m[5]) * 60 + Number(m[7] || 0);
    if (/(tối|chiều)/i.test(goc) && a < 720 && a + 720 < 1440) { a += 720; if (b < 720) b += 720; }
    if (b <= a && b + 720 > a && b < 720) b += 720;
    if (Number(m[2]) > 23 || Number(m[5]) > 24 || b <= a || b > 1439 || Number(m[4] || 0) > 59 || Number(m[7] || 0) > 59) continue;
    return { tu: phut2gio(a), den: phut2gio(b), i: m.index + m[1].length, n: m[0].length - m[1].length };
  }
  return null;
}
/* đọc cả câu → { ten, tu, den, ngay:[...]} hoặc { thu:[...] , moiTuan:true }; không phải lịch thì trả null */
function lrDoc(cau) {
  const goc0 = String(cau || '').normalize('NFC'); let goc = goc0, s = bo_dau(goc0); if (s.length !== goc.length) return null;
  const xoa = (i, n) => { s = s.slice(0, i) + ' '.repeat(n) + s.slice(i + n); goc = goc.slice(0, i) + ' '.repeat(n) + goc.slice(i + n); };
  const bat = re => { const m = s.match(re); if (m) xoa(m.index, m[0].length); return m; };
  const g = lrGio(s, goc); if (!g) return null; xoa(g.i, g.n);
  s.replace(/\bthu (hai|ba|tu|nam|sau|bay)\b/g, (a, x, k) => { const c = 'thu ' + { hai: 2, ba: 3, tu: 4, nam: 5, sau: 6, bay: 7 }[x]; const d = c.padEnd(a.length); s = s.slice(0, k) + d + s.slice(k + a.length); goc = goc.slice(0, k) + d + goc.slice(k + a.length); return a; });
  const hn = homNay(), moiTuan = !!bat(/\b(moi|hang|hằng) tuan\b/); let m;
  const soTuan = (m = bat(/\b(?:trong (?:vong )?|x ?)(\d{1,2}) tuan\b(?: (?:lien tiep|lien))?/)) ? Math.min(30, Math.max(1, Number(m[1]))) : 1;
  let lech = null;
  if (bat(/\b(tuan sau nua|(?:2|hai) tuan nua)\b/)) lech = 2; else if (bat(/\btuan (sau|toi)\b/)) lech = 1; else if (bat(/\btuan nay\b/)) lech = 0;
  let thu = [];
  const them = t => { if (!thu.includes(t)) thu.push(t); };
  if (bat(/\b(ca tuan|moi ngay|hang ngay)\b/)) [1, 2, 3, 4, 5, 6, 0].forEach(them);
  while ((m = bat(/\b(?:thu|t)\s*[2-7](?!\d)(?:\s*(?:,|;|-|–|&|\+|\/|\.|va\b|den\b|toi\b|\s)\s*(?:(?:thu|t)\s*)?(?:[2-7](?![\dhg:])|cn\b|chu nhat\b))*/))) {
    const c = m[0], so = (c.match(/[2-7]|cn|chu nhat/g) || []).map(x => /\d/.test(x) ? Number(x) - 1 : 0);
    const khoang = so.length === 2 && (/den|toi/.test(c) || (/[-–]/.test(c) && so[0] === 1 && [5, 6, 0].includes(so[1])));
    if (khoang) { const het = so[1] || 7; for (let t = so[0]; t <= het; t++) them(t % 7); } else so.forEach(them);
  }
  /* gõ tắt "2,3,4,6,7 tuần sau" (không có chữ thứ) */
  if (!thu.length && lech != null && (m = bat(/(^|\s)[2-7](?:\s*[,;+-]\s*[2-7])+(?!\d)/))) m[0].match(/[2-7]/g).forEach(x => them(Number(x) - 1));
  if (bat(/\b(chu nhat|cn)\b/)) them(0);
  let ngay = [];
  if (!thu.length) {
    while ((m = bat(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) {
      const y = m[3] ? Number(m[3].length === 2 ? '20' + m[3] : m[3]) : Number(hn.slice(0, 4)); let n = `${y}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
      if (!m[3] && n < congNgay(hn, -60)) n = `${y + 1}${n.slice(4)}`;
      if (d2s(s2d(n)) === n && !ngay.includes(n)) ngay.push(n);
    }
    if (!ngay.length) { const k = [[/\b(ngay kia|ngay mot)\b/, 2], [/\b(ngay )?mai\b/, 1], [/\bhom nay\b/, 0]].find(x => bat(x[0])); ngay.push(congNgay(hn, k ? k[1] : 0)); }
  } else if (!moiTuan) {
    const dau = dauTuan(hn), vt = t => (t + 6) % 7;
    for (let w = 0; w < soTuan; w++) thu.forEach(t => {
      let n; if (lech != null) n = congNgay(dau, 7 * (lech + w) + vt(t));
      else { n = congNgay(dau, vt(t)); if (n < hn) n = congNgay(n, 7); n = congNgay(n, 7 * w); }
      if (n >= hn && !ngay.includes(n)) ngay.push(n);
    });
  }
  ngay.sort();
  let ten = goc.replace(/\s+/g, ' ').replace(/^[\s,.;:–\-]+|[\s,.;:–\-]+$/g, '').replace(/\s+([,.;])/g, '$1');
  for (let i = 0; i < 4; i++) ten = ten.replace(/^(buổi|từ|lúc|vào|ngày|các|mỗi|và|này|tối|sáng|chiều|trưa)(?=\s|$)[\s,.;:–\-]*/i, '').replace(/(^|\s)(từ|lúc|vào|ngày|buổi|và)$/i, '').trim();
  ten = ten ? ten[0].toUpperCase() + ten.slice(1) : 'Việc riêng';
  if (moiTuan && thu.length) return { ten, tu: g.tu, den: g.den, thu, tuNgay: lech ? congNgay(dauTuan(hn), 7 * lech) : hn };
  return { ten, tu: g.tu, den: g.den, ngay };
}
/* buổi dạy đang trùng với khung giờ riêng */
function lrTrung(x) {
  const a = gio2phut(x.tu), b = gio2phut(x.den);
  return S.buoi_hoc.filter(y => y.gio_bat_dau && y.trang_thai === 'du_kien' && (x.ngay ? x.ngay.includes(y.ngay) : (y.ngay >= x.tuNgay && x.thu.includes(s2d(y.ngay).getDay()))))
    .filter(y => { const c = gio2phut(y.gio_bat_dau), d = c + (y.thoi_luong_phut || 90); return a < d && c < b; }).sort(soBuoi);
}
/* khung giờ riêng đang trùng với 1 buổi dạy sắp đặt */
function riengTrung(b) {
  if (!b.gio_bat_dau || b.trang_thai !== 'du_kien') return [];
  const a = gio2phut(b.gio_bat_dau), e = a + (b.thoi_luong_phut || 90);
  return gioRiengNgay(b.ngay).filter(r => a < gio2phut(r.den) && gio2phut(r.tu) < e);
}
const lrNgayChu = x => x.ngay ? x.ngay.map(n => `${LR_THU[s2d(n).getDay()]} ${ngayNgan(n)}`).join(', ') : 'mỗi tuần: ' + x.thu.map(t => LR_THU[t]).join(', ');
function lrMoTa(x) {
  const t = lrTrung(x);
  return `→ 🔒 Lịch riêng <b>${esc(x.ten)}</b> · ${x.tu}–${x.den}<br>${x.ngay && x.ngay.length > 1 ? `<b>${x.ngay.length} ngày</b>: ` : ''}${x.ngay && !x.ngay.length ? 'các ngày này đã qua' : lrNgayChu(x)}${t.length ? `<br><span class="chu-do">⚠ Trùng giờ dạy: ${t.slice(0, 4).map(b => `${esc((lopTheoId(b.lop_id) || {}).ten || '')} ${ngayNgan(b.ngay)} ${b.gio_bat_dau.slice(0, 5)}`).join(', ')}${t.length > 4 ? '…' : ''}</span>` : ''}`;
}
async function lrLuu(x) {
  const loat = 'lo' + Date.now().toString(36), chung = { tu: x.tu, den: x.den, ghi: x.ten, loat };
  const moi = x.ngay ? x.ngay.map((n, i) => ({ id: 'gr' + Date.now().toString(36) + i, ngay: n, ...chung })) : x.thu.map((t, i) => ({ id: 'gr' + Date.now().toString(36) + i, thu: t, tu_ngay: x.tuNgay, ...chung }));
  const co = dsGioRieng(), them = moi.filter(m => !co.some(c => c.ghi === m.ghi && c.tu === m.tu && c.den === m.den && (m.ngay ? c.ngay === m.ngay : c.thu === m.thu && !c.het)));
  if (!them.length) { toast('Lịch này đã có rồi', 'canh'); return false; }
  await luuCaiDat('gio_rieng', [...co, ...them]);
  toast(x.ngay ? `Đã xếp ${them.length} buổi “${esc(x.ten)}” vào lịch ✓` : `Đã xếp “${esc(x.ten)}” mỗi tuần ✓`); return true;
}
const riengHien = n => (typeof LICH !== 'undefined' && LICH.loc ? [] : gioRiengNgay(n)).slice().sort((a, b) => a.tu < b.tu ? -1 : 1);
const riengChip = (r, n) => `<div class="ev ev-rieng" data-act="gr-mo" data-id="${r.id}" data-ngay="${n}" title="${esc(r.ghi || 'Việc riêng')}"><b>${r.tu}</b> ${esc(r.ghi || 'Việc riêng')}</div>`;
document.head.insertAdjacentHTML('beforeend', `<style>
.su-kien.su-rieng,.ev.ev-rieng,.so-rieng{background:repeating-linear-gradient(135deg,#EEF2F0 0 7px,#E3EAE8 7px 14px)!important;border:1px dashed #8FA3A6!important;color:#34494F!important}
.su-kien.su-rieng small{color:#5D6F73}
.so-rieng{list-style:none;border-radius:10px;padding:6px 10px;font-size:13px;font-weight:600;line-height:1.35;cursor:pointer;margin:0 0 5px}.so-rieng small{display:block;font-weight:500;color:#5D6F73}
.dt-the.dt-rieng{border-style:dashed;cursor:pointer}
@media(max-width:760px){.lm-o .ev.ev-rieng{min-height:0}}
</style>`);
