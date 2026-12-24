/* =====================================================================
   lich-trong-cong.js · (10.18) #45 Trang lịch trống công khai
   App tính khung giờ còn trống 14 ngày tới (theo cài đặt "Giờ trống" trong Lịch)
   rồi đẩy lên bảng cong_khai (SQL 21) → trang guangyuhanyu.github.io/lich-trong/ hiển thị.
   Chỉ có giờ trống, không có tên học viên. Tự cập nhật khi mở app (tối đa 1 lần / 2 giờ)
   và sau khi Thầy đặt / sửa buổi học.
   ===================================================================== */
const LT_LINK = 'https://guangyuhanyu.github.io/lich-trong/';
function duLieuLichTrong() {
  const hn = homNay(), cd = ktCD(), d = new Date(), bayGio = d.getHours() * 60 + d.getMinutes() + 120, ngay = [];
  for (let i = 0; i < 14; i++) {
    const n = congNgay(hn, i), k = khungTrongNgay(n, cd);
    let trong = k.trong.map(([a, b]) => [i === 0 ? Math.max(a, Math.ceil(bayGio / 30) * 30) : a, b]).filter(([a, b]) => b - a >= cd.it);
    ngay.push({ n, off: k.off ? 'nghỉ' : '', k: trong.map(([a, b]) => [p2g(a), p2g(b)]) });
  }
  return { ngay, it: cd.it, loi: caiDat('lich_trong_loi', '') || '', zalo: typeof lhSoZalo === 'function' ? lhSoZalo() : '0358840411', luc: new Date().toISOString() };
}
let LT_HEN = 0;
async function dayLichTrong(bao) {
  try {
    if (DBX.mode !== 'supabase' || (typeof CHI_DOC !== 'undefined' && CHI_DOC)) { if (bao) toast('Cần đăng nhập Supabase', 'canh'); return; }
    const { error } = await DBX.sb.from('cong_khai').upsert({ khoa: 'lich_trong', du_lieu: duLieuLichTrong(), cap_nhat: new Date().toISOString() });
    if (error) { if (bao) toast(/relation|cong_khai|schema cache/i.test(error.message || '') ? 'Thầy chạy file SQL 21 trước nhé' : error.message, 'canh'); return; }
    try { localStorage.setItem('gyq_lt_luc', String(Date.now())); } catch (e) { }
    if (bao) toast('Đã cập nhật trang lịch trống ✓');
  } catch (e) { if (bao) baoLoi(e); }
}
function henDayLichTrong() { clearTimeout(LT_HEN); LT_HEN = setTimeout(() => dayLichTrong(false), 8000); }
/* tự cập nhật: khi mở app + sau khi lưu buổi học */
setTimeout(() => { const l = Number(localStorage.getItem('gyq_lt_luc') || 0); if (Date.now() - l > 2 * 3600e3) dayLichTrong(false); }, 20000);
(function () {
  if (typeof luu === 'function') { const g = luu; luu = async function (t, row, id) { const r = await g(t, row, id); if (t === 'buoi_hoc') henDayLichTrong(); return r; }; }
  if (typeof luuCaiDat === 'function') { const g2 = luuCaiDat; luuCaiDat = async function (k, v) { const r = await g2(k, v); if (k === 'khung_trong' || k === 'ngay_off' || k === 'gio_rieng') henDayLichTrong(); return r; }; }
})();
function moLichTrongCong() {
  moHop({
    tieuDe: '🌐 Trang lịch trống công khai',
    noiDung: `<p class="mo">Gửi link này cho người hỏi học: họ thấy các khung giờ Thầy còn trống trong 14 ngày tới, bấm vào khung muốn học là mở Zalo nhắn Thầy (tin nhắn đã ghi sẵn khung giờ). Trang chỉ có giờ trống, không có tên học viên.</p>
      <p class="o-link"><input readonly value="${LT_LINK}"><button class="nut nho" data-lt-chep>⧉ Chép link</button><a class="nut nho" href="${LT_LINK}" target="_blank" rel="noopener">Mở xem</a></p>
      <label>Lời nhắn đầu trang (không bắt buộc)<input name="loi" value="${esc(caiDat('lich_trong_loi', '') || '')}" placeholder="VD: Nhận lớp 1-1 & nhóm 2–4 người, học online qua Zoom"></label>
      <p class="mo nho">Giờ làm việc, thời gian tối thiểu mỗi khung, ngày nghỉ hằng tuần: chỉnh ở Lịch dạy → Giờ trống → Cài đặt. App tự cập nhật trang khi Thầy đặt/sửa buổi.</p>`,
    nut: [{ chu: 'Đóng', bam: () => { } }, { chu: 'Lưu & cập nhật ngay', kieu: 'chinh', bam: async n => { await luuCaiDat('lich_trong_loi', $('[name=loi]', n).value.trim()); await dayLichTrong(true); } }],
    khiMo: n => { $('[data-lt-chep]', n).onclick = () => { (typeof chepNgay === 'function' ? chepNgay : t => navigator.clipboard.writeText(t))(LT_LINK); toast('Đã chép link ✓'); }; },
  });
}
HD_THEM.push({ 'lich-trong-cong': () => moLichTrongCong() });
