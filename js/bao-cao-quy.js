/* =====================================================================
   bao-cao-quy.js · (10.13) #21 Báo cáo giữ chân học viên theo quý
   Mở: Lớp học → 📈 Báo cáo quý · Cần làm (10 ngày đầu mỗi quý).
   Cách tính (theo buổi đã dạy, không cần sửa Supabase):
   · Học trong quý = học viên có ≥1 buổi đã dạy trong quý (theo lớp đang ghép).
   · Giữ chân = trong số học viên học quý trước, bao nhiêu bạn còn học quý này.
   · Gia hạn = khoá học đủ buổi trong quý có khoá kế tiếp / tổng khoá học đủ buổi.
   · Đã nghỉ = học quý trước nhưng quý này không có buổi nào (kèm lần học cuối, đã học bao lâu).
   ===================================================================== */
const quyCua = d => `${d.slice(0, 4)}-Q${Math.floor((Number(d.slice(5, 7)) - 1) / 3) + 1}`;
function khoangQuy(q) {
  const y = Number(q.slice(0, 4)), n = Number(q.slice(-1)), a = `${y}-${String((n - 1) * 3 + 1).padStart(2, '0')}-01`;
  const kt = new Date(y, n * 3, 0); return { a, b: d2s(kt) };
}
function quyLui(q, k = 1) { let y = Number(q.slice(0, 4)), n = Number(q.slice(-1)) - k; while (n < 1) { n += 4; y--; } return `${y}-Q${n}`; }
function bcqLopBuoi(b) { if (b.lop_id) return b.lop_id; const k = khoaTheoId(b.khoa_id); return k ? k.lop_id : null; }
/* học viên → danh sách ngày đã học (theo các lớp đang ghép) */
function bcqNgayHV() {
  const theoLop = {};
  S.buoi_hoc.filter(tinhBuoi).forEach(b => { const l = bcqLopBuoi(b); if (l) (theoLop[l] = theoLop[l] || []).push(b.ngay); });
  const m = new Map();
  S.lop.forEach(L => { const ng = theoLop[L.id]; if (!ng) return; hvCuaLop(L.id).forEach(h => { const a = m.get(h.id) || { h, ngay: [], lop: new Set() }; a.ngay.push(...ng); a.lop.add(L.id); m.set(h.id, a); }); });
  m.forEach(a => a.ngay.sort());
  return m;
}
function soLieuQuy(q, M) {
  M = M || bcqNgayHV(); const { a, b } = khoangQuy(q), t = khoangQuy(quyLui(q));
  const hoc = [], truoc = [], moi = [];
  M.forEach(x => {
    const trong = x.ngay.some(d => d >= a && d <= b), qTruoc = x.ngay.some(d => d >= t.a && d <= t.b);
    if (trong) hoc.push(x); if (qTruoc) truoc.push(x);
    if (trong && x.ngay[0] >= a) moi.push(x);
  });
  const conHoc = truoc.filter(x => x.ngay.some(d => d >= a && d <= b));
  const nghi = truoc.filter(x => !x.ngay.some(d => d >= a)).map(x => ({ ...x, cuoi: x.ngay[x.ngay.length - 1], thang: Math.max(1, Math.round((s2d(x.ngay[x.ngay.length - 1]) - s2d(x.ngay[0])) / (30.4 * 864e5))) }));
  /* gia hạn: khoá học đủ buổi trong quý */
  const du = S.khoa_hoc.filter(k => { const y = tk(k); return y.tong > 0 && y.daHoc >= y.tong && y.ngayCuoi && y.ngayCuoi >= a && y.ngayCuoi <= b; });
  const giaHan = du.filter(k => S.khoa_hoc.some(x => x.khoa_truoc_id === k.id));
  const thu = (S.thanh_toan || []).filter(x => x.ngay >= a && x.ngay <= b).reduce((s, x) => s + (Number(x.so_tien) || 0), 0);
  const buoi = S.buoi_hoc.filter(x => tinhBuoi(x) && x.ngay >= a && x.ngay <= b).length;
  return { q, a, b, hoc, truoc, conHoc, moi, nghi, du, giaHan, thu, buoi, giu: truoc.length ? Math.round(conHoc.length / truoc.length * 100) : null, gh: du.length ? Math.round(giaHan.length / du.length * 100) : null };
}
function tenHV(h) { return h.ten_goi || h.ho_ten || ''; }
function moBaoCaoQuy(q) {
  const hn = homNay(); q = q || quyCua(hn);
  const M = bcqNgayHV(), x = soLieuQuy(q, M), xt = soLieuQuy(quyLui(q), M);
  const ds4 = [3, 2, 1, 0].map(k => soLieuQuy(quyLui(q, k), M));
  const dangDo = hn >= x.a && hn <= x.b;
  const tenQ = s => `Quý ${s.slice(-1)}/${s.slice(0, 4)}`;
  const so = (v, cu, donVi = '') => `${v}${donVi}${cu != null && v != null && cu !== v ? `<small class="${v > cu ? 'len' : 'xuong'}">${v > cu ? '▲' : '▼'} ${Math.abs(v - cu)}${donVi}</small>` : ''}`;
  const tbThang = (() => { const ds = []; M.forEach(a => { if (a.ngay.length) ds.push((s2d(a.ngay[a.ngay.length - 1]) - s2d(a.ngay[0])) / (30.4 * 864e5)); }); return ds.length ? (ds.reduce((s, v) => s + v, 0) / ds.length).toFixed(1).replace('.', ',') : '—'; })();
  const opt = [0, 1, 2, 3, 4, 5, 6, 7].map(k => quyLui(quyCua(hn), k)).map(s => `<option value="${s}" ${s === q ? 'selected' : ''}>${tenQ(s)}</option>`).join('');
  moHop({
    tieuDe: `📈 Báo cáo giữ chân học viên`, rong: true,
    noiDung: `<div class="bcq">
      <div class="bcq-dau"><select data-bcq>${opt}</select><span class="mo nho">${ngayVN(x.a)} – ${ngayVN(x.b)}${dangDo ? ' · quý đang diễn ra, số liệu tạm tính' : ''}</span></div>
      <div class="bcq-o">
        <div><span>Giữ chân</span><b>${x.giu == null ? '—' : so(x.giu, xt.giu, '%')}</b><small>${x.conHoc.length}/${x.truoc.length} học viên ${tenQ(quyLui(q))} còn học</small></div>
        <div><span>Gia hạn khoá</span><b>${x.gh == null ? '—' : so(x.gh, xt.gh, '%')}</b><small>${x.giaHan.length}/${x.du.length} khoá học đủ buổi có khoá kế tiếp</small></div>
        <div><span>Học trong quý</span><b>${so(x.hoc.length, xt.hoc.length)}</b><small>${x.moi.length} học viên mới · ${x.buoi} buổi đã dạy</small></div>
        <div><span>Học phí đã thu</span><b>${tienGon(x.thu)}</b><small>${xt.thu ? `quý trước ${tienGon(xt.thu)}` : '&nbsp;'}</small></div>
      </div>
      <h3>4 quý gần nhất</h3>
      <div class="bcq-cot">${ds4.map(s => `<div><i style="height:${s.giu == null ? 0 : Math.max(4, s.giu)}%"></i><b>${s.giu == null ? '—' : s.giu + '%'}</b><small>${tenQ(s.q).replace('Quý ', 'Q')}</small></div>`).join('')}</div>
      <p class="mo nho">Cột = tỉ lệ giữ chân từng quý. Học viên học trung bình <b>${tbThang} tháng</b> (từ buổi đầu tới buổi gần nhất).</p>
      <h3>Học viên đã nghỉ trong quý (${x.nghi.length})</h3>
      ${x.nghi.length ? `<table class="bang gon"><thead><tr><th>Học viên</th><th>Lớp</th><th>Buổi cuối</th><th>Đã học</th><th></th></tr></thead><tbody>${x.nghi.sort((p, r) => r.cuoi.localeCompare(p.cuoi)).map(n => { const L = lopTheoId([...n.lop][0]); return `<tr><td>${esc(tenHV(n.h))}</td><td>${L ? esc(L.ten) : ''}</td><td>${ngayVN(n.cuoi)}</td><td>${n.thang} tháng · ${n.ngay.length} buổi</td><td class="phai">${L ? `<a class="nut nho" href="#/lop/${L.id}">Mở lớp</a>` : ''}</td></tr>`; }).join('')}</tbody></table>
        <p class="mo nho">Gợi ý: nhắn hỏi thăm các bạn nghỉ gần đây (1–3 tháng) – thường dễ quay lại nhất.</p>` : '<p class="mo">Không có học viên nào nghỉ trong quý này 🎉</p>'}
      ${x.moi.length ? `<h3>Học viên mới (${x.moi.length})</h3><p>${x.moi.map(m => esc(tenHV(m.h))).join(' · ')}</p>` : ''}
    </div>`,
    nut: [{ chu: 'Đóng', kieu: 'chinh', bam: () => {} }],
    khiMo: (n, dong) => { const s = $('[data-bcq]', n); s.onchange = () => { const v = s.value; dong(); moBaoCaoQuy(v); }; },
  });
}
HD_THEM.push({ 'bao-cao-quy': el => moBaoCaoQuy(el.dataset.q) });
