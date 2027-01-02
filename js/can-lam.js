/* =========================================================
   Ô "CẦN LÀM HÔM NAY" (bản 7.9)
   Gộp mọi lời nhắc rải rác thành 1 danh sách: tin nên gửi, chi cố định đến hạn,
   tiết kiệm đáo hạn, hồ sơ học viên mới, nhắc buổi tối, tổng kết tuần/tháng, sao lưu.
   Việc nào xong (hoặc bấm ×) thì tự biến mất. Không còn gì → ô tự ẩn.
   ========================================================= */
function dsCanLam() {
  const hn = homNay(), ra = []; let benD = 'ca';
  const dong = (icon, chu, phu, nut) => ra.push({ icon, chu, phu, nut, ben: benD });
  /* nhắc buổi tối */
  try {
    if (typeof ntDenGio === 'function' && ntDenGio()) {
      const x = ntTinh();
      if (!x.r.an) {
        if (x.chua.length) dong('thoi-quen', `Còn ${x.chua.length} thói quen chưa tick`, 'bấm để tick nhanh',
          x.chua.slice(0, 4).map(h => `<button class="nut nho" data-act="${h.loai === 'tich' ? 'tq-tich' : 'tq-nhap'}" data-id="${h.id}" data-nhanh="1">${esc(h.ten)}</button>`).join(''));
        if (!x.xongChi) dong('chi-tieu', 'Chưa ghi chi tiêu hôm nay', 'Cuối ngày rồi, ghi nhanh cho khỏi quên',
          `<button class="nut nho chinh" data-act="nhanh-mo" data-loai="chi">＋ Ghi</button><button class="nut nho" data-act="nt-khong-chi">Không chi</button>`);
      }
    }
  } catch (e) { console.error(e); }
  benD = 'day';
  /* tin nhắn nên gửi */
  try {
    (typeof goiYTin === 'function' ? goiYTin() : []).slice(0, 8).forEach(x => dong('tin-mau', `${esc(x.L ? x.L.ten : (x.hv ? x.hv.ten_goi || x.hv.ho_ten : ''))} · ${esc(tinTheoId(x.id).ten)}`, esc(x.ly),
      `<button class="nut nho chinh" data-act="tm-mo" data-id="${x.id}" data-lop="${x.L ? x.L.id : ''}" data-hv="${x.hv ? x.hv.id : ''}" data-key="${esc(x.key)}">Soạn tin</button><button class="nut-tron nho" data-act="tm-bo" data-key="${esc(x.key)}" title="Bỏ qua" aria-label="Bỏ qua">×</button>`));
  } catch (e) { console.error(e); }
  /* đơn đăng ký mới từ trang đăng ký học */
  try {
    const moi = (typeof DK !== 'undefined' && DK.ds ? DK.ds.filter(r => r.trang_thai === 'moi') : []);
    moi.slice(0, 5).forEach(r => { const d = r.du_lieu || {}; dong('hoc-vien', `🆕 Đăng ký mới: ${esc(d.ten || '')}`, esc([d.khoaHoc, d.hinhThuc, d.lichRanh].filter(Boolean).join(' · ')),
      `<button class="nut nho chinh" data-act="dk-tin" data-id="${r.id}">💬 Tin tư vấn</button><button class="nut nho" data-act="dk-banner-xem">Xem đơn</button>`); });
  } catch (e) { console.error(e); }
  /* hồ sơ học viên tự gửi */
  try { if (typeof CONG !== 'undefined' && CONG.hs && CONG.hs.length) dong('hoc-vien', `${CONG.hs.length} hồ sơ học viên mới gửi`, 'Học viên vừa tự điền thông tin trên trang lớp', `<button class="nut nho chinh" data-act="hs-duyet">Xem</button>`); } catch (e) { }
  benD = 'ca';
  /* tiền: chi cố định đến hạn, tiết kiệm đáo hạn */
  try {
    if (typeof cdDenHan === 'function') cdDenHan().forEach(c => dong('chi-tieu', `${esc(c.ten)} · ${tien(c.so_tien)}`, c.han < hn ? `quá hạn từ ${ngayNgan(c.han)}` : c.han === hn ? 'đến hạn hôm nay' : `đến hạn ${ngayNgan(c.han)}`,
      `<button class="nut nho chinh" data-act="cd-ghi" data-id="${esc(c.id)}" data-th="${hn.slice(0, 7)}">Đã trả · Ghi</button><button class="nut nho" data-act="cd-bo" data-id="${esc(c.id)}" data-th="${hn.slice(0, 7)}">Bỏ qua</button>`));
    if (typeof dsVi === 'function') dsVi().filter(v => v.loai === 'tk' && v.dao_han && v.dao_han >= hn && v.dao_han <= congNgay(hn, 7)).forEach(v => dong('tai-chinh', `${esc(v.ten)} đáo hạn ${ngayNgan(v.dao_han)}`, laiDuKien(v) ? `lãi dự kiến ${tien(laiDuKien(v))} · quyết định tái tục hay rút` : 'quyết định tái tục hay rút', `<a class="nut nho" href="#/chi-tieu">Mở ví</a>`));
  } catch (e) { console.error(e); }
  benD = 'day';
  /* bài nộp chưa xem */
  try { const n = Number(localStorage.getItem('gyq_bn_chua') || 0); if (n && typeof vBaiNop === 'function') dong('bai-nop', `${n} bài học viên nộp chưa xem`, 'Xem câu sai, nghe ghi âm, viết nhận xét', `<a class="nut nho chinh" href="#/bai-nop">Xem</a>`); } catch (e) { }
  try { if (typeof slCanNhac === 'function' && slCanNhac()) dong('cong-viec', 'Hơn 35 ngày chưa sao lưu dữ liệu', 'Bấm để tải bản sao lưu (Excel + file khôi phục) về máy', `<button class="nut nho chinh" data-act="sao-luu-ngay">⤓ Sao lưu</button>`); } catch (e) { }
  try { if (typeof maSapHet === 'function') { const ds = maSapHet(); if (ds.length) dong('hoc-vien', `${ds.length} mã mở bài sắp hết hạn trong 7 ngày`, ds.slice(0, 3).map(x => `${esc(x.h.ten_goi || x.h.ho_ten)} (${TEN_REPO[x.repo]}, ${ngayNgan(x.han)})`).join(' · ') + (ds.length > 3 ? ' …' : ''),
    ds.slice(0, 4).map(x => `<button class="nut nho" data-act="tm-mo" data-id="3.8" data-lop="${x.L.id}" data-hv="${x.h.id}" data-key="${esc(x.key)}">Báo ${esc(x.h.ten_goi || x.h.ho_ten)}</button>`).join('')); } } catch (e) { }
  try { if (typeof maDaHet === 'function') { const ds = maDaHet(); if (ds.length) dong('hoc-vien', `${ds.length} lớp đang học mà mã mở bài đã hết hạn`, ds.slice(0, 3).map(x => `${esc(tenLopIn(x.L))} (${ngayNgan(x.han)})`).join(' · ') + (ds.length > 3 ? ' …' : '') + ' – thường do chưa ghi học phí khoá mới', ds.slice(0, 3).map(x => `<a class="nut nho" href="#/lop/${x.L.id}">Mở ${esc(x.L.ten)}</a>`).join('')); } } catch (e) { }
  try { if (typeof maDungChung === 'function') maDungChung().slice(0, 3).forEach(x => dong('hoc-vien', `Mã ${x.ma}${x.h ? ' · ' + esc(x.h.ten_goi || x.h.ho_ten) : ''} mở trên ${x.ds.length} thiết bị trong 7 ngày`, 'Có thể mã đang bị dùng chung – bấm xem chi tiết', `<button class="nut nho chinh" data-act="tb-xem" data-ma="${x.ma}">Xem</button>`)); } catch (e) { }
  try { if (typeof CH !== 'undefined' && (CH.loi || []).length) { const ten = [...new Set(CH.loi.map(lnTenHv))]; dong('bai-nop', `${CH.loi.length} lần nộp ghi âm bị lỗi`, esc(ten.slice(0, 4).join(' · ')) + ' – bài chưa tới Thầy', `<a class="nut nho chinh" href="#/bai-nop">Xem</a>`); } } catch (e) { }
  try { if (typeof CH !== 'undefined' && CH.ds && CH.ds.length) { const ten = [...new Set(CH.ds.map(r => { const h = hvTheoId(r.hoc_vien_id); return h ? h.ten_goi || h.ho_ten : ''; }).filter(Boolean))]; dong('bai-nop', `${CH.ds.length} chỗ học viên chưa hiểu`, ten.slice(0, 4).join(' · ') + (ten.length > 4 ? ' …' : '') + ' – xem trước buổi học', `<button class="nut nho chinh" data-act="ch-mo">Xem</button>`); } } catch (e) { }
  /* (27) khoá vừa đủ buổi trong 14 ngày qua → nhắc gửi bảng theo dõi buổi & học phí cho học viên / phụ huynh */
  try {
    const daBao = caiDat('khoa_du_da_bao', []) || [], tu = congNgay(hn, -14);
    S.lop.filter(L => L.dang_hoat_dong !== false).forEach(L => khoaCuaLop(L.id).forEach(k => {
      const t = tk(k); if (!t || !t.tong || t.daHoc < t.tong || !t.ngayCuoi || t.ngayCuoi < tu || daBao.includes(k.id)) return;
      dong('png', `${esc(L.ten)} · khoá ${k.ma} vừa đủ ${luongChu(t, t.tong)}`, `học xong ngày ${ngayNgan(t.ngayCuoi)} · gửi bảng theo dõi buổi & học phí${typeof nutTongHop === 'function' && nutTongHop(L, k) ? ' + bài tổng hợp' : ''}`,
        `<button class="nut nho chinh" data-act="kd-png" data-lop="${L.id}" data-id="${k.id}">Xuất PNG 02</button>${typeof nutTongHop === 'function' ? nutTongHop(L, k, true) : ''}<button class="nut-tron nho" data-act="kd-xong" data-id="${k.id}" title="Đã gửi – ẩn">×</button>`);
    }));
  } catch (e) { console.error(e); }
  /* (21) 10 ngày đầu quý → xem báo cáo giữ chân quý vừa qua */
  try { const th = Number(hn.slice(5, 7)), ng = Number(hn.slice(8)); if (typeof moBaoCaoQuy === 'function' && [1, 4, 7, 10].includes(th) && ng <= 10) { const q = quyLui(quyCua(hn)); if (!(caiDat('bcq_da_xem', []) || []).includes(q)) dong('tong-ket', `Báo cáo giữ chân ${q.replace(/(\d{4})-Q(\d)/, 'quý $2/$1')}`, 'Tỉ lệ học viên ở lại, gia hạn, ai đã nghỉ', `<button class="nut nho chinh" data-act="bcq-xem" data-q="${q}">Xem</button>`); } } catch (e) { }
  /* (30) bài nói / bài có ghi âm nộp quá 2 ngày mà Thầy chưa nhận xét */
  try {
    if (typeof BN !== 'undefined' && Array.isArray(BN.ds) && typeof bnNx === 'function') {
      const bo = caiDat('bn_bo_nx', []) || [], bay = Date.now(), ds = BN.ds.filter(x => !x.thay && (x.ghiAm || []).length && !bnNx(x) && !bo.includes(x.key)).filter(x => { const tg = bnThoiGian(x); return tg && bay - tg > 2 * 864e5 && bay - tg < 30 * 864e5; });
      if (ds.length) dong('bai-nop', `${ds.length} bài có ghi âm chưa nhận xét (quá 2 ngày)`, ds.slice(0, 3).map(x => `${esc(x.hv ? x.hv.ten_goi || x.hv.ho_ten : x.ten)} · ${esc(String(x.bai || '').split(/[·(]/)[0].trim().slice(0, 30))}${bnThoiGian(x) ? ' (' + ngayNgan(d2s(new Date(bnThoiGian(x)))) + ')' : ''}`).join(' · ') + (ds.length > 3 ? ' …' : '') + ' · mất khi Thầy bấm Gửi nhận xét trong Bài nộp',
        `<a class="nut nho chinh" href="#/bai-nop">Nhận xét</a><button class="nut-tron nho" data-act="bn-bo-nx" data-keys="${esc(ds.map(x => x.key).join('\n'))}" title="Đã sửa bài theo cách khác (trên lớp / Zalo) – ẩn">×</button>`);
    }
  } catch (e) { console.error(e); }
  /* chưa nộp bài: mất khi Thầy đã nhắc hết các bạn trong tuần, hoặc bấm × (ẩn tới hết tuần) */
  try { const n = Number(localStorage.getItem('gyq_bn_chua_nop') || 0), an = localStorage.getItem('gyq_bn_cn_an') === dauTuan(homNay());
    if (n && !an && typeof BN_CHUA_NOP !== 'undefined' && BN_CHUA_NOP && typeof bnChuaNop === 'function') dong('bai-nop', `${n} học viên chưa nộp bài 7 ngày qua`, 'Soạn tin nhắc nhẹ từng bạn · bấm × để ẩn tới hết tuần', `<a class="nut nho chinh" href="#/bai-nop">Xem</a><button class="nut nho" data-act="cl-an-cn" title="Ẩn tới hết tuần">×</button>`); } catch (e) { }
  try { const k = typeof ktKq === 'function' ? ktKq() : null; if (k && (k.loi || []).length) dong('cong-viec', `Web bài giảng: ${k.loi.length} lỗi`, 'Trang hỏng hoặc thiếu tranh / file nghe', `<button class="nut nho chinh" data-act="kt-mo">Xem</button>`); } catch (e) { }
  /* soát thiếu sót – sáng Chủ nhật */
  try { if (new Date().getDay() === 0 && typeof dsSoat === 'function') { const n = dsSoat().length; if (n) dong('cong-viec', `Soát thiếu sót: ${n} việc dễ quên`, 'Hồ sơ thiếu, buổi chưa ghi, lớp sắp hết khóa…', `<button class="nut nho chinh" data-act="soat-mo">Xem</button>`); } } catch (e) { console.error(e); }
  /* tổng kết tuần / tháng */
  try {
    const d = new Date().getDay(), tuan = d === 0 ? dauTuan(hn) : congNgay(dauTuan(hn), -7);
    benD = 'ca'; if ((d === 0 || d === 1) && tuan && !(((caiDat('tong_ket_tuan', {}) || {})[tuan] || {}).luc)) dong('tong-ket', d === 0 ? 'Nhìn lại tuần này' : 'Tuần trước chưa tổng kết', '5 phút: số buổi, thu chi, thói quen', `<button class="nut nho chinh" data-act="tuan-qua">Xem tuần</button><a class="nut nho" href="#/tong-ket">Ghi tổng kết</a>`);
    const ng = new Date().getDate(); benD = 'day';
    if (ng >= 26) dong('lich', `Tổng kết tháng ${new Date().getMonth() + 1} (tạm tính)`, 'Số buổi, học phí, lớp sắp hết khoá', `<button class="nut nho" data-act="tong-ket" data-thang="${hn.slice(0, 7)}">Xem</button>`);
    if (new Date().getMonth() === 0 && ng <= 10) { const y = new Date().getFullYear() - 1; dong('tong-ket', `Tổng kết năm ${y}`, 'Dạy học & cá nhân cả năm', `<button class="nut nho" data-act="tong-ket" data-thang="${y}">Xem</button>`); }
    if (ng <= 5) { const t = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), th = `${t.getFullYear()}-${pad(t.getMonth() + 1)}`;
      dong('lich', `Tổng kết tháng ${t.getMonth() + 1} đã sẵn sàng`, 'Lớp học & học phí', `<button class="nut nho" data-act="tong-ket" data-thang="${th}">Xem</button>`);
      if (S.chi_tieu && S.chi_tieu.length && typeof soLieuThangCT === 'function') { benD = 'ca'; const x = soLieuThangCT(th); dong('chi-tieu', `Chi tiêu tháng ${x.m}: ${x.du >= 0 ? 'dư ' + tienGon(x.du) : 'âm ' + tienGon(-x.du)}`, `tiền vào ${tienGon(x.thuNhap)} · chi ${tienGon(x.tongChi)}`, `<a class="nut nho" href="#/chi-tieu" data-act="ct-xem-thang" data-th="${th}">Xem</a>`); }
    }
  } catch (e) { console.error(e); }
  benD = 'day';
  /* sao lưu */
  try {
    if (DBX.mode === 'supabase') { const lan = caiDat('lan_sao_luu', null), bd = caiDat('ngay_dung_web', hn); const n = lan ? Math.floor((Date.now() - new Date(lan).getTime()) / 864e5) : stSoNgay(bd, hn);
      if (n >= 7) dong('png', lan ? `${n} ngày chưa sao lưu` : 'Chưa có bản sao lưu nào', 'Một chạm là tải file .json về máy', `<button class="nut nho" data-act="sao-luu">⤓ Tải</button>`); }
  } catch (e) { }
  /* dịp lễ trong 3 ngày tới: nhắc chuẩn bị ảnh story */
  benD = 'day';
  try { if (typeof leSapToi === 'function') leSapToi(3).forEach(x => dong('den-long', `${x.con === 0 ? 'Hôm nay' : x.con === 1 ? 'Ngày mai' : 'Còn ' + x.con + ' ngày nữa'} là ${esc(x.ten)}`, 'Ảnh story chúc mừng đã có sẵn', `<button class="nut nho chinh" data-act="anh-le" data-id="${x.id}">🎉 Xem ảnh</button>`)); } catch (e) { }
  /* story Chữ Hán mỗi tuần: tối Chủ nhật (nhắc tới hết thứ Hai nếu chưa đăng) */
  try { if (typeof chCanNhac === 'function') { const x = chCanNhac(); if (x) dong('png', `${x.homNay ? 'Tối nay' : 'Hôm qua chưa'} đăng story ${x.fact ? 'Bạn có biết?' : 'Chữ Hán mỗi tuần'}: ${esc(x.chu)}`, 'Đăng xong bấm “Đã đăng” để tuần sau nhắc ảnh tiếp theo', `<button class="nut nho chinh" data-act="chu-han" data-id="${x.id}">字 Xem ảnh</button>`); } } catch (e) { }
  return ra;
}
function khoiCanLam() {
  const ben = typeof BEN !== 'undefined' ? BEN : 'day', ds = dsCanLam().filter(x => x.ben === ben); if (!ds.length) return '';
  return `<section class="the-giay can-lam"><div class="dau-muc"><h2 class="co-icon">${ICON['chuong'] || ''}Cần làm hôm nay <span class="dem-nho">${ds.length}</span></h2></div>
    <ul class="cl-ds">${ds.map(x => `<li><i class="cl-ic">${ICON[x.icon] || ''}</i><span class="cl-chu"><b>${x.chu}</b>${x.phu ? `<small>${x.phu}</small>` : ''}</span><span class="cl-nut">${x.nut || ''}</span></li>`).join('')}</ul></section>`;
}


