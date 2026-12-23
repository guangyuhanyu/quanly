/* =========================================================
   TIẾN ĐỘ XEM BÀI (10.43) – học viên mở được bài trên web bài học thì gy-auth.js ghi vào bảng xem_bai.
   Nút 📖 trên thẻ lớp → bảng từng học viên: đã xem bài nào, lần gần nhất khi nào.
   ========================================================= */
const TD_TEN = { h1: 'HSK 1', h2: 'HSK 2', h3: 'HSK 3', h4: 'HSK 4', q1: 'Quyển 1', q2: 'Quyển 2', q3: 'Quyển 3', q4: 'Quyển 4', q5: 'Quyển 5' };
const tdBaiSo = t => { const m = t.match(/bai[-_]?(\d+)/i); return m && !/on-tap|kiem-tra|thi/i.test(t) ? +m[1] : null; };
const tdKieu = t => { t = t.toLowerCase(); return /bai-giang/.test(t) ? 'bài giảng' : /phien-am/.test(t) ? 'bài học' : /luyen-tap/.test(t) ? 'luyện tập' : /nhan-dien/.test(t) ? 'chữ Hán' : /on-tap/.test(t) ? 'ôn tập' : /thi|kiem-tra|de-/.test(t) ? 'thi thử' : 'bài'; };
const tdNgay = s => { const a = new Date(s), h = new Date(); a.setHours(0, 0, 0, 0); h.setHours(0, 0, 0, 0); const d = Math.round((h - a) / 864e5); return d <= 0 ? 'hôm nay' : d === 1 ? 'hôm qua' : d + ' ngày trước'; };
async function moTienDo(lopId) {
  const L = lopTheoId(lopId), ds = hvCuaLop(lopId);
  const h = moHop({ tieuDe: `📖 Tiến độ xem bài · ${esc(L ? L.ten : '')}`, rong: true, noiDung: '<p class="mo">Đang tải…</p>', nut: [{ chu: 'Đóng', bam: () => { } }] });
  const n = h.nen.querySelector('.hop-than') || h.nen;
  if (!coSupa() || !ds.length) { n.innerHTML = '<p class="mo">Cần đăng nhập Supabase và lớp có học viên để xem tiến độ.</p>'; return; }
  const { data, error } = await DBX.sb.from('xem_bai').select('hoc_vien_id,khoa,trang,lan_cuoi,so_lan').in('hoc_vien_id', ds.map(x => x.id)).order('lan_cuoi', { ascending: false });
  if (error) { n.innerHTML = `<p class="mo">Chưa đọc được dữ liệu (${esc(error.message)}).</p>`; return; }
  n.innerHTML = `<p class="mo nho">Ghi nhận khi học viên mở được bài trên web bài học bằng mã của mình (mã của Thầy không tính).</p>` + ds.map(hv => {
    const r = (data || []).filter(x => x.hoc_vien_id === hv.id);
    if (!r.length) return `<div class="td-hv"><b>${esc(hv.ten_goi || hv.ho_ten)}</b><span class="mo nho"> · chưa mở bài nào</span></div>`;
    const nhom = {}; r.forEach(x => { const g = nhom[x.khoa] = nhom[x.khoa] || {}; const b = tdBaiSo(x.trang); const k = b ? 'Bài ' + b : tdKieu(x.trang); (g[k] = g[k] || []).push(tdKieu(x.trang)); });
    return `<div class="td-hv"><b>${esc(hv.ten_goi || hv.ho_ten)}</b><span class="mo nho"> · gần nhất ${tdNgay(r[0].lan_cuoi)}: ${esc(TD_TEN[r[0].khoa] || r[0].khoa)}${tdBaiSo(r[0].trang) ? ' · Bài ' + tdBaiSo(r[0].trang) : ''} (${tdKieu(r[0].trang)})</span>
      ${Object.keys(nhom).sort().map(k => `<div class="td-dong"><small>${esc(TD_TEN[k] || k)}</small>${Object.keys(nhom[k]).sort((a, b) => (parseInt(a.slice(4)) || 999) - (parseInt(b.slice(4)) || 999)).map(t => `<span title="${esc([...new Set(nhom[k][t])].join(', '))}">${esc(t)} ✓</span>`).join('')}</div>`).join('')}</div>`;
  }).join('') + `<style>.td-hv{padding:10px 0;border-bottom:1px solid var(--vien,#e5e0d0)}.td-dong{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:6px}.td-dong small{min-width:62px;color:#7a8a8e}.td-dong span{border:1px solid #CFE3D4;background:#F1F8F2;color:#2F6B3A;border-radius:99px;padding:2px 9px;font-size:12.5px;font-weight:600}</style>`;
}
HD_THEM.push({ 'tien-do': el => moTienDo(+el.dataset.lop) });
