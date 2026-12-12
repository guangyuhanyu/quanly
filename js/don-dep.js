/* =====================================================================
   don-dep.js · (10.10) Tự dọn ảnh "ghi chú bài giảng" (nút 📤) cũ hơn 6 tháng
   Kho ảnh Supabase gói miễn phí ~1 GB → mỗi tháng app tự xoá ảnh + dòng ghi_chu_buoi quá 6 tháng.
   Chạy âm thầm khi Thầy mở app (đã đăng nhập), tối đa 1 lần / 25 ngày. Cần SQL 19 (quyền đọc danh sách ảnh để xoá).
   Ghi âm học viên nằm trên Google Drive → do file Apps Script "Dọn ghi âm" lo (tools/gs/don-ghi-am.gs).
   ===================================================================== */
const DD_THANG = 6;
function ddMoc() { const d = new Date(); d.setMonth(d.getMonth() - DD_THANG); return d2s(d); }
async function donGhiChu(epBuoc) {
  try {
    if (DBX.mode !== 'supabase' || CHI_DOC) return;
    const lan = caiDat('lan_don_ghi_chu', null);
    if (!epBuoc && lan && Date.now() - new Date(lan).getTime() < 25 * 864e5) return;
    const sb = DBX.sb, moc = ddMoc();
    const r = await sb.from('ghi_chu_buoi').select('id,duong_dan').lt('ngay', moc).limit(1000);
    if (r.error) { if (/relation|does not exist|schema cache/i.test(r.error.message || '')) return; throw r.error; }
    const ds = r.data || [];
    for (let i = 0; i < ds.length; i += 100) {
      const lo = ds.slice(i, i + 100);
      const rm = await sb.storage.from('ghi-chu').remove(lo.map(x => x.duong_dan));
      if (rm.error) throw rm.error;
      const del = await sb.from('ghi_chu_buoi').delete().in('id', lo.map(x => x.id));
      if (del.error) throw del.error;
    }
    /* giọng nói sửa bài (kho 'nhan-xet', thư mục theo tháng YYYY-MM) */
    let am = 0;
    try {
      const th = moc.slice(0, 7), ls = await sb.storage.from('nhan-xet').list('', { limit: 200 });
      for (const tm of (ls.data || []).filter(o => /^\d{4}-\d{2}$/.test(o.name) && o.name < th)) {
        const f = await sb.storage.from('nhan-xet').list(tm.name, { limit: 1000 });
        const ps = (f.data || []).filter(o => o.id).map(o => tm.name + '/' + o.name);
        for (let i = 0; i < ps.length; i += 100) { const rm = await sb.storage.from('nhan-xet').remove(ps.slice(i, i + 100)); if (!rm.error) am += Math.min(100, ps.length - i); }
      }
    } catch (e) { }
    await luuCaiDat('lan_don_ghi_chu', new Date().toISOString());
    if (am) toast(`🧹 Đã dọn ${am} đoạn giọng nói sửa bài cũ hơn ${DD_THANG} tháng`);
    if (ds.length) toast(`🧹 Đã dọn ${ds.length} ảnh ghi chú bài giảng cũ hơn ${DD_THANG} tháng (trước ${ngayVN(moc)})`);
  } catch (e) { console.warn('don-ghi-chu', e); }
}