/* dải nối cuối trang Hôm nay: nhắc ngắn việc của bên kia */
function khoiNoiBen() {
  if (typeof BEN === 'undefined') return '';
  const kia = BEN === 'day' ? 'ca' : 'day', ds = dsCanLam().filter(x => x.ben === kia), bo = t => String(t || '').replace(/<[^>]+>/g, '');
  const chu = [];
  if (kia === 'ca') { try { const n = typeof ntTinh === 'function' ? ntTinh().chua.length : 0; if (n) chu.push(`còn ${n} thói quen chưa tick`); } catch (e) { } }
  else {
    const hn = homNay(), bn = S.buoi_hoc.filter(b => b.ngay === hn && b.trang_thai === 'du_kien').sort(soBuoi);
    if (bn.length) { const L = lopTheoId(bn[0].lop_id); chu.push(`hôm nay còn ${bn.length} buổi · tới ${(bn[0].gio_bat_dau || '').slice(0, 5)} ${L ? esc(L.ten) : ''}`); }
  }
  ds.filter(x => !/thói quen/.test(x.chu)).slice(0, 2).forEach(x => chu.push(bo(x.chu)));
  if (!chu.length) return '';
  return `<div class="noi-ben noi-${kia}"><span>${BEN_TEN[kia][0]} <b>Bên ${BEN_TEN[kia][1]}:</b> ${chu.join(' · ')}</span><button class="nut nho" data-act="doi-ben" data-ben="${kia}">Sang ${BEN_TEN[kia][1]} →</button></div>`;
}
HD_THEM.push({
  'bcq-xem': async el => { const ds = caiDat('bcq_da_xem', []) || []; ds.push(el.dataset.q); await luuCaiDat('bcq_da_xem', ds.slice(-20)); moBaoCaoQuy(el.dataset.q); if (typeof veCanLam === 'function') veCanLam(); },
  'bn-bo-nx': async el => { const ds = caiDat('bn_bo_nx', []) || []; await luuCaiDat('bn_bo_nx', [...new Set([...ds, ...el.dataset.keys.split('\n')])].slice(-300)); toast('Đã ẩn – các bài này coi như đã sửa'); ve(); },
  'kd-png': el => { CHON_KHOA[Number(el.dataset.lop)] = Number(el.dataset.id); moXuatPNG(Number(el.dataset.lop), '02'); },
  'kd-xong': async el => { const ds = caiDat('khoa_du_da_bao', []) || []; ds.push(Number(el.dataset.id)); await luuCaiDat('khoa_du_da_bao', ds.slice(-200)); if (typeof veCanLam === 'function') veCanLam(); else ve(); },
});
HD_THEM.push({ 'cl-an-cn': () => { try { localStorage.setItem('gyq_bn_cn_an', dauTuan(homNay())); } catch (e) { } if (typeof veCanLam === 'function') veCanLam(); else ve(); } });
