/* =========================================================
   SỔ TUẦN (bản 7.6) – kiểu xem mặc định của Lịch dạy
   7 ô ngày như trang sổ kế hoạch tuần: chỉ hiện tên lớp + màu lớp.
   Bấm tên lớp → mở chi tiết (giờ, thời lượng, bài) ngay trong ô.
   Bấm vào thứ/ngày → bảng đặt buổi học cho ngày đó.
   Trang trí theo style giao diện (data-style trên .so-tuan; hiện có 'co-phong').
   ========================================================= */
const SO_HOA = [   // hoạ tiết góc ô, đổi lần lượt
  c => `<path d="M4 46 C14 36 22 30 40 26" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M22 34 C24 26 30 22 34 20" stroke="${c}" stroke-width="1.1" fill="none"/>${[[40, 26], [33, 20], [16, 38]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="2.6" ry="4.2" cy="-3.6" transform="rotate(${a})" fill="var(--so-hoa)"/>`).join('')}<circle r="1.4" fill="${c}"/></g>`).join('')}`,
  c => `<path d="M30 48 V18" stroke="${c}" stroke-width="1.5"/><path d="M30 36 C20 34 16 28 15 22 C22 24 27 28 30 34 M30 30 C38 28 42 22 43 16 C36 18 32 22 30 28" fill="var(--so-la)" stroke="${c}" stroke-width=".8"/><path d="M24 16 C24 6 36 6 36 16 C36 22 24 22 24 16Z" fill="var(--so-hoa)"/>`,
  c => `${[[14, 34], [28, 24], [40, 36]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="3" ry="5" cy="-4" transform="rotate(${a})" fill="var(--so-hoa)"/>`).join('')}<circle r="1.6" fill="${c}"/></g>`).join('')}<path d="M14 40 q8 6 14 0 M28 30 q6 10 12 8" stroke="${c}" stroke-width="1" fill="none"/>`,
];
function lichSoTuan() {
  const a = dauTuan(LICH.moc), hn = homNay(), ngay = [...Array(7)].map((_, i) => congNgay(a, i));
  let tongBuoi = 0, tongPhut = 0;
  const o = ngay.map((n, i) => {
    const d = s2d(n), off = typeof ngayOff === 'function' ? ngayOff(n) : null, bs = buoiNgay(n), vs = viecNgay(n);
    bs.filter(b => b.trang_thai !== 'nghi' && b.trang_thai !== 'huy').forEach(b => { tongBuoi++; tongPhut += Number(b.thoi_luong_phut) || 0; });
    return `<article class="so-o ${n === hn ? 'nay' : ''} ${n < hn ? 'qua' : ''} ${off ? 'off' : ''}">${khungSo(i)}
      <button class="so-dau" data-act="them-buoi" data-ngay="${n}" data-lop="${LICH.loc || ''}" title="Đặt buổi học ngày ${ngayNgan(n)}">
        <span class="so-so">${d.getDate()}</span><span class="so-thu">${THU[d.getDay()]}</span><span class="so-cong" aria-hidden="true">＋</span></button>
      <div class="so-vach" aria-hidden="true"><i></i><svg viewBox="0 0 12 12"><g transform="translate(6 6)">${[0, 72, 144, 216, 288].map(x => `<ellipse rx="1.8" ry="3" cy="-2.4" transform="rotate(${x})" fill="var(--so-hoa)"/>`).join('')}<circle r="1.1" fill="var(--nhan)"/></g></svg><i></i></div>
      ${off ? `<p class="so-off">🏮 ${esc(off.ten)}</p>` : ''}
      <ul class="so-ds">${bs.map(b => { const L = lopTheoId(b.lop_id); const kt = b.gio_bat_dau ? (() => { const m = gio2phut(b.gio_bat_dau) + (Number(b.thoi_luong_phut) || 90); return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`; })() : '';
        return `<li class="so-buoi st-${b.trang_thai}" style="--mau:${esc(L ? L.mau : '#56707A')};--chu:${mauChu(L ? L.mau : '')}">
          <button class="so-ten" data-act="so-xem" aria-expanded="false"><i></i>${esc(L ? L.ten : 'Buổi học')}${b.trang_thai === 'nghi' ? ' · nghỉ' : b.trang_thai === 'da_day' ? ' ✓' : ''}</button>
          <div class="so-ct"><b>${b.gio_bat_dau ? `${b.gio_bat_dau.slice(0, 5)} – ${kt}` : 'Chưa đặt giờ'}</b><span>${thoiLuongChu(b.thoi_luong_phut)} · ${TRANG_THAI[b.trang_thai].chu}</span>${b.noi_dung ? `<span>${esc(b.noi_dung)}</span>` : ''}
            <span class="so-ct-nut">${b.trang_thai === 'du_kien' ? `<button class="nut nho chinh" data-act="mo-buoi" data-id="${b.id}" data-dat="da_day">Đã dạy</button>` : ''}<button class="nut nho" data-act="mo-buoi" data-id="${b.id}">Mở / sửa</button></span></div></li>`; }).join('')}
        ${vs.map(c => `<li class="so-viec" data-act="sua-viec" data-id="${c.id}">! ${esc(c.tieu_de)}</li>`).join('')}${riengHien(n).map(r => `<li class="so-rieng" data-act="gr-mo" data-id="${r.id}" data-ngay="${n}">🔒 ${esc(r.ghi || 'Việc riêng')}<small>${r.tu} – ${r.den}</small></li>`).join('')}</ul>
      <svg class="so-goc" viewBox="0 0 50 50" aria-hidden="true">${SO_HOA[i % SO_HOA.length]('var(--so-net)')}</svg>
    </article>`;
  });
  const lop = [...new Set(ngay.flatMap(n => buoiNgay(n).map(b => b.lop_id)))].map(lopTheoId).filter(Boolean);
  return `<div class="so-tuan">
    ${o.join('')}
    <article class="so-o so-tong">${khungSo(7)}<div class="so-dau tinh"><span class="so-thu">Tuần này</span></div>
      <div class="so-vach" aria-hidden="true"><i></i><i></i></div>
      <p class="so-tong-so"><b>${tongBuoi}</b> buổi · <b>${gioNgan(tongPhut)}</b></p>
      ${lop.length ? `<ul class="so-chu">${lop.map(L => `<li style="--mau:${esc(L.mau)}"><i></i>${esc(L.ten)}</li>`).join('')}</ul>` : '<p class="mo nho">Tuần này chưa có buổi nào.</p>'}
      <p class="mo nho so-meo">Bấm tên lớp để xem giờ · bấm vào thứ để đặt buổi.</p>
    </article>
  </div>`;
}
const HD_SO = {
  'so-xem': el => { const li = el.closest('.so-buoi'), mo = !li.classList.contains('mo'); $$('.so-buoi.mo').forEach(x => { x.classList.remove('mo'); x.querySelector('.so-ten').setAttribute('aria-expanded', 'false'); }); li.classList.toggle('mo', mo); el.setAttribute('aria-expanded', mo); },
};

/* ---------- vuốt từ mép trái để mở menu (điện thoại) ---------- */
(() => {
  let x0 = null, y0 = 0, dong = false;
  const hep = () => window.matchMedia('(max-width: 760px)').matches;
  document.addEventListener('touchstart', e => {
    if (!hep() || e.touches.length !== 1) return; const t = e.touches[0], mo = document.body.classList.contains('menu-mo');
    if (!mo && t.clientX <= 28) { x0 = t.clientX; y0 = t.clientY; dong = false; }
    else if (mo) { x0 = t.clientX; y0 = t.clientY; dong = true; }
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (x0 == null) return; const t = e.touches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0);
    if (dy > 40 && dy > Math.abs(dx)) { x0 = null; return; }
    if (!dong && dx > 45) { document.body.classList.add('menu-mo'); x0 = null; }
    else if (dong && dx < -50) { document.body.classList.remove('menu-mo'); x0 = null; }
  }, { passive: true });
  document.addEventListener('touchend', () => { x0 = null; }, { passive: true });
})();
/* =========================================================
   KHUNG Ô SỔ TUẦN (bản 9.1) – mỗi ô ngày một kiểu khung, đổi theo style
   · Cổ phong / Đôn Hoàng: khung hồi văn (回纹) nét son, góc vẽ riêng nên ô cao thấp không méo
   · Pastel: viền lượn sóng / nét đứt + hình vẽ tay nhỏ (đèn lồng, hoa mai, sách 中, ấm trà…)
   · Hiện đại: giữ khung trơn
   ========================================================= */
const KH_HOI = [ // o: vị trí nét viền (px), doi: viền đôi, d: nét góc trên-trái, m: hoạ tiết giữa cạnh
  { o: .7, d: 'M28 .7H13V6.5H6.5V13H.7V28', them: '<rect x="2.3" y="2.3" width="2.6" height="2.6" fill="currentColor" stroke="none"/>', m: 'vuong' },
  { o: 3.5, d: 'M28 3.5H3.5V28M.7 .7h7.6v7.6H.7z' },
  { o: .7, doi: 1, d: 'M28 .7H15V6H6V15H.7V28M28 4.5H18.8V9.8H9.8V18.8H4.5V28' },
  { o: .7, d: 'M28 .7H9.5Q9.5 9.5 .7 9.5V28', m: 'cham' },
  { o: .7, doi: 1, d: 'M28 .7H.7V28M28 4.5H4.5V28M8.5 19V8.5H19V14H13.5' },
  { o: 6, d: 'M28 6H12V.7H.7V12H6V28' },
];
const NET = 'fill="none" stroke="#5B4A55" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"';
const hoa5 = (x, y, r, mau) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="${r * .55}" ry="${r}" cy="${-r * .8}" transform="rotate(${a})" fill="${mau}" stroke="#5B4A55" stroke-width=".7"/>`).join('')}<circle r="${r * .45}" fill="#E9C96A"/></g>`;
const DOODLE = {
  den: `<path d="M22 3v5" ${NET}/><rect x="16" y="7" width="12" height="3.5" rx="1.2" fill="#E9C96A" ${NET}/><ellipse cx="22" cy="20" rx="11" ry="9.5" fill="#F4A3A3" ${NET}/><path d="M16 12.5c-2.5 4.5-2.5 10.5 0 15M28 12.5c2.5 4.5 2.5 10.5 0 15M22 10.5v19" fill="none" stroke="#5B4A55" stroke-width=".9" opacity=".55"/><rect x="17" y="28.5" width="10" height="3.5" rx="1.2" fill="#E9C96A" ${NET}/><path d="M22 32v7M19.5 41.5l2.5-2.5 2.5 2.5" ${NET}/>`,
  mai: `<path d="M3 41C12 33 21 27 39 22M19 31c2-5 6-9 11-12" fill="none" stroke="#8A6A5A" stroke-width="1.7" stroke-linecap="round"/>${hoa5(37, 21, 4, '#F6B6C8')}${hoa5(29, 17, 3.3, '#FAD1DC')}${hoa5(12, 34, 3.6, '#F6B6C8')}<circle cx="22" cy="27" r="1.6" fill="#E98FA5"/>`,
  sach: `<g transform="rotate(-6 22 24)"><path d="M3 13l19 4 19-4v19l-19 4-19-4z" fill="#fff" ${NET}/><path d="M22 17v19" ${NET}/><path d="M6 15.5v18l16 3.4M38 15.5v18L22 36.9" fill="none" stroke="#9FB7E8" stroke-width="1.6"/><text x="12.5" y="29" font-size="10" font-weight="700" fill="#D9576B" font-family="'Noto Serif SC',serif" text-anchor="middle">中</text><path d="M25.5 22h11M25.5 25.5h11M25.5 29h8" stroke="#B9AFC0" stroke-width="1.1" stroke-linecap="round"/></g>`,
  but: `<path d="M31 4l8.5 8.5-17 17-8.5-8.5z" fill="#C9A27A" ${NET}/><path d="M28 7l8.5 8.5" stroke="#5B4A55" stroke-width=".9" opacity=".5"/><path d="M14 21l8.5 8.5c-4 6-10 9.5-17.5 10.5 1-7.5 4.5-13.5 9-19z" fill="#3E3640" ${NET}/><circle cx="34" cy="36" r="2.3" fill="#3E3640" opacity=".75"/><circle cx="39" cy="31" r="1.2" fill="#3E3640" opacity=".55"/>`,
  tra: `<path d="M33 25c5-1 7-5 7.5-10" fill="none" stroke="#5B4A55" stroke-width="3.2" stroke-linecap="round"/><path d="M33 25c5-1 7-5 7.5-10" fill="none" stroke="#9FC7B8" stroke-width="1.6" stroke-linecap="round"/><path d="M10 22c-6 1-6.5 9.5 0 10.5" fill="none" stroke="#5B4A55" stroke-width="1.6"/><ellipse cx="21" cy="27" rx="12.5" ry="9.5" fill="#9FC7B8" ${NET}/><ellipse cx="21" cy="17.5" rx="6.5" ry="2.4" fill="#F6E7C8" ${NET}/><circle cx="21" cy="14" r="1.8" fill="#F4A3A3" ${NET}/><path d="M13 27c3 2.5 13 2.5 16 0" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8" stroke-linecap="round"/><path d="M28 8c1-2 3-2 2-5M24 9c1-2 2.5-2 1.5-4.5" fill="none" stroke="#B9AFC0" stroke-width="1" stroke-linecap="round"/>`,
  may: `<path d="M9 33c-5.5 0-6.5-8 .5-8.5C10 18 18 15.5 22 19.5c2-6 13-6 13.5 2 6 0 6.5 10.5-1 11.5z" fill="#DCE8F8" ${NET}/><path d="M12 28c2 1.5 5 1.5 7 0" fill="none" stroke="#9FB7E8" stroke-width="1.1" stroke-linecap="round"/>`,
  trang: `<path d="M27 6a15 15 0 1 0 12 24A12 12 0 1 1 27 6z" fill="#A9BDEB" ${NET}/><path d="M37 8l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="#F3D27A"/><circle cx="31" cy="20" r="1.1" fill="#fff" opacity=".8"/>`,
  ca: `<path d="M5 24c7-10 17-12 25-5 3 2.5 5.5 2 8.5-2-.8 4.5-.5 9 .5 13.5-3-3.5-6-4.5-9-2.5-8 7-18 6-25-4z" fill="#F6B48A" ${NET}/><path d="M17 15.5c1.5-3 5-4 7-2.5M16 32c2 3 5 3.5 7 2" fill="none" stroke="#5B4A55" stroke-width="1.1"/><circle cx="11" cy="22" r="1.3" fill="#3E3640"/><circle cx="20" cy="21" r="2.4" fill="#fff" opacity=".85"/><circle cx="25" cy="26" r="1.7" fill="#fff" opacity=".85"/><path d="M33 7c1.5 1 1.5 3 0 4M38 10c1 .7 1 2 0 2.8" fill="none" stroke="#9FB7E8" stroke-width="1.1" stroke-linecap="round"/>`,
  truc: `<path d="M15 42V6M26 42V14" fill="none" stroke="#7FA36E" stroke-width="2.6" stroke-linecap="round"/><path d="M13.5 17h3M13.5 29h3M24.5 25h3M24.5 35h3" stroke="#5B7A4E" stroke-width="1.2"/><path d="M15 12c6-4 12-4 17-1-6 3-11 3-17 1zM26 21c-7-3-13-2-18 2 7 2 12 1 18-2zM26 30c5-4 10-5 15-3-5 4-10 5-15 3z" fill="#A9C99A" ${NET}/>`,
  no: `<path d="M22 22c-6-9-17-9-17-2s11 7 17 2zM22 22c6-9 17-9 17-2s-11 7-17 2z" fill="#F7B8C8" ${NET}/><path d="M20 23l-6 15 4-1.5 2.5 3.5 1.5-15M24 23l6 15-4-1.5-2.5 3.5-1.5-15" fill="#F7B8C8" ${NET}/><circle cx="22" cy="22" r="3.2" fill="#F29CB3" ${NET}/>`,
};
const KH_PASTEL = [ // [viền, màu, hình trái-dưới, hình phải-dưới]
  ['song', '#B49AD8', 'den', 'mai'], ['dut', '#8C7FB0', 'sach', 'truc'], ['vach', '#F2A7BA', 'tra', 'no'],
  ['song', '#9FB7E8', 'may', 'ca'], ['song', '#F2A7BA', 'but', 'mai'], ['dut', '#6E6A7E', 'truc', 'den'], ['vach', '#A9C99A', 'ca', 'sach'], ['song', '#C3A6E6', 'may', 'trang'],
];
const sao4 = (x, y, r, m) => `<path transform="translate(${x} ${y})" d="M0 ${-r}Q${r * .18} ${-r * .18} ${r} 0Q${r * .18} ${r * .18} 0 ${r}Q${-r * .18} ${r * .18} ${-r} 0Q${-r * .18} ${-r * .18} 0 ${-r}z" fill="${m}"/>`;
function khungSo(i) {
  const st = (typeof GD !== 'undefined' && GD.style) || 'co-phong';
  if (st === 'co-phong' || st === 'don-hoang') {
    const k = KH_HOI[i % KH_HOI.length], goc = c => `<svg class="kh-g ${c}" viewBox="0 0 28 28"><path d="${k.d}"/>${k.them || ''}</svg>`;
    return `<span class="kh${k.doi ? ' doi' : ''}" style="--o:${k.o}px" aria-hidden="true"><i class="t"></i><i class="b"></i><i class="l"></i><i class="r"></i>${goc('tl')}${goc('tr')}${goc('bl')}${goc('br')}${k.m ? `<b class="m ${k.m} m1"></b><b class="m ${k.m} m2"></b><b class="m ${k.m} m3"></b><b class="m ${k.m} m4"></b>` : ''}</span>`;
  }
  if (st === 'pastel') {
    const [vien, mau, a, b] = KH_PASTEL[i % KH_PASTEL.length];
    return `<span class="khp ${vien}" style="--kp:${mau}" aria-hidden="true">
      <svg class="kp-s" viewBox="0 0 100 100" preserveAspectRatio="none">${sao4(5, 30, 2.2, mau)}${sao4(95, 22, 1.8, mau)}${sao4(94, 58, 2.4, mau)}</svg>
      <i class="kp-c c1"></i><i class="kp-c c2"></i><i class="kp-c c3"></i>
      <svg class="kp-h bl" viewBox="0 0 44 44">${DOODLE[a]}</svg><svg class="kp-h br" viewBox="0 0 44 44">${DOODLE[b]}</svg></span>`;
  }
  return '';
}
