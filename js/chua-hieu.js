/* =========================================================
   (10.7) "❓ Chưa hiểu": học viên tick phần chưa hiểu trên trang bài → Thầy xem ở đây trước buổi học
   ========================================================= */
const CH = { ds: null };
async function chTai() {
  if (typeof coSupa !== 'function' || !coSupa()) return;
  const { data, error } = await DBX.sb.from('chua_hieu').select('*').eq('da_xem', false).order('created_at', { ascending: false }).limit(200);
  CH.ds = error ? [] : (data || []);
  if ((location.hash || '#/').match(/^#\/?(hom-nay)?$/)) ve();
}
const TEN_SACH_CH = { h1: 'HSK 1', h2: 'HSK 2', h3: 'HSK 3', h4: 'HSK 4', q1: 'Q1', q2: 'Q2', q3: 'Q3', q4: 'Q4', q5: 'Q5', q6: 'Q6' };
function moChuaHieu() {
  const ds = CH.ds || [], nhom = {};
  ds.forEach(r => { const k = r.hoc_vien_id ? String(r.hoc_vien_id) : 'ma' + r.ma; (nhom[k] = nhom[k] || []).push(r); });
  moHop({ tieuDe: `❓ Học viên chưa hiểu (${ds.length})`, rong: true,
    noiDung: ds.length ? Object.entries(nhom).map(([id, rs]) => { const laMa = id.startsWith('ma'); const h = laMa ? {} : (hvTheoId(Number(id)) || {}); const L = laMa ? null : (S.lop_hoc_vien.find(x => x.hoc_vien_id === Number(id)) || {}).lop_id;
      return `<section class="ch-hv"><h3>${laMa ? `Mã ${esc(rs[0].ma)}` : esc(h.ten_goi || h.ho_ten || 'Học viên')} <small class="mo">${laMa ? 'mã chưa gắn học viên trong app' : L ? esc(tenLopIn(lopTheoId(L))) : ''}</small></h3>
        ${rs.map(r => `<div class="ch-dong"><div><b>${esc(TEN_SACH_CH[r.sach] || r.sach || '')} · ${esc(r.tieu_de || r.trang || '')}</b> <small class="mo">${new Date(r.created_at).toLocaleString('vi-VN')}</small>
          ${(r.muc || []).length ? `<ul>${r.muc.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}${r.ghi_chu ? `<p class="ch-gc">“${esc(r.ghi_chu)}”</p>` : ''}</div>
          <button class="nut nho" data-act="ch-xong" data-id="${r.id}">✓ Đã giải đáp</button></div>`).join('')}</section>`; }).join('')
      : '<p class="mo">Không có câu hỏi nào mới.</p>',
    nut: ds.length ? [{ chu: '✓ Đã giải đáp hết', trai: true, bam: async () => { await chXong(ds.map(r => r.id)); } }, { chu: 'Đóng', kieu: 'chinh', bam: () => { } }] : [{ chu: 'Đóng', kieu: 'chinh', bam: () => { } }] });
}
async function chXong(ids) {
  const { error } = await DBX.sb.from('chua_hieu').update({ da_xem: true }).in('id', ids);
  if (error) return baoLoi(error);
  CH.ds = (CH.ds || []).filter(r => !ids.includes(r.id)); toast('Đã đánh dấu giải đáp ✓'); ve();
}
HD_THEM.push({ 'ch-mo': () => moChuaHieu(), 'ch-xong': async el => { await chXong([Number(el.dataset.id)]); const d = el.closest('.ch-dong'); if (d) d.remove(); } });
