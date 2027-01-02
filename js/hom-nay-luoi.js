/* =====================================================================
   hom-nay-luoi.js · (10.15) Bố cục máy tính kiểu mới
   · Thanh trên cùng (kính mờ, dính đầu trang): công tắc 🏮/🌿 + ô Tìm nhanh ⌘K
   · Trang Hôm nay bên Dạy học dạng lưới (bento) vừa 1 màn hình:
     dòng thời gian buổi hôm nay (vạch "Bây giờ", nút bài giảng / Zoom) · Cần làm · Tuần này ·
     Bài nộp mới · Lớp sắp hết khoá · Việc cần làm · dải nối sang bên Cá nhân
   Tắt bố cục lưới: Cài đặt → Giao diện → bỏ tick "Trang Hôm nay dạng lưới".
   ===================================================================== */
const mayTinh = () => window.innerWidth > 1100;
const dungLuoi = () => mayTinh() && (typeof BEN === 'undefined' || BEN === 'day') && (typeof GD === 'undefined' || GD.luoi !== false);

/* ---------- thanh trên cùng ---------- */
function thanhTren() {
  if (window.innerWidth <= 760 || typeof BEN === 'undefined') return '';
  return `<div class="thanh-tren"><div class="tt-ben">${['day', 'ca'].map(b => `<button type="button" data-act="doi-ben" data-ben="${b}" class="${BEN === b ? 'on' : ''}">${BEN_TEN[b][0]} ${BEN_TEN[b][1]}</button>`).join('')}</div>
    <button type="button" class="tt-tim" data-act="tim-nhanh"><span>🔍 Tìm học viên, lớp, thao tác…</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'} K</kbd></button></div>`;
}

/* ---------- tiện ích ---------- */
const phutCua = g => { if (!g) return null; const [h, m] = String(g).split(':').map(Number); return h * 60 + (m || 0); };
const chuDau = t => String(t || '?').trim().split(/\s+/).slice(-2).map(x => x[0]).join('').toUpperCase().slice(0, 2);
const mauHV = t => { const ds = ['#7C2C20', '#4F6B4A', '#3F6E8C', '#A0703A', '#7A4E6E', '#2F5D62', '#9A5B3C', '#56707A']; let s = 0; for (const c of String(t || '')) s = (s * 31 + c.charCodeAt(0)) >>> 0; return ds[s % ds.length]; };
const zoomCua = L => { try { return (typeof congCD === 'function' ? (congCD()[L.id] || {}).zoom : '') || ''; } catch (e) { return ''; } };
const oTrongNho = t => `<p class="mo nho lu-trong">${t}</p>`;

