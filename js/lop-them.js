/* =========================================================
   LỚP HỌC – CÁC BƯỚC LIỀN MẠCH (bản 10.0)
   · Sau khi tạo lớp mới / gia hạn / ghi thu: hiện "bước tiếp" (PNG, tin nhắn, mã) để khỏi quên
   · Thẻ Thành viên: điểm danh từng bạn, mã bài giảng
   · Soát thiếu sót mỗi tuần (sáng Chủ nhật hiện trong "Cần làm hôm nay")
   ========================================================= */
function buocTiep(tieuDe, L, ds) {
  moHop({
    tieuDe, noiDung: `<p class="mo">Các việc nên làm tiếp cho <b>${esc(tenLopIn(L))}</b> — bấm từng việc, xong việc nào thì việc đó có dấu ✓.</p>
      <div class="buoc-ds">${ds.map((x, i) => `<button class="buoc" data-buoc="${i}"><span>${x[0]}</span><b>${x[1]}</b><small class="mo">${x[2] || ''}</small></button>`).join('')}</div>`,
    nut: [{ chu: 'Xong', kieu: 'chinh', bam: () => {} }],
    khiMo: n => $$('[data-buoc]', n).forEach(b => b.addEventListener('click', () => { b.classList.add('xong'); ds[+b.dataset.buoc][3](); })),
  });
}
const moTinLop = (L, id, hvId) => { if (typeof moTin === 'function') moTin(id, L.id, hvId || null, null); };
function sauLopMoi(lopId) {
  const L = lopTheoId(lopId); if (!L) return;
  buocTiep('🎋 Chào học viên mới', L, [
    ['🖼', 'Ảnh Thông tin lớp', 'PNG 01 gửi Zalo', () => moXuatPNG(L.id, '01')],
    ['💬', 'Tin chào mừng', 'có link bài giảng + mật khẩu', () => moTinLop(L, '1.5')],
    ['📌', 'Tin ghim nhóm Zalo', 'lớp nhóm', () => moTinLop(L, '1.6')],
    ['🔑', 'Gửi mã học viên', repoLop(L) ? 'mã 8 số mở bài giảng' : 'lớp chưa có bộ bài giảng', () => { if (typeof HD_MA !== 'undefined') { dongBoMa().then(() => HD_MA['ma-tin']({ dataset: { lop: L.id } })); } }],
  ]);
}
function sauThu(lopId, giaHan) {
  const L = lopTheoId(lopId); if (!L) return;
  if (typeof henDongBoMa === 'function') henDongBoMa(500);
  buocTiep('₫ Đã ghi học phí', L, [
    ['🧾', 'Phiếu xác nhận học phí', 'PNG 03', () => moXuatPNG(L.id, '03')],
    ['💬', 'Tin xác nhận đã nhận học phí', '', () => moTinLop(L, '4.4')],
    ['🔑', 'Mã bài giảng', 'đã tự dời hạn theo khóa mới', () => { location.hash = '#/ma-hv'; }],
    ...(giaHan ? [['📅', 'Xếp lịch khóa mới', '', () => goiYXepSauGiaHan(L.id)]] : []),
  ]);
}

/* thẻ mã bài giảng ở tab Tổng quan */
function theMaLop(L) {
  if (typeof repoLop !== 'function' || !repoLop(L)) return '';
  const hv = hvCuaLop(L.id), r = repoLop(L);
  return `<section class="the-giay"><div class="dau-muc"><h2>🔑 Mã bài giảng · ${esc(TEN_REPO[r])}</h2><button class="nut nho" data-act="ma-tin" data-lop="${L.id}">✉️ Soạn tin gửi mã</button></div>
    <p class="mo nho">Mở cả quyển · hạn dự kiến <b>${ngayVN(hanMaLop(L))}</b> (buổi cuối đã đóng tiền + ${MA_THEM_NGAY} ngày)</p>
    <div class="ds-ma">${hv.map(h => { const m = maCua(h, r); return `<span>${esc(h.ten_goi || h.ho_ten)}: ${m ? `<button class="lien-ket ma" data-act="ma-copy" data-v="${m}">${m}</button>` : '<i class="mo">chưa có</i>'}</span>`; }).join('')}</div></section>`;
}

