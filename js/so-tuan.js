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
    return `<article class="so-o ${n === hn ? 'nay' : ''} ${n < hn ? 'qua' : ''} ${off ? 'off' : ''}">
      <button class="so-dau" data-act="them-buoi" data-ngay="${n}" data-lop="${LICH.loc || ''}" title="Đặt buổi học ngày ${ngayNgan(n)}">
        <span class="so-so">${d.getDate()}</span><span class="so-thu">${THU[d.getDay()]}</span><span class="so-cong" aria-hidden="true">＋</span></button>
      <div class="so-vach" aria-hidden="true"><i></i><svg viewBox="0 0 12 12"><g transform="translate(6 6)">${[0, 72, 144, 216, 288].map(x => `<ellipse rx="1.8" ry="3" cy="-2.4" transform="rotate(${x})" fill="var(--so-hoa)"/>`).join('')}<circle r="1.1" fill="var(--nhan)"/></g></svg><i></i></div>
      ${off ? `<p class="so-off">🏮 ${esc(off.ten)}</p>` : ''}
      <ul class="so-ds">${bs.map(b => { const L = lopTheoId(b.lop_id); const kt = b.gio_bat_dau ? (() => { const m = gio2phut(b.gio_bat_dau) + (Number(b.thoi_luong_phut) || 90); return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`; })() : '';
        return `<li class="so-buoi st-${b.trang_thai}" style="--mau:${esc(L ? L.mau : '#56707A')};--chu:${mauChu(L ? L.mau : '')}">
          <button class="so-ten" data-act="so-xem" aria-expanded="false"><i></i>${esc(L ? L.ten : 'Buổi học')}${b.trang_thai === 'nghi' ? ' · nghỉ' : b.trang_thai === 'da_day' ? ' ✓' : ''}</button>
          <div class="so-ct"><b>${b.gio_bat_dau ? `${b.gio_bat_dau.slice(0, 5)} – ${kt}` : 'Chưa đặt giờ'}</b><span>${thoiLuongChu(b.thoi_luong_phut)} · ${TRANG_THAI[b.trang_thai].chu}</span>${b.noi_dung ? `<span>${esc(b.noi_dung)}</span>` : ''}
            <span class="so-ct-nut">${b.trang_thai === 'du_kien' ? `<button class="nut nho chinh" data-act="mo-buoi" data-id="${b.id}" data-dat="da_day">Đã dạy</button>` : ''}<button class="nut nho" data-act="mo-buoi" data-id="${b.id}">Mở / sửa</button></span></div></li>`; }).join('')}
        ${vs.map(c => `<li class="so-viec" data-act="sua-viec" data-id="${c.id}">! ${esc(c.tieu_de)}</li>`).join('')}</ul>
      <svg class="so-goc" viewBox="0 0 50 50" aria-hidden="true">${SO_HOA[i % SO_HOA.length]('var(--so-net)')}</svg>
    </article>`;
  });
  const lop = [...new Set(ngay.flatMap(n => buoiNgay(n).map(b => b.lop_id)))].map(lopTheoId).filter(Boolean);
  return `<div class="so-tuan">
    ${o.join('')}
    <article class="so-o so-tong"><div class="so-dau tinh"><span class="so-thu">Tuần này</span></div>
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