/* cuộn khung "Hôm nay" tới buổi sắp tới (buổi đã xong vẫn ở trên, kéo lên là thấy) */
function cuonToiBuoiSap() {
  const c = document.querySelector('.lu-dt .lu-cuon'); if (!c) return;
  const m = c.querySelector('.dt-dong.toi') || c.querySelector('.dt-bay-gio'); if (!m) return;
  const lech = m.getBoundingClientRect().top - c.getBoundingClientRect().top + c.scrollTop - (m.classList.contains('toi') ? 44 : 6);
  c.scrollTop = Math.max(0, lech);
}
/* ---------- dòng thời gian buổi hôm nay ---------- */
function khoiDongThoiGian() {
  const hn = homNay(), bs = S.buoi_hoc.filter(b => b.ngay === hn && b.trang_thai !== 'huy').sort(soBuoi);
  const d = new Date(), bayGio = d.getHours() * 60 + d.getMinutes();
  let ds = bs, tieuDe = 'Hôm nay', ngayKhac = null;
  if (!bs.length) { const sau = S.buoi_hoc.filter(b => b.ngay > hn && b.trang_thai === 'du_kien').sort(soBuoi); if (sau.length) { ngayKhac = sau[0].ngay; ds = sau.filter(b => b.ngay === ngayKhac); tieuDe = ngayKhac === congNgay(hn, 1) ? 'Ngày mai' : `${THU[s2d(ngayKhac).getDay()]} ${ngayNgan(ngayKhac)}`; } }
  const toi = !ngayKhac && ds.find(b => b.trang_thai === 'du_kien' && (phutCua(b.gio_bat_dau) ?? 0) + (b.thoi_luong_phut || 90) > bayGio);
  let daChen = !!ngayKhac;
  const vach = `<div class="dt-bay-gio"><span>Bây giờ ${pad(d.getHours())}:${pad(d.getMinutes())}</span></div>`;
  const dong = ds.map(b => {
    const L = lopTheoId(b.lop_id), k = khoaTheoId(b.khoa_id), t = k ? tk(k) : null, p = phutCua(b.gio_bat_dau);
    let truoc = ''; if (!daChen && p != null && p > bayGio) { truoc = vach; daChen = true; }
    const link = b.link_bai || (typeof linkBaiGiang === 'function' ? linkBaiGiang(L) : ''), zoom = L ? zoomCua(L) : '';
    const baiTruoc = !b.noi_dung ? S.buoi_hoc.filter(x => x.lop_id === b.lop_id && x.trang_thai === 'da_day' && soBuoi(x, b) < 0).sort(soBuoi).pop() : null;
    const la = b === toi ? 'toi' : b.trang_thai === 'da_day' ? 'xong' : b.trang_thai === 'nghi' ? 'nghi' : '';
    return `${truoc}<div class="dt-dong ${la}"><div class="dt-gio">${(b.gio_bat_dau || '—').slice(0, 5)}</div><div class="dt-cot">
      <div class="dt-the" style="--c:${esc(L ? L.mau || '#56707A' : '#56707A')}">
        <div class="dt-dau"><b>${L ? tenLop(L) : '—'}</b>${b.trang_thai !== 'du_kien' ? the(TRANG_THAI[b.trang_thai].chu, 'st-' + b.trang_thai) : ''}</div>
        <small>${[k ? (b.trang_thai === 'nghi' || !thuTuBuoi(b) ? k.ma : (() => { const tt = String(thuTuBuoi(b)); return `buổi ${tt.includes('/') ? tt : tt + '/' + (t ? luongNgan(t, t.tong) : k.so_buoi)} · ${k.ma}`; })()) : '', thoiLuongChu(b.thoi_luong_phut || (k && k.thoi_luong_phut) || 90)].filter(Boolean).join(' · ')}</small>
        ${b.noi_dung ? `<p>${esc(b.noi_dung)}</p>` : baiTruoc && baiTruoc.noi_dung ? `<p class="mo">Bài trước: ${esc(baiTruoc.noi_dung)}</p>` : ''}
        ${b.trang_thai === 'du_kien' && !ngayKhac ? `<div class="dt-nut">${link ? `<a class="nut nho" href="${esc(link)}" target="_blank" rel="noopener">📖 Bài giảng</a>` : ''}${L ? `<button class="nut nho${typeof daGui === 'function' && daGui()[`3.1:b${b.id}`] ? ' da-chep' : ''}" data-act="copy-zoom" data-lop="${L.id}" data-b="${b.id}" data-url="${esc(zoom)}" title="Chép tin gửi link Zoom cho lớp">📋 ${typeof daGui === 'function' && daGui()[`3.1:b${b.id}`] ? 'Đã chép tin Zoom' : 'Tin Zoom'}</button>` : ''}${typeof nutSachBuoi === 'function' ? nutSachBuoi(L, b) : ''}<button class="nut nho chinh" data-act="mo-buoi" data-id="${b.id}" data-dat="da_day">Đã dạy</button><button class="nut nho" data-act="mo-buoi" data-id="${b.id}" data-dat="nghi">Nghỉ</button></div>` : ''}
      </div></div></div>`;
  }).join('') + (!daChen && ds.length ? vach : '');
  const rHn = gioRiengNgay(hn).slice().sort((a, b) => a.tu < b.tu ? -1 : 1);
  const riengHn = rHn.length ? `<p class="mo nho" style="margin:8px 0 4px">Lịch riêng hôm nay</p>` + rHn.map(r => `<div class="dt-dong"><div class="dt-gio">${r.tu}</div><div class="dt-cot"><div class="dt-the dt-rieng" style="--c:#8FA3A6" data-act="gr-mo" data-id="${r.id}" data-ngay="${hn}"><div class="dt-dau"><b>🔒 ${esc(r.ghi || 'Việc riêng')}</b></div><small>đến ${r.den}</small></div></div></div>`).join('') : '';
  setTimeout(cuonToiBuoiSap, 0);
  return `<section class="the-giay lu-o lu-dt"><div class="dau-muc"><h2>${tieuDe} <small class="zh-nho">今日课程</small></h2><a href="#/lich">Mở lịch →</a></div>
    <div class="lu-cuon">${ds.length ? (ngayKhac ? `<p class="mo nho">Hôm nay không có buổi dạy · buổi tiếp theo:</p>` : '') + dong : oTrongNho('Chưa có buổi nào sắp tới. <button class="lien-ket" data-act="them-buoi" data-ngay="' + hn + '">＋ Đặt buổi</button>')}${riengHn}</div></section>`;
}

