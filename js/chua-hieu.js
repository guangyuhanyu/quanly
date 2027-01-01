/* =========================================================
   (10.7) "❓ Chưa hiểu": học viên tick phần chưa hiểu trên trang bài → Thầy xem ở đây trước buổi học
   ========================================================= */
const CH = { ds: null, loi: [] };
const laLoiNop = r => /^LOI_NOP/.test(r.tieu_de || '');
async function chTai() {
  if (typeof coSupa !== 'function' || !coSupa()) return;
  const { data, error } = await DBX.sb.from('chua_hieu').select('*').eq('da_xem', false).order('created_at', { ascending: false }).limit(200);
  const tatCa = error ? [] : (data || []);
  CH.loi = tatCa.filter(laLoiNop); CH.ds = tatCa.filter(r => !laLoiNop(r));   /* lần nộp ghi âm bị lỗi (Q1–Q6) để riêng */
  if ((location.hash || '#/').match(/^#\/?(hom-nay|bai-nop)?$/)) ve();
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


/* ---------- (01/2027) học viên nộp ghi âm bị lỗi ---------- */
const lnTenHv = r => { const h = r.hoc_vien_id ? hvTheoId(Number(r.hoc_vien_id)) : null; return h ? h.ten_goi || h.ho_ten : 'Mã ' + r.ma; };
function khoiLoiNop() {
  const ds = CH.loi || []; if (!ds.length) return '';
  return `<section class="the-giay ln-loi"><h2>Nộp ghi âm bị lỗi (${ds.length})</h2>
    <p class="mo nho">Bạn đã ghi âm và bấm nộp nhưng bài chưa tới Thầy. Nhắn bạn mở lại bài, ghi và nộp lại.</p>
    ${ds.map(r => { const bai = (r.tieu_de || '').replace(/^LOI_NOP\s*·\s*/, ''), luc = new Date(r.created_at).getTime(), roi = (BN.ds || []).some(x => x.hv && x.hv.id === r.hoc_vien_id && x.repo === 'noi' && bai && x.bai.startsWith(bai) && bnThoiGian(x) >= luc - 60e3);
      return `<div class="ch-dong"><div><b>${esc(lnTenHv(r))}</b> · ${esc(bai)} ${roi ? '<span class="ln-roi">✓ sau đó đã nộp được</span>' : ''}<p class="mo nho" style="margin:3px 0 0">${[...(r.muc || []), r.ghi_chu].filter(Boolean).map(esc).join('<br>')}</p></div>
        <div class="nhom-nut">${roi ? '' : `<button class="nut nho chinh" data-act="ln-tin" data-id="${r.id}">Chép tin nhắn</button>`}<button class="nut nho" data-act="ln-xong" data-id="${r.id}">✓ Xong</button></div></div>`; }).join('')}</section>`;
}
HD_THEM.push({
  'ln-tin': async el => { const r = (CH.loi || []).find(x => x.id === Number(el.dataset.id)); if (!r) return;
    const t = `Chào bạn, mình thấy bài ghi âm ${(r.tieu_de || '').replace(/^LOI_NOP\s*·\s*/, '')} của bạn bị lỗi lúc gửi nên chưa tới mình. Bạn mở lại bài bằng Safari hoặc Chrome, ghi âm rồi bấm "Nộp bài cho Thầy" giúp mình nhé. Nếu vẫn báo lỗi thì bạn chụp màn hình gửi mình.`;
    try { await navigator.clipboard.writeText(t); toast('Đã chép tin nhắn, Thầy dán vào Zalo nhé ✓'); } catch (e) { prompt('Chép tin nhắn này:', t); } },
  'ln-xong': async el => { const id = Number(el.dataset.id), { error } = await DBX.sb.from('chua_hieu').update({ da_xem: true }).eq('id', id); if (error) return baoLoi(error); CH.loi = CH.loi.filter(r => r.id !== id); toast('Đã xong ✓'); ve(); }
});
document.head.insertAdjacentHTML('beforeend', '<style>.ln-loi{border-left:4px solid #b5522a}.ln-loi h2{margin:0 0 4px;font-size:19px}.ln-roi{color:#3f6b2f;font-weight:600;font-size:13px}@media(max-width:600px){.ln-loi .ch-dong{flex-wrap:wrap}}</style>');
