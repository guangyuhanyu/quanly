/* Ô tìm lớp: tự gắn phía trên mọi ô chọn lớp (select name="lop_id") trong hộp thoại.
   Gõ tên lớp, mã lớp hoặc tên học viên (có dấu hay không dấu đều được) → danh sách chỉ còn lớp khớp. */
(function () {
  const bo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
  function chuLop(id) {
    const L = (S.lop || []).find(x => String(x.id) === String(id)); if (!L) return '';
    const hv = typeof hvCuaLop === 'function' ? hvCuaLop(L.id).map(h => (h.ho_ten || '') + ' ' + (h.ten_goi || '') + ' ' + (h.ma_hv || '')).join(' ') : '';
    return bo([L.ten, L.ma_lop, L.ma, hv].join(' '));
  }
  function gan(sel) {
    if (sel.dataset.coTim || sel.disabled || sel.options.length < 6) return;
    sel.dataset.coTim = 1;
    const o = document.createElement('input');
    o.type = 'search'; o.placeholder = '🔍 Tìm lớp: tên lớp, mã lớp hoặc tên học viên…'; o.className = 'tim-lop';
    o.style.cssText = 'width:100%;margin:4px 0 6px;font:inherit';
    sel.parentNode.insertBefore(o, sel);
    const goc = [...sel.options].map(op => ({ op, chu: op.value && /^\d+$/.test(op.value) ? chuLop(op.value) + ' ' + bo(op.textContent) : null }));
    o.addEventListener('input', () => {   // dựng lại danh sách (Safari iPhone không ẩn được từng dòng)
      const q = bo(o.value).trim().split(/\s+/).filter(Boolean), cu = sel.value;
      const khop = goc.filter(({ chu }) => chu === null || !q.length || q.every(t => chu.includes(t)));
      sel.replaceChildren(...khop.map(x => x.op));
      const conCu = khop.some(x => x.op.value === cu && x.chu !== null);
      const dau = khop.find(x => x.chu !== null);
      sel.value = conCu ? cu : q.length && dau ? dau.op.value : (khop[0] ? khop[0].op.value : '');
      if (sel.value !== cu) sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    o.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
  }
  new MutationObserver(() => document.querySelectorAll('select[name="lop_id"]:not([data-co-tim])').forEach(gan))
    .observe(document.body, { childList: true, subtree: true });
})();
