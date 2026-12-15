/* =====================================================================
   tong-hop.js · (10.27) 🎓 Gửi bài tổng hợp cuối khoá
   File PDF loại "Tổng hợp cuối khoá" trong Tủ sách (theo nhóm HSK 1, HSK 2…)
   → khi khoá vừa đủ buổi / ở trang lớp: 1 nút chuẩn bị file + tin nhắn,
   bấm Gửi là mở bảng chia sẻ (chọn Zalo) kèm file; máy không hỗ trợ thì tải file + chép tin.
   ===================================================================== */
const thDaGui = () => caiDat('th_da_gui', {}) || {};
function thFileCuaLop(L) { const n = nhomSachLop(L); return (SACH.ds || []).filter(s => s.loai === 'tong_hop' && (!n || s.nhom === n)); }
function nutTongHop(L, k, nho) {
  if (SACH.ds === null && !SACH.dangTai && typeof coSupa === 'function' && coSupa()) sachTai();
  if (!L || !SACH.ds) return '';
  if (!(SACH.ds || []).some(s => s.loai === 'tong_hop')) return '';
  const da = k && thDaGui()[k.id];
  return `<button class="nut${nho ? ' nho' : ''}" data-act="th-gui" data-lop="${L.id}" data-khoa="${k ? k.id : ''}" title="Gửi bộ bài tổng hợp cuối khoá">🎓 ${da ? 'Đã gửi tổng hợp' : 'Gửi bài tổng hợp'}</button>`;
}
function tinTongHop(L, k, ds) {
  const c = typeof ctxTin === 'function' ? ctxTin(L, null) : { G: 'Anh/chị/bạn', g: 'Anh/chị/bạn', Gh: 'Anh/chị/bạn', X: 'mình', Xh: 'Mình' };
  const td = (k && typeof trinhDoCua === 'function' && trinhDoCua(L, k)) || nhomSachLop(L) || L.ten;
  return `Chào ${c.G}! 🎉 Khoá ${td} của ${c.g} đã hoàn thành rồi.\n${c.Xh} gửi ${c.g} ${ds.length > 1 ? `${ds.length} file` : 'file'} bài tổng hợp để ôn lại toàn bộ kiến thức đã học. ${c.Gh} làm xong gửi lại ${c.X} chữa nhé, chỗ nào chưa chắc cứ hỏi ${c.X}.\n— Guangyu Laoshi`;
}
function moGuiTongHop(L, k) {
  if (!SACH.ds) { sachTai(false).then(() => moGuiTongHop(L, k)); return; }
  const tatCa = (SACH.ds || []).filter(s => s.loai === 'tong_hop'), hop = thFileCuaLop(L);
  if (!tatCa.length) { toast('Chưa có file tổng hợp – vào Sách & đáp án → Thêm sách PDF, chọn loại 🎓 Tổng hợp cuối khoá', 'canh'); return; }
  const chon = new Set((hop.length ? hop : tatCa).map(s => s.id));
  const da = k && thDaGui()[k.id];
  moHop({
    tieuDe: `🎓 Bài tổng hợp · ${esc(L.ten)}`,
    noiDung: `${da ? `<p class="mo nho">Đã gửi ngày ${ngayNgan(da)}.</p>` : ''}
      <p class="mo nho">File gửi kèm${nhomSachLop(L) ? ` (lớp ${esc(nhomSachLop(L))})` : ''}:</p>
      <div class="th-ds">${tatCa.map(s => `<label class="st-chk"><input type="checkbox" data-th="${s.id}" ${chon.has(s.id) ? 'checked' : ''}> ${esc(s.ten)} <small class="mo">${esc(s.nhom || '')}${s.kich_thuoc ? ' · ' + MB(s.kich_thuoc) : ''}</small></label>`).join('')}</div>
      <label class="ca-dong">Tin nhắn kèm<textarea name="tin" rows="5">${esc(tinTongHop(L, k, [...chon]))}</textarea></label>
      <p class="mo nho th-tt">Đang chuẩn bị file…</p>`,
    nut: [{ chu: 'Huỷ', bam: () => { } }, { chu: '📤 Gửi', kieu: 'chinh', bam: async n => {
      const ds = $$('[data-th]', n).filter(x => x.checked).map(x => tatCa.find(s => s.id === Number(x.dataset.th)));
      if (!ds.length) { toast('Thầy chọn ít nhất 1 file', 'canh'); return false; }
      const tin = $('[name=tin]', n).value.trim(), files = ds.map(s => SACH._thFile && SACH._thFile[s.id]).filter(Boolean);
      if (files.length < ds.length) { toast('File chưa tải xong, Thầy đợi chút rồi bấm lại', 'canh'); return false; }
      chepNgay(tin);
      let daChiaSe = false;
      try { if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, text: tin }); daChiaSe = true; } }
      catch (e) { if (e && e.name === 'AbortError') return false; }
      if (!daChiaSe) {
        files.forEach((f, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }, i * 600));
        toast('Đã tải file về máy & chép tin nhắn ✓ – kéo file vào Zalo rồi dán tin');
      } else toast('Đã gửi ✓ (tin nhắn cũng đã được chép sẵn)');
      if (k) { const o = thDaGui(); o[k.id] = homNay(); await luuCaiDat('th_da_gui', o); }
      ve();
    } }],
    khiMo: async n => {
      const tt = $('.th-tt', n), capTin = () => { const so = $$('[data-th]', n).filter(x => x.checked).length; const o = $('[name=tin]', n); if (!o.dataset.sua) o.value = tinTongHop(L, k, Array(so)); };
      $('[name=tin]', n).addEventListener('input', e => e.target.dataset.sua = 1);
      n.addEventListener('change', e => { if (e.target.matches('[data-th]')) { capTin(); chuanBi(); } });
      SACH._thFile = SACH._thFile || {};
      async function chuanBi() {
        const ds = $$('[data-th]', n).filter(x => x.checked).map(x => tatCa.find(s => s.id === Number(x.dataset.th)));
        try {
          for (const s of ds) {
            if (SACH._thFile[s.id]) continue;
            tt.textContent = `Đang tải ${s.ten}…`;
            const b = await sachFile(s, p => { tt.textContent = `Đang tải ${s.ten}… ${Math.round(p * 100)}%`; });
            SACH._thFile[s.id] = new File([b], `${s.ten.replace(/[\\/:*?"<>|]+/g, ' ').trim()}.pdf`, { type: 'application/pdf' });
          }
          tt.textContent = ds.length ? `✓ Sẵn sàng ${ds.length} file – bấm 📤 Gửi, chọn Zalo` : '';
        } catch (e) { tt.textContent = '⚠ Chưa tải được file: ' + (e.message || e); }
      }
      chuanBi();
    },
  });
}
HD_THEM.push({ 'th-gui': el => { const L = lopTheoId(Number(el.dataset.lop)); if (!L) return; moGuiTongHop(L, el.dataset.khoa ? S.khoa_hoc.find(k => k.id === Number(el.dataset.khoa)) : khoaHienTai(L.id)); } });
