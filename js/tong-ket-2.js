/* =========================================================
   TỔNG KẾT THÁNG / NĂM – tách riêng DẠY HỌC và CÁ NHÂN (bản 10.0)
   Thay hộp "Tổng kết tháng" cũ: 2 thẻ Dạy học · Cá nhân, 2 kỳ Tháng · Năm, lưu thành ảnh như cũ.
   ========================================================= */
const TK2 = { loai: 'day', ky: 'thang', moc: null };
function kyKhoang(ky, moc) {
  if (ky === 'nam') return { tu: `${moc}-01-01`, den: `${moc}-12-31`, ten: `Năm ${moc}`, zh: `${moc}年度总结` };
  const [y, m] = moc.split('-').map(Number);
  return { tu: `${moc}-01`, den: `${moc}-${pad(new Date(y, m, 0).getDate())}`, ten: `Tháng ${m}/${y}`, zh: `${y}年${m}月 · 月度总结` };
}
function kyTruoc(ky, moc) {
  if (ky === 'nam') return String(Number(moc) - 1);
  const d = s2d(moc + '-01'); d.setMonth(d.getMonth() - 1); return d2s(d).slice(0, 7);
}
function soLieuDay(tu, den) {
  const k = tongKy(tu, den);
  const nghi = S.buoi_hoc.filter(b => b.trang_thai === 'nghi' && b.ngay >= tu && b.ngay <= den).length;
  const gio = k.buoi.reduce((s, b) => s + (b.thoi_luong_phut || 90), 0) / 60;
  const theoLop = {}; k.buoi.forEach(b => theoLop[b.lop_id] = (theoLop[b.lop_id] || 0) + 1);
  const topLop = Object.entries(theoLop).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ L: lopTheoId(Number(id)), n }));
  const thu = [0, 0, 0, 0, 0, 0, 0]; k.buoi.forEach(b => thu[s2d(b.ngay).getDay()]++);
  const thuDong = thu.indexOf(Math.max(...thu));
  const ngayK = x => tk(x).ngayDau || x.ngay_bat_dau || '';
  const lopMoi = S.khoa_hoc.filter(x => !x.khoa_truoc_id && ngayK(x) >= tu && ngayK(x) <= den).length;
  const giaHan = S.khoa_hoc.filter(x => x.khoa_truoc_id && (x.ngay_bat_dau || '') >= tu && (x.ngay_bat_dau || '') <= den).length;
  const hvDay = new Set(); k.buoi.forEach(b => hvCuaLop(b.lop_id).forEach(h => hvDay.add(h.id)));
  const vang = k.buoi.reduce((s, b) => s + (b.vang || []).length, 0);
  const baiNop = typeof BN !== 'undefined' && BN.ds ? BN.ds.filter(x => { const t = bnThoiGian(x); return t >= s2d(tu).getTime() && t <= s2d(den).getTime() + 864e5; }).length : null;
  const tuMoi = (S.so_tu || []).filter(t => (t.created_at || '').slice(0, 10) >= tu && (t.created_at || '').slice(0, 10) <= den).length;
  const tuThuoc = (S.so_tu || []).filter(t => t.da_thuoc).length;
  return { k, nghi, gio, topLop, thuDong, thuSo: thu[thuDong], lopMoi, giaHan, hv: hvDay.size, vang, baiNop, tuMoi, tuThuoc };
}
function soLieuCaNhan(tu, den) {
  const hn = homNay(), cuoi = den < hn ? den : hn, soNgay = Math.max(1, Math.round((s2d(cuoi) - s2d(tu)) / 864e5) + 1);
  const tq = (S.thoi_quen || []).filter(h => h.dang_dung !== false).map(h => { let dat = 0, tong = 0; for (let i = 0; i < soNgay; i++) { const g = giaTriTQ(h.id, congNgay(tu, i)); tong += g; if (datTQ(h, g)) dat++; } return { h, dat, tong, pt: Math.round(dat / soNgay * 100) }; }).sort((a, b) => b.pt - a.pt);
  const chi = (S.chi_tieu || []).filter(x => x.loai === 'chi' && x.ngay >= tu && x.ngay <= den);
  const thu = (S.chi_tieu || []).filter(x => x.loai === 'thu' && x.ngay >= tu && x.ngay <= den).reduce((s, x) => s + x.so_tien, 0);
  const tongChi = chi.reduce((s, x) => s + x.so_tien, 0);
  const dm = {}; chi.forEach(x => dm[x.danh_muc || 'Khác'] = (dm[x.danh_muc || 'Khác'] || 0) + x.so_tien);
  const dmTop = Object.entries(dm).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const gop = (typeof dsQuy === 'function' ? dsQuy() : []).reduce((s, q) => s + (q.ghi || []).filter(g => g.ngay >= tu && g.ngay <= den && g.so_tien > 0).reduce((a, g) => a + Number(g.so_tien), 0), 0);
  const y0 = Number(tu.slice(0, 4)), laNam = tu.slice(5) === '01-01' && den.slice(5) === '12-31';
  const mt = (typeof dsMT === 'function' ? dsMT() : []).filter(g => laNam ? g.nam === y0 && (g.ky === 'nam' || g.ky === 'thang') : g.ky === 'thang' && g.nam === y0 && g.thang === Number(tu.slice(5, 7)));
  const mtXong = mt.filter(g => { try { return trangThaiMT(g).p >= 1; } catch (e) { return false; } }).length;
  return { tq, tongChi, thu, dmTop, gop, soNgay, mt: mt.length, mtXong };
}
function thangTrongNam(y) { return [...Array(12)].map((_, i) => `${y}-${pad(i + 1)}`); }

