/* =====================================================================
   hoan-tac.js · (10.11) Nút ↩ Hoàn tác sau mỗi thao tác lưu/xoá
   Gói lại luu()/xoa(): ghi nhớ bản cũ của mọi dòng Thầy vừa sửa / thêm / xoá trong 1 lần bấm
   (các lệnh cách nhau < 1 giây gộp làm 1 thao tác, VD Gia hạn = tạo khoá + đóng khoá cũ + dời buổi),
   rồi hiện thanh "Hoàn tác" 12 giây. Chỉ ghi khi vừa có thao tác tay (tránh các việc tự chạy nền).
   ===================================================================== */
(function () {
  if (typeof luu !== 'function' || typeof xoa !== 'function') return;
  const goc = { luu, xoa }, BO = new Set(['cai_dat']), chep = o => o == null ? o : JSON.parse(JSON.stringify(o));
  const TEN = { buoi_hoc: 'buổi học', thanh_toan: 'khoản thu', khoa_hoc: 'khoá học', lop: 'lớp', hoc_vien: 'học viên', lop_hoc_vien: 'học viên trong lớp', chi_tieu: 'chi tiêu', cong_viec: 'công việc', tai_lieu: 'tài liệu', so_tu: 'sổ từ' };
  let nhom = null, hen = 0, tay = 0, dangLui = false, hienTai = null;
  addEventListener('pointerdown', () => { tay = Date.now(); }, true);
  addEventListener('keydown', () => { tay = Date.now(); }, true);
  function ghi(op) {
    if (!op || dangLui || Date.now() - tay > 20000) return;
    if (!nhom) nhom = { ops: [] };
    nhom.ops.push(op); clearTimeout(hen); hen = setTimeout(chot, 1000);
  }
  function chot() { const g = nhom; nhom = null; if (g && g.ops.length) hien(g); }
  luu = async function (t, row, id) {
    let truoc = null;
    if (id != null && !BO.has(t)) { const cu = (S[t] || []).find(x => x.id === id); if (cu) { truoc = {}; Object.keys(row).forEach(k => { truoc[k] = cu[k] === undefined ? null : chep(cu[k]); }); } }
    const r = await goc.luu(t, row, id);
    if (!BO.has(t)) ghi(id != null ? (truoc ? { k: 'sua', t, id, row: truoc } : null) : (r && r.id != null ? { k: 'them', t, id: r.id } : null));
    return r;
  };
  xoa = async function (t, id) {
    const cu = chep((S[t] || []).find(x => x.id === id));
    await goc.xoa(t, id);
    if (cu && !BO.has(t)) ghi({ k: 'xoa', t, row: cu });
  };
  function moTa(g) {
    const loai = [...new Set(g.ops.map(o => TEN[o.t] || o.t))].slice(0, 3).join(', ');
    const k = g.ops.every(o => o.k === 'xoa') ? 'Đã xoá' : g.ops.every(o => o.k === 'them') ? 'Đã thêm' : 'Đã lưu';
    return `${k} ${g.ops.length > 1 ? g.ops.length + ' mục' : ''} (${loai})`.replace('  ', ' ');
  }
  function an() { const e = document.getElementById('gyHT'); if (e) { e.classList.remove('hien'); setTimeout(() => e.remove(), 250); } hienTai = null; }
  function hien(g) {
    an(); hienTai = g;
    const e = document.createElement('div'); e.id = 'gyHT';
    e.innerHTML = `<span>✓ ${esc(moTa(g))}</span><button type="button">↩ Hoàn tác</button><i></i>`;
    document.body.appendChild(e); requestAnimationFrame(() => e.classList.add('hien'));
    e.querySelector('button').onclick = () => lui(g);
    const tg = setTimeout(() => { if (hienTai === g) an(); }, 12000); e.dataset.h = tg;
  }
  async function lui(g) {
    if (dangLui) return; dangLui = true;
    const nut = document.querySelector('#gyHT button'); if (nut) { nut.disabled = true; nut.textContent = 'Đang hoàn tác…'; }
    let coXoa = false;
    try {
      for (const o of g.ops.slice().reverse()) {
        if (o.k === 'sua') { if ((S[o.t] || []).some(x => x.id === o.id)) await goc.luu(o.t, o.row, o.id); }
        else if (o.k === 'them') { if ((S[o.t] || []).some(x => x.id === o.id)) await goc.xoa(o.t, o.id); }
        else if (o.k === 'xoa') { const r = { ...o.row }; delete r.ma; delete r.tao_luc; delete r.created_at; await goc.luu(o.t, r); coXoa = true; }
      }
      if (coXoa && DBX.mode === 'supabase') { try { await DBX.sb.rpc('dong_bo_ma'); } catch (e) { } }
      lamMoi(); an(); ve(); toast('Đã hoàn tác ✓');
    } catch (e) { an(); baoLoi(e); }
    finally { dangLui = false; }
  }
})();
