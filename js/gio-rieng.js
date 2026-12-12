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
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const tu = $('[name=tu]', n).value, den = $('[name=den]', n).value, lap = $('[name=lap]', n).checked;
        if (!tu || !den || gio2phut(den) <= gio2phut(tu)) { toast('Giờ kết thúc phải sau giờ bắt đầu', 'canh'); return false; }
        const moi = { id: r ? r.id : 'gr' + Date.now().toString(36), tu, den, ghi: $('[name=ghi]', n).value.trim() };
        if (lap) { moi.thu = thu; moi.tu_ngay = r && r.tu_ngay ? r.tu_ngay : ngay; } else moi.ngay = r && r.ngay ? r.ngay : ngay;
        await luuCaiDat('gio_rieng', [...dsGioRieng().filter(x => x.id !== moi.id), moi]);
        toast(lap ? `Đã giữ ${tu}–${den} mỗi ${ten} ✓` : `Đã giữ ${tu}–${den} ngày ${ngayNgan(ngay)} ✓`); ve();
      } },
    ],
  });
}
HD_THEM.push({ 'gr-mo': el => moGioRieng(el.dataset.ngay, el.dataset.id) });