function baoCaoDay(ky, moc) {
  const K = kyKhoang(ky, moc), T = kyKhoang(ky, kyTruoc(ky, moc)), d = soLieuDay(K.tu, K.den), t = soLieuDay(T.tu, T.den);
  const xong = K.den < homNay();
  const nam = ky === 'nam' ? thangTrongNam(moc).map(th => { const x = kyKhoang('thang', th), s = tongKy(x.tu, x.den); return { th, n: s.buoi.length, tien: s.thucNhan }; }) : null;
  const max = nam ? Math.max(1, ...nam.map(x => x.tien)) : 1;
  return `<div class="bao-cao" id="bao-cao">
    <div class="bc-dau"><img src="assets/logo.webp" alt=""><div><p class="bc-cn">${K.zh} · 教学</p><h2>Tổng kết dạy học · ${K.ten}</h2><p class="mo">${xong ? 'Gửi riêng Thầy Guangyu' : `Tạm tính tới hôm nay (${ngayNgan(homNay())})`}</p></div></div>
    <div class="bc-luoi">
      <div class="bc-o"><span>Buổi đã dạy</span><b>${d.k.buoi.length}</b><small>${d.gio.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giờ đứng lớp${d.nghi ? ` · ${d.nghi} buổi nghỉ` : ''}</small>${soSanhThang(d.k.buoi.length, t.k.buoi.length).replace('tháng trước', ky === 'nam' ? 'năm trước' : 'tháng trước')}</div>
      <div class="bc-o"><span>Tiền thực nhận</span><b>${tien(d.k.thucNhan)}</b><small>${d.k.tt.length} lần chuyển khoản</small>${soSanhThang(d.k.thucNhan, t.k.thucNhan).replace('tháng trước', ky === 'nam' ? 'năm trước' : 'tháng trước')}</div>
      <div class="bc-o"><span>Doanh thu đã dạy</span><b>${tien(d.k.doanhThu)}</b><small>trung bình ${tien(d.k.buoi.length ? d.k.doanhThu / d.k.buoi.length : 0)}/buổi</small></div>
      <div class="bc-o"><span>Khoá mới · gia hạn</span><b>${d.lopMoi} · ${d.giaHan}</b><small>${d.hv} học viên đã học${d.thuSo ? ` · đông nhất ${THU[d.thuDong]}` : ''}</small></div>
    </div>
    ${nam ? `<div class="tk2-nam">${nam.map(x => `<div class="tk2-cot" title="${x.n} buổi · ${tien(x.tien)}"><i style="height:${Math.round(x.tien / max * 100)}%"></i><small>T${Number(x.th.slice(5))}</small><em>${x.n}</em></div>`).join('')}</div><p class="mo nho giua">Cột = tiền thực nhận mỗi tháng · số = buổi dạy</p>` : ''}
    <div class="bc-hai">
      <div><h4>🏅 Lớp học nhiều nhất</h4>${d.topLop.length ? `<ol>${d.topLop.map(x => `<li>${chamMau(x.L)}<b>${esc(x.L ? (typeof tenLopIn === 'function' ? tenLopIn(x.L) : x.L.ten) : '')}</b><span>${x.n} buổi</span></li>`).join('')}</ol>` : '<p class="mo">Chưa có buổi dạy.</p>'}</div>
      <div><h4>📝 Học viên luyện tập</h4>
        ${d.baiNop != null ? `<p class="bc-tq"><b>${d.baiNop}</b> bài nộp trên web</p>` : ''}
        <p class="mo nho">${d.tuMoi} từ vào sổ ôn · ${d.tuThuoc} từ học viên đã thuộc</p>
        ${d.vang ? `<p class="mo nho">${d.vang} lượt vắng (lớp nhóm)</p>` : ''}</div>
    </div>
    <p class="bc-ky">光余汉语 · GUANGYU HANYU</p>
  </div>`;
}
function baoCaoCaNhan(ky, moc) {
  const K = kyKhoang(ky, moc), T = kyKhoang(ky, kyTruoc(ky, moc)), d = soLieuCaNhan(K.tu, K.den), t = soLieuCaNhan(T.tu, T.den);
  const xong = K.den < homNay(), cau = cauCuaNgay(xong ? K.den : homNay());
  const nam = ky === 'nam' ? thangTrongNam(moc).map(th => { const x = kyKhoang('thang', th); return { th, chi: (S.chi_tieu || []).filter(c => c.loai === 'chi' && c.ngay >= x.tu && c.ngay <= x.den).reduce((s, c) => s + c.so_tien, 0) }; }) : null;
  const max = nam ? Math.max(1, ...nam.map(x => x.chi)) : 1;
  const ss = (a, b) => soSanhThang(a, b).replace('tháng trước', ky === 'nam' ? 'năm trước' : 'tháng trước');
  return `<div class="bao-cao" id="bao-cao">
    <div class="bc-dau"><img src="assets/logo.webp" alt=""><div><p class="bc-cn">${K.zh} · 生活</p><h2>Tổng kết cá nhân · ${K.ten}</h2><p class="mo">${xong ? 'Của riêng Thầy' : `Tạm tính tới hôm nay (${ngayNgan(homNay())})`}</p></div></div>
    <div class="bc-luoi">
      <div class="bc-o"><span>Chi tiêu</span><b>${tien(d.tongChi)}</b><small>${d.dmTop[0] ? 'nhiều nhất: ' + esc(d.dmTop[0][0]) : 'chưa ghi khoản nào'}</small>${ss(d.tongChi, t.tongChi)}</div>
      <div class="bc-o"><span>Góp quỹ tiết kiệm</span><b>${tien(d.gop)}</b><small>${d.thu ? 'thu khác ' + tien(d.thu) : ''}</small>${ss(d.gop, t.gop)}</div>
      <div class="bc-o"><span>Thói quen tốt nhất</span><b>${d.tq[0] ? esc(d.tq[0].h.ten) : '—'}</b><small>${d.tq[0] ? `${d.tq[0].dat}/${d.soNgay} ngày (${d.tq[0].pt}%)` : ''}</small></div>
      <div class="bc-o"><span>Mục tiêu</span><b>${d.mtXong}/${d.mt}</b><small>mục tiêu đã đạt</small></div>
    </div>
    ${nam ? `<div class="tk2-nam">${nam.map(x => `<div class="tk2-cot" title="${tien(x.chi)}"><i style="height:${Math.round(x.chi / max * 100)}%"></i><small>T${Number(x.th.slice(5))}</small></div>`).join('')}</div><p class="mo nho giua">Chi tiêu từng tháng</p>` : ''}
    <div class="bc-hai">
      <div><h4>🔥 Thói quen</h4>${d.tq.length ? d.tq.slice(0, 5).map(x => `<p class="mo nho">${esc(x.h.ten)}: <b>${x.pt}%</b></p>`).join('') : '<p class="mo">Chưa có thói quen nào.</p>'}</div>
      <div><h4>💸 Chi nhiều nhất</h4>${d.dmTop.length ? d.dmTop.map(([k, v]) => `<p class="mo nho">${esc(k)}: <b>${tien(v)}</b></p>`).join('') : '<p class="mo">Chưa ghi chi tiêu.</p>'}</div>
    </div>
    <div class="bc-cau"><p class="cn-zh">${esc(cau.zh)}</p><p class="mo">${esc(cau.nghia)}</p></div>
    <p class="bc-ky">光余汉语 · GUANGYU HANYU</p>
  </div>`;
}

