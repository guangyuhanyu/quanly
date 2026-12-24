/* =========================================================
   VOUCHER HỌC TẬP BẤT NGỜ (bản 10.4)
   · Mỗi lần nộp bài đạt từ 70% (kể cả làm lại để ôn luyện; mỗi bài tối đa 1 lần bốc/ngày, từ ngày VC_TU) được bốc thăm:
     khoảng 1/20 trúng; trúng thì phần lớn 1%, ít khi 2%; cộng dồn tối đa 10%; hạn 6 tháng.
   · Bốc thăm cố định theo khoá bài (băm), tải lại bao nhiêu lần cũng ra cùng kết quả.
   · Lưu ở bảng voucher (Supabase) – học viên xem trên "Lớp của tôi", Thầy trừ vào học phí khoá sau.
   ========================================================= */
/* VC_BAT: tự bật từ ngày VC_TU (Thầy chốt 24/12/2026: áp dụng từ 1/1/2027); chỉ bài nộp từ ngày đó mới được bốc thăm */
/* (10.83) cấu hình lấy từ mục "🎁 Ưu đãi" (cai_dat 'uu_dai') – mặc định: tự bật từ 1/1/2027 */
let VC_TU = '2027-01-01', VC_DEN = '', VC_DAT = 0.7, VC_HIEM = 0.2;
let VC_BAT = (() => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` >= VC_TU; })();
/* VC_PNG: ô Voucher (%) + Giảm thêm khi xuất PNG 01/02/03 và khi gia hạn khoá – BẬT (Thầy nhập % tay khi chưa bật bốc thăm) */
const VC_PNG = true;
let VC_TI_LE = 1 / 20, VC_TRAN = 10, VC_THANG = 6;
const VC = { ds: null, co: null, all: null };

function vcBam(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
/* điểm dạng "14/20", "85%", "5/11" (số ghi âm) → tỉ lệ 0..1 */
function vcTiLe(diem) {
  const s = String(diem || ''); let m = /(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)/.exec(s);
  if (m && +m[2].replace(',', '.') > 0) return +m[1].replace(',', '.') / +m[2].replace(',', '.');
  m = /(\d+(?:[.,]\d+)?)\s*%/.exec(s); return m ? +m[1].replace(',', '.') / 100 : null;
}
/* VC.all: MỌI voucher (ưu đãi riêng + học tập) – luôn tải để Thầy thấy trên trang lớp; VC.ds: phần dùng cho bốc thăm/xuất PNG */
async function vcTai() {
  if (typeof udApDung === 'function') udApDung();
  if (typeof coSupa !== 'function' || !coSupa()) return null;
  const { data, error } = await DBX.sb.from('voucher').select('*').order('ngay');
  if (error) { VC.co = !/voucher|relation|schema cache/i.test(error.message || ''); VC.ds = []; VC.all = []; return null; }
  VC.co = true; VC.all = data || []; VC.ds = VC_BAT ? VC.all : VC.all.filter(v => !v.bai); return VC.ds;
}
/* mã phiếu ưu đãi: số lớn, không bắt đầu từ 001 */
const maPhieuUD = id => 'GY-' + (51200 + Number(id || 0) * 7);
/* ưu đãi còn dùng được của 1 học viên (mọi loại) + tổng % (trần 15%) */
const udCon = hvId => (VC.all || []).filter(v => v.hoc_vien_id === hvId && !v.da_dung && !(v.het_han && v.het_han < homNay()));
const udTong = hvId => Math.min(15, udCon(hvId).reduce((s, v) => s + Number(v.phan_tram || 0), 0));
/* lớp của học viên: nhóm (≥2 bạn) thì hoàn riêng, kèm 1-1 thì trừ thẳng */
function udCach(hvId) {
  const L = (typeof lopCuaHv === 'function' ? lopCuaHv(hvId) : []).filter(x => !x.ket_thuc)[0] || (typeof lopCuaHv === 'function' ? lopCuaHv(hvId)[0] : null);
  const sn = L ? hvCuaLop(L.id).length : 1, nhom = sn > 1;
  const ks = L ? khoaCuaLop(L.id) : [], k = ks[ks.length - 1], hpLop = k ? Number(k.hoc_phi) || 0 : 0, moi = nhom && hpLop ? Math.round(hpLop / sn / 1000) * 1000 : hpLop;
  const pt = udTong(hvId), tienGiam = moi ? Math.round(moi * pt / 100 / 1000) * 1000 : 0;
  return { L, nhom, sn, pt, moi, tienGiam,
    chu: nhom ? `Lớp ${sn} bạn: Thầy hoàn lại riêng cho bạn${tienGiam ? ' khoảng ' + tien(tienGiam) : ''} khi lớp đóng khoá sau; học phí cả lớp vẫn đóng như bình thường.` : `Kèm 1-1: trừ thẳng vào học phí khoá sau${tienGiam ? ' (khoảng ' + tien(tienGiam) + ')' : ''}.` };
}
const vcHetHan = v => v.het_han && v.het_han < homNay();
/* voucher còn dùng được của 1 học viên */
const vcCon = hvId => (VC.ds || []).filter(v => v.hoc_vien_id === hvId && !v.da_dung && !vcHetHan(v));
const vcTong = hvId => Math.min(VC_TRAN, vcCon(hvId).reduce((s, v) => s + Number(v.phan_tram || 0), 0));
const vcCuaBai = key => (VC.ds || []).find(v => v.khoa === key);

/* bốc thăm cho các bài nộp mới – gọi sau khi tải bài nộp */
async function vcBocTham() {
  if (!VC_BAT) return;
  if (!BN.ds || !BN.ds.length) return;
  if (VC.ds === null) await vcTai();
  if (!VC.co) return;
  const moc = s2d(VC_TU).getTime(), dau = {}, moi = [];
  /* mọi lần nộp, kể cả làm lại để ôn luyện – mỗi (học viên, bộ, bài) được bốc tối đa 1 lần/ngày (lần nộp sớm nhất trong ngày) */
  BN.ds.filter(x => x.hv && !x.thay).forEach(x => {
    const t = bnThoiGian(x), k = x.hv.id + '|' + x.repo + '|' + x.bai + '|' + d2s(new Date(t));
    if (!dau[k] || t < dau[k].t) dau[k] = { t, x };
  });
  const cong = {};
  Object.values(dau).forEach(({ t, x }) => {
    if (!(t >= moc) || vcCuaBai(x.key)) return;
    if (VC_DEN && d2s(new Date(t)) > VC_DEN) return;
    const tl = vcTiLe(x.diem); if (tl == null || tl < VC_DAT) return;
    if (vcBam('gy-vc|' + x.key) >= VC_TI_LE) return;
    let pt = vcBam('gy-pt|' + x.key) < 1 - VC_HIEM ? 1 : 2;
    const da = vcTong(x.hv.id) + (cong[x.hv.id] || 0); pt = Math.min(pt, VC_TRAN - da); if (pt <= 0) return;
    cong[x.hv.id] = (cong[x.hv.id] || 0) + pt;
    const ngay = d2s(new Date(t)), hh = new Date(t); hh.setMonth(hh.getMonth() + VC_THANG);
    moi.push({ hoc_vien_id: x.hv.id, khoa: x.key, sach: typeof bnSach === 'function' ? bnSach(x) : x.repo, bai: x.bai, phan_tram: pt, ngay, het_han: d2s(hh) });
  });
  if (!moi.length) return;
  const { data, error } = await DBX.sb.from('voucher').upsert(moi, { onConflict: 'khoa', ignoreDuplicates: true }).select();
  if (error) { console.warn('voucher', error); return; }
  (data || []).forEach(v => { if (!vcCuaBai(v.khoa)) VC.ds.push(v); });
  if ((data || []).length) toast(`🎁 ${data.length} bài nộp mới trúng voucher học tập`);
}

/* đánh dấu đã dùng khi trừ vào học phí một khoá */
async function vcDung(hvId, khoaId) {
  const ds = vcCon(hvId); if (!ds.length) return;
  const ids = ds.map(v => v.id);
  const { error } = await DBX.sb.from('voucher').update({ da_dung: true, dung_ngay: homNay(), dung_khoa_id: khoaId }).in('id', ids);
  if (error) throw error;
  ds.forEach(v => { v.da_dung = true; v.dung_ngay = homNay(); v.dung_khoa_id = khoaId; });
}

/* ---------- tính học phí sau giảm ---------- */
/* them: "100000", "100.000", "5%" → số tiền giảm thêm */
function vcThem(goc, them) {
  const s = String(them || '').trim(); if (!s) return 0;
  const m = /([\d.,]+)\s*%/.exec(s); if (m) return Math.round(goc * parseFloat(m[1].replace(',', '.')) / 100);
  return Number(s.replace(/[^\d]/g, '')) || 0;
}
/* tổng mọi ưu đãi (voucher + giảm thêm: học lại, sinh nhật, giới thiệu…) không quá VC_TRAN_TONG % học phí gốc */
let VC_TRAN_TONG = 15;
/* ngoại lệ: Túi ẩn lì xì Tết giảm 20% → trần lên 20% cho khoá đó */
const vcTranPt = ly => /túi ẩn/i.test(ly || '') ? Math.max(VC_TRAN_TONG, 20) : VC_TRAN_TONG;
function vcTinh(goc, pt, them, ly_do) {
  goc = Number(goc) || 0; pt = Math.max(0, Math.min(VC_TRAN, Number(pt) || 0));
  /* lì xì Tết: % tính trên học phí tối đa 3.000.000đ (thể lệ túi gấm) */
  const goc3 = /lì xì tết/i.test(ly_do || '') && /%/.test(String(them || '')) ? Math.min(goc, 3000000) : goc;
  let giamVc = Math.round(goc * pt / 100), giamThem = vcThem(goc3, them), catTran = false;
  const tranPt = vcTranPt(ly_do), tran = Math.round(goc * tranPt / 100);
  if (giamVc + giamThem > tran) { catTran = true; giamThem = Math.max(0, tran - giamVc); if (giamVc > tran) giamVc = tran; }
  const con = goc - giamVc - giamThem, thanh = Math.max(0, Math.min(goc, (catTran ? Math.ceil(con / 1000) : Math.floor(con / 1000)) * 1000));   // chạm trần thì làm tròn lên để không giảm quá 15%
  return { goc, pt, giamVc, giamThem, giam: goc - thanh, thanh, catTran, tranPt };
}

/* ---------- quà sinh nhật (bản 10.29): giảm 5% khoá tiếp theo, hạn 3 tháng từ ngày sinh nhật ---------- */
let SN_PT = 5, SN_THANG = 3, SN_BAT = true;
function snVoucher(h) {
  if (!SN_BAT || !h || !h.ngay_sinh) return null;
  const hn = homNay(), [, m, d] = h.ngay_sinh.split('-').map(Number), y0 = Number(hn.slice(0, 4));
  const ngaySN = y => { const cuoi = new Date(y, m, 0).getDate(); return `${y}-${String(m).padStart(2, '0')}-${String(Math.min(d, cuoi)).padStart(2, '0')}`; };
  let sn = ngaySN(y0); if (sn > hn) sn = ngaySN(y0 - 1);
  const t = s2d(sn); t.setMonth(t.getMonth() + SN_THANG); const han = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  if (hn > han) return null;
  const ten = h.ten_goi || h.ho_ten || '', lops = S.lop_hoc_vien.filter(x => x.hoc_vien_id === h.id).map(x => x.lop_id);
  const daDung = S.khoa_hoc.some(k => lops.includes(k.lop_id) && (k.created_at || '').slice(0, 10) >= sn && k.giam && /sinh nhật/i.test(k.giam.ly_do || '')
    && (S.lop_hoc_vien.filter(x => x.lop_id === k.lop_id).length === 1 || (k.giam.ly_do || '').toLowerCase().includes(ten.toLowerCase()) || (k.giam.ly_do || '').toLowerCase().includes((h.ho_ten || '').toLowerCase())));
  return { sn, han, pt: SN_PT, daDung };
}
/* gợi ý điền sẵn "Giảm thêm" cho các bạn còn quà sinh nhật (lớp nhóm: chỉ trừ phần học phí của bạn đó) */
function snGoiY(hvs) {
  const co = hvs.filter(h => { const v = snVoucher(h); return v && !v.daDung; });
  if (!co.length) return null;
  const n = Math.max(1, hvs.length), pt = Math.round(co.length * SN_PT / n * 100) / 100;
  return { pt, them: String(pt).replace('.', ',') + '%', ly_do: 'Quà sinh nhật ' + co.map(h => h.ten_goi || h.ho_ten).join(', '),
    chu: co.map(h => `🎂 ${esc(h.ten_goi || h.ho_ten)} có quà sinh nhật ${SN_PT}%${n > 1 ? ` (trừ phần của bạn ấy = ${String(Math.round(SN_PT / n * 100) / 100).replace('.', ',')}% tổng học phí)` : ''} · hạn ${ngayVN(snVoucher(h).han)}`).join('<br>') };
}
/* ---------- lì xì Tết 2027 (bản 10.33 · SQL 28): kết quả túi gấm, khớp học viên theo số Zalo ---------- */
const LXT = { ds: null };
const LXT_PT = { AN: 20, '10': 10, '08': 8, '05': 5 };
const soZalo = s => { let d = String(s || '').replace(/\D/g, ''); if (/^84\d{9}$/.test(d)) d = '0' + d.slice(2); return d; };
async function taiLXT() { if (typeof coSupa !== 'function' || !coSupa()) return; try { const { data, error } = await DBX.sb.from('li_xi_tet').select('*'); if (!error) LXT.ds = data || []; } catch (e) { } }
setTimeout(taiLXT, 3000);
function lxtCua(h) {
  if (!h || !LXT.ds || !soZalo(h.sdt)) return null;
  const x = LXT.ds.find(r => r.sdt === soZalo(h.sdt)); if (!x) return null;
  const ngay = (x.luc || '').slice(0, 10), t = s2d(ngay); t.setMonth(t.getMonth() + 3);
  const han = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  if (homNay() > han) return null;
  const ten = h.ten_goi || h.ho_ten || '', lops = S.lop_hoc_vien.filter(v => v.hoc_vien_id === h.id).map(v => v.lop_id);
  const daDung = S.khoa_hoc.some(k => lops.includes(k.lop_id) && (k.created_at || '') >= (x.luc || '') && k.giam && /lì xì tết/i.test(k.giam.ly_do || ''));   // nhóm: 1 mã cho cả lớp
  return { ...x, han, pt: LXT_PT[x.ma_giai] || 0, daDung };
}
function tetGoiY(hvs) {
  /* thể lệ túi gấm: lớp nhóm chọn 1 mã tốt nhất áp cho cả lớp; tặng 1 buổi = cả lớp học thêm; lì xì tiền là quà riêng */
  const co = hvs.map(h => ({ h, v: lxtCua(h) })).filter(o => o.v && !o.v.daDung && (o.v.pt || o.v.ma_giai === '1B'));
  if (!co.length) return null;
  const tot = co.filter(o => o.v.pt).sort((x, y) => y.v.pt - x.v.pt)[0], buoi = co.find(o => o.v.ma_giai === '1B');
  return { tet: true, pt: tot ? tot.v.pt : 0, them: tot ? tot.v.pt + '%' : '', ly_do: tot ? `Lì xì Tết ${tot.h.ten_goi || tot.h.ho_ten} ${tot.v.pt}%${tot.v.ma_giai === 'AN' ? ' (Túi ẩn)' : ''} · mã ${tot.v.ma_qua || ''}` : '',
    chu: co.map(o => `🧧 ${esc(o.h.ten_goi || o.h.ho_ten)} có quà Tết: ${esc(o.v.giai || '')} · mã ${esc(o.v.ma_qua || '')} · hạn ${ngayVN(o.v.han)}`).join('<br>')
      + (tot ? `<br><span class="mo">Áp ${tot.v.pt}% cho ${hvs.length > 1 ? 'cả lớp (thể lệ: nhóm chọn 1 mã tốt nhất)' : 'khoá này'}, tính trên học phí tối đa 3.000.000đ.</span>` : '')
      + (buoi ? `<br><span class="mo">Nhớ cộng thêm 1 buổi vào khoá${hvs.length > 1 ? ' (cả lớp cùng học thêm)' : ''}.</span>` : '') };
}
/* gộp gợi ý sinh nhật + lì xì Tết vào ô "Giảm thêm" */
function uuDaiGoiY(hvs) {
  /* thể lệ Tết: không áp dụng cùng chương trình khác → có quà Tết thì điền quà Tết, sinh nhật chỉ nhắc để Thầy chọn */
  const sn = snGoiY(hvs), tet = tetGoiY(hvs);
  if (tet && tet.pt) return { them: tet.them, ly_do: tet.ly_do, chu: tet.chu + (sn ? '<br>' + sn.chu + '<br><span class="mo">Quà Tết không cộng cùng quà sinh nhật – Thầy chọn 1 trong 2.</span>' : '') };
  if (tet && sn) return { them: sn.them, ly_do: sn.ly_do, chu: tet.chu + '<br>' + sn.chu };
  return sn || tet;
}
/* ô nhập voucher dùng chung (xuất PNG, tạo khoá mới). Ô có cả name="vc_*" để form đọc được */
function oVoucher(hvs, chon, gia) {
  if (!VC_PNG) return '';
  const co = hvs.filter(h => vcCon(h.id).length);
  const h0 = hvs.find(h => h.id === chon) || co[0] || hvs[0] || {};
  let g = gia || {};
  const sn = uuDaiGoiY(hvs);
  if (sn && !g.them && !g.ly_do) g = { ...g, them: sn.them, ly_do: sn.ly_do };
  return `<fieldset class="vc-o ca-dong" data-hv="${h0.id || ''}"><legend>🎁 Voucher & ưu đãi</legend>
    ${sn ? `<p class="mo nho" style="margin:0 0 6px">${sn.chu}<br><span class="mo">Đã điền sẵn vào “Giảm thêm”. Không muốn dùng lần này thì xoá ô đó.</span></p>` : ''}
    ${VC_BAT && hvs.length > 1 ? `<label>Voucher của<select data-vc-in="hv" name="vc_hv" data-chuoi>${hvs.map(h => `<option value="${h.id}" ${h.id === h0.id ? 'selected' : ''}>${esc(h.ten_goi || h.ho_ten)}${vcTong(h.id) ? ` · ${vcTong(h.id)}%` : ''}</option>`).join('')}</select></label>` : `<input type="hidden" name="vc_hv" value="${h0.id || ''}">`}
    ${hvs.length > 1 && !VC_BAT && hvs.some(h => udTong(h.id)) ? `<p class="canh-bao" style="margin:0 0 6px">Lớp nhóm: ưu đãi riêng <b>không trừ vào học phí cả lớp</b>, Thầy hoàn lại riêng cho từng bạn:<br>${hvs.filter(h => udTong(h.id)).map(h => `• ${esc(h.ten_goi || h.ho_ten)}: ${udTong(h.id)}%${udCach(h.id).tienGiam ? ' ≈ ' + tien(udCach(h.id).tienGiam) : ''}`).join('<br>')}</p>` : ''}
    <label>${hvs.length > 1 ? 'Voucher học tập (%)' : 'Voucher & ưu đãi (%)'}<input data-vc-in="pt" name="vc_pt" data-chuoi inputmode="decimal" value="${g.pt != null ? g.pt : (hvs.length > 1 && !VC_BAT ? '' : vcTong(h0.id) || '')}" placeholder="0"></label>
    ${VC_BAT || (hvs.length <= 1 && vcCon(h0.id).length) ? `<p class="mo nho vc-ds">${vcDsChu(h0.id)}</p>` : ''}
    <div class="luoi-form"><label>Giảm thêm<input data-vc-in="them" name="vc_them" data-chuoi value="${esc(g.them || '')}" placeholder="VD: 100000 hoặc 5%"></label><label>Lý do<input data-vc-in="ly_do" name="vc_ly_do" data-chuoi value="${esc(g.ly_do || '')}" placeholder="VD: Giới thiệu bạn mới"></label></div>
    <p class="vc-kq" data-vc-kq></p></fieldset>`;
}
const vcDsChu = hvId => (vcCon(hvId).length ? vcCon(hvId).map(v => `${esc([v.sach, v.bai].filter(Boolean).join(' · '))} <b>${Number(v.phan_tram)}%</b> <small>(hạn ${v.het_han ? ngayVN(v.het_han) : '—'})</small>`).join('<br>') + ` <button type="button" class="nut nho" data-vc-dung="${vcTong(hvId)}">Dùng ${vcTong(hvId)}%</button>` : '') || (VC.co === false ? 'Chưa chạy file SQL 14 nên chưa có voucher.' : 'Học viên chưa có voucher còn hạn.');
const vcDoc = fs => ({ hv: Number((fs.querySelector('[data-vc-in=hv]') || fs.querySelector('[name=vc_hv]') || {}).value) || null, pt: (fs.querySelector('[data-vc-in=pt]') || {}).value || '', them: (fs.querySelector('[data-vc-in=them]') || {}).value || '', ly_do: (fs.querySelector('[data-vc-in=ly_do]') || {}).value || '' });
/* cập nhật dòng kết quả "Học phí sau giảm" */
function vcCapNhat(fs, goc) {
  if (!fs) return null; const d = vcDoc(fs), r = vcTinh(goc, d.pt, d.them, d.ly_do), kq = fs.querySelector('[data-vc-kq]');
  if (kq) kq.innerHTML = !goc ? '' : r.giam ? `Học phí sau giảm: <b>${tien(r.thanh)}</b> <span class="mo">(gốc ${tien(r.goc)} − ${tien(r.giam)})</span>${r.catTran ? `<br><span class="canh-bao">Tổng ưu đãi vượt ${r.tranPt}% nên chỉ giảm tối đa ${r.tranPt}%</span>` : ''}` : `<span class="mo">Không giảm · ${tien(r.goc)}</span>`;
  return r;
}
document.addEventListener('input', e => {
  const t = e.target; if (!t.matches || !t.matches('[data-vc-in], .form [name=hoc_phi]')) return;
  const fs = t.closest('.vc-o') || (t.closest('.hop') || document).querySelector('.vc-o'); if (!fs) return;
  if (t.dataset.vcIn === 'hv' && VC_BAT) { const id = Number(t.value); fs.querySelector('[data-vc-in=pt]').value = vcTong(id) || ''; fs.querySelector('.vc-ds').innerHTML = vcDsChu(id); }
  const hp = (t.closest('.hop') || document).querySelector('.form [name=hoc_phi]');
  vcCapNhat(fs, fs.dataset.goc ? Number(fs.dataset.goc) : hp ? soO(hp.value) : 0);
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-vc-dung]'); if (!b) return;
  const fs = b.closest('.vc-o'), o = fs && fs.querySelector('[data-vc-in=pt]'); if (!o) return;
  o.value = b.dataset.vcDung; o.dispatchEvent(new Event('input', { bubbles: true }));
});
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('select[data-vc-in]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); }, true);
/* nhãn từng voucher để in */
const vcNhan = v => [v.sach, String(v.bai || '').replace(/\s*·\s*Luyện tập$/i, '')].filter(Boolean).join(' · ');
/* chuỗi ghi chú giảm để in */
function vcGhiChu(r, lyDo) {
  return [r.pt ? `Voucher học tập ${r.pt}%` : '', r.giamThem ? `${lyDo || 'Giảm thêm'} ${tien(r.giamThem)}` : ''].filter(Boolean).join(' · ');
}
