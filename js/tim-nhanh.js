/* =====================================================================
   tim-nhanh.js · (10.15) Tìm nhanh ⌘K / Ctrl K
   Gõ vài chữ (không cần dấu): lớp, học viên, trang, thao tác → ↑ ↓ chọn, Enter làm.
   ===================================================================== */
const tnBoDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
function tnMuc() {
  const ra = [], hn = homNay();
  const them = (nhom, icon, chu, phu, tu, lam) => ra.push({ nhom, icon, chu, phu, tu: tnBoDau(tu || chu), lam });
  /* thao tác chung */
  them('Thao tác', '＋', 'Đặt buổi học', 'N', 'dat buoi them buoi lich hoc', () => moBuoi({ ngay: hn }));
  them('Thao tác', '🔑', 'Mã của Thầy', '', 'ma cua thay copy ma mo bai', () => typeof moMaThay === 'function' && moMaThay());
  them('Thao tác', '✓', 'Thêm việc', '', 'them viec cong viec todo', () => goiAct('them-viec'));
  them('Thao tác', '🧾', 'Chi tiêu: ghi nhanh', '', 'chi tieu ghi chi', () => goiAct('nhanh-mo', { loai: 'chi' }));
  them('Thao tác', '📈', 'Báo cáo quý', '', 'bao cao quy giu chan', () => typeof moBaoCaoQuy === 'function' && moBaoCaoQuy());
  them('Thao tác', '🌐', 'Trang lịch trống công khai', '', 'lich trong gio trong cong khai tuyen sinh dang ky', () => typeof moLichTrongCong === 'function' && moLichTrongCong());
  them('Thao tác', '🎨', 'Giao diện · màu giấy', '', 'giao dien mau giay nen', () => moGiaoDien());
  them('Thao tác', '⤓', 'Sao lưu dữ liệu', '', 'sao luu backup', () => goiAct('sao-luu-ngay'));
  them('Thao tác', '🌿', 'Sang bên Cá nhân', '', 'ca nhan sang ben', () => datBen('ca'));
  them('Thao tác', '🏮', 'Sang bên Dạy học', '', 'day hoc sang ben', () => datBen('day'));
  /* trang */
  MENU.filter(m => m[0] !== '-').forEach(m => them('Trang', '→', m[1], m[2] || '', m[1] + ' ' + m[0], () => { location.hash = '#/' + m[0]; }));
  /* lớp + thao tác theo lớp */
  S.lop.slice().sort((a, b) => (b.dang_hoat_dong ? 1 : 0) - (a.dang_hoat_dong ? 1 : 0)).forEach(L => {
    const hv = hvCuaLop(L.id).map(h => h.ho_ten + ' ' + (h.ten_goi || '')).join(' '), k = khoaHienTai(L.id), tt = tinhTrangLop(L).chu;
    const tu = `${L.ten} ${L.ma_lop || ''} ${L.ma || ''} ${hv}`;
    them('Lớp', '🏮', L.ten, `${L.ma_lop || ''} · ${tt}`, tu, () => { location.hash = '#/lop/' + L.id; });
    them('Lớp', '↳', `Ghi buổi đã dạy · ${L.ten}`, '', tu + ' ghi buoi da day', () => moBuoi({ ngay: hn, lopId: L.id, dat: 'da_day' }));
    them('Lớp', '↳', `Xuất PNG · ${L.ten}`, '', tu + ' xuat png bang hoc phi', () => moXuatPNG(L.id, '02'));
    if (k) them('Lớp', '↳', `Ghi thu học phí · ${L.ten}`, '', tu + ' ghi thu hoc phi thanh toan', () => moThanhToan({ lopId: L.id, khoaId: k.id }));
    them('Lớp', '↳', `Gia hạn khoá mới · ${L.ten}`, '', tu + ' gia han khoa moi', () => moGiaHan(L.id));
  });
  /* học viên */
  S.hoc_vien.forEach(h => { const L = S.lop.find(l => hvCuaLop(l.id).some(x => x.id === h.id)); them('Học viên', '👤', h.ten_goi || h.ho_ten, `${h.ho_ten}${L ? ' · ' + L.ten : ''}${h.ma ? ' · ' + h.ma : ''}`, `${h.ho_ten} ${h.ten_goi || ''} ${h.sdt || ''} ${h.ma || ''}`, () => { location.hash = L ? '#/lop/' + L.id : '#/hoc-vien'; }); });
  return ra;
}
function goiAct(act, data) { const b = document.createElement('button'); b.dataset.act = act; Object.entries(data || {}).forEach(([k, v]) => b.dataset[k] = v); b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); }
const NHOM_TN = ['Lớp', 'Học viên', 'Thao tác', 'Trang'];
function moTimNhanh() {
  if (document.getElementById('tim-nhanh')) return;
  const tat = tnMuc(); let chon = 0, kq = [];
  const n = document.createElement('div'); n.id = 'tim-nhanh';
  n.innerHTML = `<div class="tnh-hop" role="dialog" aria-label="Tìm nhanh"><input type="search" placeholder="Gõ tên lớp, học viên, “ghi thu”, “gia hạn”… (không cần dấu)" autocomplete="off" spellcheck="false"><div class="tnh-ds"></div><p class="tnh-chan">↑ ↓ chọn · Enter mở · Esc đóng</p></div>`;
  document.body.appendChild(n);
  const inp = n.querySelector('input'), ds = n.querySelector('.tnh-ds');
  const dong = () => n.remove();
  const ve2 = () => {
    const q = tnBoDau(inp.value.trim()), tu = q.split(/\s+/).filter(Boolean);
    kq = !tu.length ? tat.filter(x => x.nhom === 'Thao tác' || (x.nhom === 'Lớp' && !x.chu.includes('·'))).slice(0, 14)
      : tat.map(x => { const tu2 = ' ' + x.tu, dau = tu.every(t => tu2.includes(' ' + t)), co = dau || tu.every(t => x.tu.includes(t));
          return { x, d: !co ? -1 : (dau ? 0 : 3) + (tnBoDau(x.chu).startsWith(tu[0]) ? 0 : 1) + (x.chu.includes('·') ? .5 : 0) }; })
          .filter(o => o.d >= 0).sort((a, b) => a.d - b.d).slice(0, 14).sort((a, b) => NHOM_TN.indexOf(a.x.nhom) - NHOM_TN.indexOf(b.x.nhom) || a.d - b.d).map(o => o.x);
    chon = Math.min(chon, Math.max(0, kq.length - 1)); let nhom = '';
    ds.innerHTML = kq.length ? kq.map((x, i) => `${x.nhom !== nhom ? `<p class="tnh-nhom">${(nhom = x.nhom)}</p>` : ''}<div class="tnh-dong ${i === chon ? 'on' : ''}" data-i="${i}"><i>${x.icon}</i><span>${esc(x.chu)}</span><small>${esc(x.phu || '')}</small></div>`).join('') : '<p class="tnh-trong">Không tìm thấy – thử gõ ít chữ hơn</p>';
    const on = ds.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  };
  const lam = i => { const x = kq[i]; if (!x) return; dong(); setTimeout(() => x.lam(), 30); };
  inp.addEventListener('input', () => { chon = 0; ve2(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { chon = Math.min(kq.length - 1, chon + 1); ve2(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { chon = Math.max(0, chon - 1); ve2(); e.preventDefault(); }
    else if (e.key === 'Enter') { lam(chon); e.preventDefault(); }
    else if (e.key === 'Escape') dong();
  });
  ds.addEventListener('mousemove', e => { const r = e.target.closest('[data-i]'); if (r && +r.dataset.i !== chon) { chon = +r.dataset.i; ds.querySelectorAll('.tnh-dong').forEach(x => x.classList.toggle('on', +x.dataset.i === chon)); } });
  ds.addEventListener('click', e => { const r = e.target.closest('[data-i]'); if (r) lam(+r.dataset.i); });
  n.addEventListener('mousedown', e => { if (e.target === n) dong(); });
  ve2(); setTimeout(() => inp.focus(), 20);
}
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); const c = document.getElementById('tim-nhanh'); c ? c.remove() : moTimNhanh(); } });
HD_THEM.push({ 'tim-nhanh': () => moTimNhanh() });