/* điểm danh: đếm buổi có mặt của từng bạn trong khoá đang học */
function diemDanhLop(L, k) {
  const t = tk(k || khoaHienTai(L.id)); if (!t) return [];
  const dd = t.daDay;
  return hvCuaLop(L.id).map(h => ({ h, co: dd.filter(b => !(b.vang || []).includes(h.id)).length, tong: dd.length, chuoi: dd.slice(-10).map(b => !(b.vang || []).includes(h.id)) }));
}
function theThanhVien(L) {
  if (L.loai !== 'nhom') return '';
  const ds = diemDanhLop(L);
  return `<section class="the-giay"><div class="dau-muc"><h2>Điểm danh khoá này</h2><small class="mo">${L.dd_cong === false ? 'chỉ Thầy xem' : 'cả lớp xem được trên trang "Lớp của tôi"'}</small></div>
    ${ds.length ? `<table class="bang gon"><tbody>${ds.map(x => `<tr><td>${esc(x.h.ten_goi || x.h.ho_ten)}</td><td>có mặt <b>${x.co}/${x.tong}</b> buổi</td><td class="dd-cham">${x.chuoi.map(c => `<i class="${c ? 'co' : 'vang'}"></i>`).join('')}</td></tr>`).join('')}</tbody></table>` : oTrong('Chưa có học viên.')}</section>`;
}

/* soát thiếu sót – danh sách việc dễ quên, mỗi dòng có nút sửa ngay */
function dsSoat() {
  const hn = homNay(), ra = [];
  const them = (chu, nut) => ra.push({ chu, nut });
  const dangHoc = S.lop.filter(L => L.dang_hoat_dong !== false);
  dangHoc.forEach(L => {
    if (!L.ma_lop || !L.cap) them(`Lớp <b>${esc(L.ten)}</b> chưa có mã lớp / trình độ`, `<button class="nut nho" data-act="chuyen-ma-lop">Chuyển</button>`);
    hvCuaLop(L.id).forEach(h => {
      const thieu = [!h.sdt && 'SĐT', !h.ngay_sinh && 'ngày sinh'].filter(Boolean);
      if (thieu.length) them(`${esc(h.ten_goi || h.ho_ten)} (${esc(L.ma_lop || L.ten)}) thiếu ${thieu.join(', ')}`, `<button class="nut nho" data-act="sua-hv" data-id="${h.id}">Bổ sung</button>`);
    });
    const k = khoaHienTai(L.id), t = tk(k);
    if (t && t.conLai <= 2 && t.conLai >= 0 && !S.khoa_hoc.some(x => x.lop_id === L.id && x.id !== k.id && (x.ngay_bat_dau || '') >= (k.ngay_bat_dau || ''))) them(`<b>${esc(tenLopIn(L))}</b> còn ${luongChu(t, t.conLai)} – đã nhắc gia hạn chưa?`, `<button class="nut nho" data-act="tin-gia-han" data-lop="${L.id}">Soạn tin</button>`);
    if (t && t.conNo > 0 && t.daHoc > 0) them(`<b>${esc(tenLopIn(L))}</b> còn thiếu ${tien(t.conNo)} học phí`, `<button class="nut nho" data-act="thanh-toan" data-lop="${L.id}" data-khoa="${k.id}">Ghi thu</button>`);
    if (typeof repoLop === 'function' && repoLop(L) && hvCuaLop(L.id).some(h => !maCua(h, repoLop(L)))) them(`<b>${esc(tenLopIn(L))}</b> có học viên chưa có mã bài giảng`, `<a class="nut nho" href="#/ma-hv">Mở</a>`);
  });
  S.buoi_hoc.filter(b => b.trang_thai === 'du_kien' && b.ngay < hn && b.ngay >= congNgay(hn, -21)).sort(soBuoi).slice(0, 12).forEach(b => {
    const L = lopTheoId(b.lop_id); them(`Buổi ${THU_NGAN[s2d(b.ngay).getDay()]} ${ngayNgan(b.ngay)} của <b>${esc(L ? tenLopIn(L) : '?')}</b> chưa ghi "đã dạy"`, `<button class="nut nho" data-act="mo-buoi" data-id="${b.id}">Ghi</button>`);
  });
  return ra;
}
function moSoat() {
  const ds = dsSoat();
  moHop({ tieuDe: `🔍 Soát thiếu sót (${ds.length})`, rong: true,
    noiDung: ds.length ? `<ul class="ds-soat">${ds.map(x => `<li><span>${x.chu}</span>${x.nut}</li>`).join('')}</ul>` : '<p>Không còn gì sót. Tuyệt vời Thầy ơi ✓</p>',
    nut: [{ chu: 'Đóng', kieu: 'chinh', bam: () => {} }] });
}
HD_THEM.push({
  'lop-tab': el => { LOP_TAB[el.dataset.lop] = el.dataset.v; ve(); },
  'gia-han-nhanh': el => moGiaHan(Number(el.dataset.lop)),
  'soat-mo': () => moSoat(),
  'hv-moi-nhanh': () => moFormLop(),
});