/* thay hộp tổng kết cũ */
moTongKet = function (th, loai) {
  TK2.ky = th && /^\d{4}$/.test(th) ? 'nam' : 'thang';
  TK2.moc = th || homNay().slice(0, 7); if (loai) TK2.loai = loai;
  TK_THANG = TK2.moc;
  const { nen } = moHop({
    tieuDe: 'Tổng kết', rong: true,
    noiDung: `<div class="nhom-nut giua"><nav class="phan-doan" data-tk2-loai>${[['day', 'Dạy học'], ['cn', 'Cá nhân']].map(([v, c]) => `<button data-v="${v}">${c}</button>`).join('')}</nav>
      <nav class="phan-doan" data-tk2-ky>${[['thang', 'Tháng'], ['nam', 'Năm']].map(([v, c]) => `<button data-v="${v}">${c}</button>`).join('')}</nav></div>
      <div class="nhom-nut giua bc-dieu-huong"><button class="nut-tron vien" data-tk="-1">${ICON.trai}</button><span id="tk-ten"></span><button class="nut-tron vien" data-tk="1">${ICON.phai}</button></div><div id="tk-than"></div>`,
    nut: [{ chu: '⤓ Lưu thành ảnh', trai: true, bam: async () => { TK_THANG = (TK2.loai === 'day' ? 'day-' : 'ca-nhan-') + TK2.moc; await luuAnhBaoCao(); return false; } }, { chu: 'Đóng', kieu: 'chinh', bam: () => { } }],
    khiMo: n => {
      const ve_ = () => {
        $$('[data-tk2-loai] button', n).forEach(b => b.classList.toggle('on', b.dataset.v === TK2.loai));
        $$('[data-tk2-ky] button', n).forEach(b => b.classList.toggle('on', b.dataset.v === TK2.ky));
        $('#tk-ten', n).textContent = kyKhoang(TK2.ky, TK2.moc).ten;
        $('#tk-than', n).innerHTML = TK2.loai === 'day' ? baoCaoDay(TK2.ky, TK2.moc) : baoCaoCaNhan(TK2.ky, TK2.moc);
      };
      $$('[data-tk2-loai] button', n).forEach(b => b.onclick = () => { TK2.loai = b.dataset.v; ve_(); });
      $$('[data-tk2-ky] button', n).forEach(b => b.onclick = () => { TK2.ky = b.dataset.v; TK2.moc = TK2.ky === 'nam' ? TK2.moc.slice(0, 4) : (TK2.moc.length === 4 ? (TK2.moc === homNay().slice(0, 4) ? homNay().slice(0, 7) : TK2.moc + '-12') : TK2.moc); ve_(); });
      $$('[data-tk]', n).forEach(b => b.onclick = () => {
        const st = Number(b.dataset.tk);
        if (TK2.ky === 'nam') TK2.moc = String(Number(TK2.moc) + st);
        else { const d = s2d(TK2.moc + '-01'); d.setMonth(d.getMonth() + st); TK2.moc = d2s(d).slice(0, 7); }
        ve_();
      });
      ve_();
    },
  });
  nen.querySelector('.hop').classList.add('hop-bc');
};