/* ---------- tuần này ---------- */
function khoiTuanNay() {
  const hn = homNay(), dau = dauTuan(hn), ngay = [0, 1, 2, 3, 4, 5, 6].map(i => congNgay(dau, i));
  const cua = n => S.buoi_hoc.filter(b => b.ngay === n && b.trang_thai !== 'huy' && b.trang_thai !== 'nghi').sort(soBuoi);
  const mai = congNgay(hn, 1), bm = cua(mai), sau = S.buoi_hoc.filter(b => b.ngay > mai && b.trang_thai === 'du_kien').sort(soBuoi), nSau = sau.length ? sau[0].ngay : null;
  const dongNgay = (nhan, bs) => `<div class="tn-dong"><b>${nhan}</b><span>${bs.length ? bs.map(b => { const L = lopTheoId(b.lop_id); return `${(b.gio_bat_dau || '').slice(0, 5)} ${L ? esc(L.ten) : ''}`; }).join(' · ') : 'không có buổi'}</span></div>`;
  return `<section class="the-giay lu-o"><div class="dau-muc"><h2>Tuần này <small class="zh-nho">本周</small></h2><a href="#/lich">Lịch →</a></div>
    <div class="tn-tuan">${ngay.map(n => { const bs = cua(n); return `<a href="#/lich" class="${n === hn ? 'nay' : n < hn ? 'qua' : ''}"><small>${THU_NGAN[s2d(n).getDay()]}</small><b>${Number(n.slice(8))}</b><i>${bs.slice(0, 4).map(b => { const L = lopTheoId(b.lop_id); return `<u style="--c:${esc(L ? L.mau || '#56707A' : '#56707A')}"></u>`; }).join('')}</i></a>`; }).join('')}</div>
    ${dongNgay(`Mai (${THU_NGAN[s2d(mai).getDay()]})`, bm)}${nSau ? dongNgay(`${THU_NGAN[s2d(nSau).getDay()]} ${ngayNgan(nSau)}`, S.buoi_hoc.filter(b => b.ngay === nSau && b.trang_thai === 'du_kien').sort(soBuoi)) : ''}
    ${khoiSapHet()}</section>`;
}

/* ---------- lớp sắp hết khoá ---------- */
function khoiSapHet() {
  const ds = S.lop.filter(L => L.dang_hoat_dong !== false).map(L => ({ L, tt: tinhTrangLop(L) })).filter(x => ['sap_het', 'het'].includes(x.tt.ma));
  if (!ds.length) return '';
  return `<h3 class="lu-phu">Sắp hết khoá <small class="zh-nho">续费</small></h3>${ds.slice(0, 4).map(({ L, tt }) => { const k = khoaHienTai(L.id), ke = k && typeof khoaKe === 'function' ? khoaKe(k) : null;
    return `<div class="lu-hang"><span class="lu-av" style="background:${esc(L.mau || mauHV(L.ten))}">${esc(chuDau(L.ten))}</span><span class="lu-chu"><b>${tenLop(L)}</b><small>${esc(tt.chu)}${ke ? ` · ${ke.ma} đã tạo${tk(ke).conNo <= 0 ? ' · đã đóng ✓' : ''}` : ''}</small></span>${ke ? '' : `<button class="nut nho" data-act="gia-han" data-lop="${L.id}">Gia hạn</button>`}</div>`; }).join('')}`;
}

/* ---------- bài nộp mới ---------- */
function khoiBaiNopMoi() {
  const coDs = typeof BN !== 'undefined' && Array.isArray(BN.ds);
  const ds = coDs ? BN.ds.filter(x => !x.thay).slice().sort((a, b) => bnThoiGian(b) - bnThoiGian(a)).slice(0, 5) : [];
  const chua = coDs && typeof bnChuaXem === 'function' ? bnChuaXem().length : Number(localStorage.getItem('gyq_bn_chua') || 0);
  return `<section class="the-giay lu-o"><div class="dau-muc"><h2>Bài nộp mới <small class="zh-nho">作业</small>${chua ? `<span class="dem-nho">${chua} chưa xem</span>` : ''}</h2><a href="#/bai-nop">Xem tất cả →</a></div>
    <div class="lu-cuon">${!coDs ? oTrongNho('Đang tải bài nộp…') : !ds.length ? oTrongNho('Chưa có bài nộp nào.') : ds.map(x => {
      const ten = x.hv ? (x.hv.ten_goi || x.hv.ho_ten) : x.ten, xem = typeof bnXem === 'function' && bnXem()[x.key];
      return `<a class="lu-hang ${xem ? '' : 'moi'}" href="#/bai-nop"><span class="lu-av" style="background:${mauHV(ten)}">${esc(chuDau(ten))}</span><span class="lu-chu"><b>${esc(ten || '—')}</b><small>${esc(typeof bnSach === 'function' ? bnSach(x) || '' : '')} · ${esc(String(x.bai || '').split('·')[0].trim().slice(0, 34))}${(x.ghiAm || []).length ? ` · 🎙 ${x.ghiAm.length}` : ''}${typeof bnNx === 'function' && bnNx(x) ? ' · ✍' : ''}</small></span><em>${esc(x.diem || '')}</em></a>`; }).join('')}</div></section>`;
}

