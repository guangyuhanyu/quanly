/* =====================================================================
   dien-thoai.js · (10.17) Tiện dụng trên điện thoại
   · Ô nhập không còn bị phóng to (chữ ô nhập 16px – Safari chỉ phóng khi chữ < 16px)
   · Hộp nhập liệu luôn nằm trên bàn phím, nút Lưu dính đáy hộp nên luôn bấm được
   · Nút ＋ tự ẩn khi cuộn xuống / khi đang gõ, hiện lại khi cuộn lên
   ===================================================================== */
(function () {
  const dt = () => window.innerWidth <= 760, r = document.documentElement;
  /* khung nhìn thật (trừ bàn phím) */
  const vv = window.visualViewport;
  const capNhat = () => { if (!vv) return; r.style.setProperty('--vv-h', vv.height + 'px'); r.style.setProperty('--vv-t', vv.offsetTop + 'px'); };
  if (vv) { vv.addEventListener('resize', capNhat); vv.addEventListener('scroll', capNhat); capNhat(); }
  /* gõ trong hộp: kéo ô đang gõ vào giữa phần nhìn thấy */
  document.addEventListener('focusin', e => {
    if (!dt()) return; const t = e.target; if (!t.matches || !t.matches('input,select,textarea')) return;
    document.body.classList.add('dang-go');
    if (t.closest('.hop')) setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { } }, 320);
  });
  document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement || !document.activeElement.matches('input,select,textarea')) document.body.classList.remove('dang-go'); }, 150));
  /* nút ＋ ẩn khi cuộn xuống */
  let truoc = 0, hen = 0;
  const cuon = y => {
    const n = document.getElementById('nut-noi'); if (!n) return;
    if (y > truoc + 8 && y > 80) n.classList.add('an'); else if (y < truoc - 8 || y < 40) n.classList.remove('an');
    truoc = y; clearTimeout(hen); hen = setTimeout(() => n.classList.remove('an'), 2200);
  };
  window.addEventListener('scroll', () => cuon(window.scrollY), { passive: true });
  document.addEventListener('DOMContentLoaded', () => { const m = document.getElementById('main'); if (m) m.addEventListener('scroll', () => cuon(m.scrollTop), { passive: true }); });
})();
