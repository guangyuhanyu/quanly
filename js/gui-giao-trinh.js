/* Nút "📚 Gửi giáo trình" cạnh từng học viên trong trang lớp.
   Gọi Apps Script QuaTang (loai: giao_trinh): web cấp quyền XEM file giáo trình cho đúng Gmail học viên rồi gửi thư kèm link.
   Mã gửi giáo trình (MA_GUI_GT trong QuaTang.gs) nhập 1 lần, lưu trên máy này. */
const GT_URL = 'https://script.google.com/macros/s/AKfycbxpIokNMZfyKb4EmFCnsTvA2_y-v-SCfhat2eMkov-jBu2weITDJMPduVxHU47br62xjg/exec';
function gtMa() { try { return localStorage.getItem('gy-ma-gui-gt') || ''; } catch (e) { return ''; } }
async function moGuiGiaoTrinh(hvId, lopId) {
  const h = (S.hoc_vien || []).find(x => x.id === hvId), L = lopTheoId(lopId), bg = L && bgTheoId(L.bang_gia_id);
  if (!h) return;
  const cap = bg ? bg.ten : '', ten = (h.ho_ten || h.ten_goi || '').trim(), xh = (h.xung_ho || 'bạn').toLowerCase();
  const ma = gtMa();
  moHop({ tieuDe: '📚 Gửi giáo trình', noiDung: `
    <p style="margin-top:0">Gửi thư kèm link giáo trình <b>${esc(cap || '(lớp chưa chọn Chương trình)')}</b> cho <b>${esc(ten)}</b>. Web chỉ cấp quyền xem cho đúng Gmail này.</p>
    <label>Gmail học viên<input name="gm" type="email" value="${esc(h.email || '')}" placeholder="vd: ten@gmail.com"></label>
    <label>Xưng hô trong thư<select name="xh">${['bạn', 'anh', 'chị', 'em', 'cô', 'chú'].map(x => `<option ${x === xh ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    ${ma ? '' : '<label>Mã gửi giáo trình <small class="mo">(nhập 1 lần, lưu trên máy này)</small><input name="ma" autocomplete="off"></label>'}
    <p class="mo nho" id="gt-kq" style="margin:6px 0 0"></p>`,
    nut: [{ chu: 'Huỷ', bam: () => {} }, { chu: '📨 Gửi', kieu: 'chinh', bam: async n => {
      const gm = $('[name=gm]', n).value.trim(), m = ma || ($('[name=ma]', n) || {}).value || '', kq = $('#gt-kq', n);
      if (!cap) { kq.textContent = 'Lớp chưa chọn Chương trình (bảng giá) nên chưa biết gửi giáo trình nào.'; return false; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(gm)) { kq.textContent = 'Gmail chưa đúng.'; return false; }
      if (!m.trim()) { kq.textContent = 'Thầy nhập mã gửi giáo trình giúp em.'; return false; }
      kq.textContent = 'Đang gửi… (khoảng 5–15 giây)';
      let r; try { r = await (await fetch(GT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ loai: 'giao_trinh', ma: m.trim(), gmail: gm, ten, xungHo: $('[name=xh]', n).value, cap }) })).json(); }
      catch (e) { kq.textContent = 'Chưa gửi được: không kết nối được Apps Script QuaTang (Thầy đã dán bản mới và Triển khai phiên bản mới chưa?).'; return false; }
      if (!r || !r.ok) { if (r && /sai mã/.test(r.error || '')) { try { localStorage.removeItem('gy-ma-gui-gt'); } catch (e) { } } kq.textContent = 'Chưa gửi được: ' + ((r && r.error) || 'lỗi không rõ'); return false; }
      try { localStorage.setItem('gy-ma-gui-gt', m.trim()); } catch (e) { }
      toast(`Đã gửi giáo trình cho ${ten} ✓ (${(r.file || []).join(', ')})`);
    } }] });
}
HD_THEM.push({ 'gui-gt': (el, e) => { if (e) e.stopPropagation(); moGuiGiaoTrinh(Number(el.dataset.id), Number(el.dataset.lop)); } });