/* ---------- trang Hôm nay dạng lưới ---------- */
function vHomNayLuoi() {
  const hn = homNay(), d = new Date(), bn = S.buoi_hoc.filter(b => b.ngay === hn && b.trang_thai !== 'huy' && b.trang_thai !== 'nghi');
  let al = ''; try { al = `☾ ${AL.chu(hn)}`; } catch (e) { }
  const cl = typeof khoiCanLam === 'function' ? khoiCanLam() : '';
  return `<header class="dau-trang lu-dau"><div><h1>${loiChao().chu} <span class="chao-zh">${loiChao().zh}</span></h1><p class="mat-tren">${THU[d.getDay()]}, ${ngayVN(hn)} · ${al}${ngayOff(hn) ? ` · 🏮 Off: ${esc(ngayOff(hn).ten)}` : ''} · ${bn.length} buổi dạy hôm nay</p></div>
    <div class="nhom-nut"><button class="nut" data-act="them-viec">＋ Việc</button><button class="nut chinh" data-act="them-buoi" data-ngay="${hn}">＋ Đặt buổi học</button></div></header>
  <div class="luoi-hn">
    <div class="lu-a">${khoiDongThoiGian()}</div>
    <div class="lu-b">${cl || `<section class="the-giay lu-o"><div class="dau-muc"><h2>Cần làm <small class="zh-nho">待办</small></h2></div>${oTrongNho('Không còn việc nào cần làm ✓')}</section>`}</div>
    <div class="lu-c">${khoiTuanNay()}</div>
    <div class="lu-d">${khoiBaiNopMoi()}</div>
    <div class="lu-e">${khoiViecHomNay()}</div>
  </div>
  ${khoiOSoHomNay()}
  ${typeof khoiNoiBen === 'function' ? khoiNoiBen() : ''}
  <div class="hn-cuoi"><button class="nut nho" data-act="luoi-tat" title="Về bố cục cũ (sắp xếp được từng khối)">↺ Dùng bố cục cũ</button></div>`;
}

HD_THEM.push({
  /* 1 chạm: chép nguyên tin "Gửi link Zoom đầu buổi" (mẫu 3.1, đã điền xưng hô + link của lớp) và tắt nhắc gửi Zoom của buổi này */
  'copy-zoom': el => {
    const L = lopTheoId(Number(el.dataset.lop)), T = typeof tinTheoId === 'function' ? tinTheoId('3.1') : null;
    let txt = el.dataset.url;
    if (L && T) { try { txt = T.f(ctxNguoiMoi(T, ctxTin(L, null))); if (typeof ndThay === 'function') txt = ndThay(txt); } catch (e) { } }
    const ds = L && typeof hvCuaLop === 'function' ? hvCuaLop(L.id) : [], sdt = ds.length === 1 ? String(ds[0].sdt || '').replace(/\D/g, '').replace(/^84/, '0') : '';
    chepNgay(txt);
    if (sdt && !laMayTinh()) window.open('https://zalo.me/' + sdt, '_blank'); else if (typeof moAppZalo === 'function') moAppZalo();
    toast(sdt && !laMayTinh() ? 'Đã chép tin Zoom ✓ – Zalo đang mở khung chat, dán rồi gửi' : 'Đã chép tin Zoom ✓ – Zalo đang mở, vào nhóm lớp dán (⌘V) rồi gửi');
    if (el.dataset.b && typeof danhDauGui === 'function') danhDauGui(`3.1:b${el.dataset.b}`).then(() => ve());
  },
  'luoi-tat': () => { GD.luoi = false; luuGD(); ve(); toast('Đã về bố cục cũ · bật lại trong Giao diện'); },
});
