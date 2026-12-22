/* =========================================================
   ĐĂNG KÝ MỚI (bản 10.28) · tab trong mục Học viên
   Đơn từ trang đăng ký học (repo dangky) về đây. Chỉ khi Thầy bấm "Nhận làm học viên"
   mới tạo hồ sơ học viên (điền sẵn từ đơn); Thầy tự xếp lớp sau.
   ========================================================= */
const DK = { ds: null, loc: 'moi', loi: '' };
const DK_TT = { moi: 'Mới', tu_van: 'Đang tư vấn', da_hoc: 'Đã học', khong_hoc: 'Không học' };
const dkSo9 = v => String(v || '').replace(/\D/g, '').slice(-9);
const dkHoa = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const dkNgay = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', ''); };   // 20/12/2026 10:00

async function dkTai() {
  if (typeof DBX === 'undefined' || !DBX || !DBX.sb) return false;
  try {
    const { data, error } = await DBX.sb.from('dang_ky').select('*').order('tao_luc', { ascending: false }).limit(300);
    if (error) throw error;
    DK.ds = data || []; DK.loi = '';
  } catch (e) { DK.ds = []; DK.loi = /dang_ky|relation|schema cache/i.test(e.message || '') ? 'chua-sql' : (e.message || 'lỗi'); }
  try { localStorage.setItem('gyq_dk_moi', String(DK.ds.filter(r => r.trang_thai === 'moi').length)); } catch (e) { }
  return true;
}
/* hồ sơ học viên điền sẵn từ đơn (chỉ dùng những gì người đăng ký đã điền) */
function dkHoSo(d, r) {
  const tuHoc = !d.nguoiHoc || d.nguoiHoc === 'Bản thân', xh = String(d.xungHo || '').trim();
  const nguoiDk = String(d.ten || '').trim(), tenHoc = tuHoc ? nguoiDk : (String(d.tenNguoiHoc || '').trim() || nguoiDk);
  const tenGoi = tuHoc ? (xh && xh !== 'bạn' ? dkHoa(xh) + ' ' + nguoiDk : nguoiDk) : tenHoc;
  const dong = [
    r && r.tao_luc ? `Đăng ký ngày ${dkNgay(r.tao_luc).slice(0, 10)}` : '',
    !tuHoc ? `Người đăng ký: ${xh ? dkHoa(xh) + ' ' : ''}${nguoiDk}${d.tuoi ? ' · người học ' + d.tuoi + ' tuổi' : ''} (liên hệ qua số/Gmail này)` : (d.doTuoi ? `Độ tuổi: ${d.doTuoi}` : ''),
    d.khoaHoc ? `Khoá muốn học: ${d.khoaHoc}` : '', d.trinhDo ? `Trình độ: ${d.trinhDo}` : '',
    d.hinhThuc ? `Hình thức: ${d.hinhThuc}${d.soNguoi ? ' · ' + d.soNguoi + ' người' : ''}` : '',
    d.lichRanh ? `Lịch rảnh: ${d.lichRanh}` : '', d.ghiChuLich ? `Ghi chú lịch: ${d.ghiChuLich}` : '', d.loiNhan ? `Lời nhắn: ${d.loiNhan}` : ''].filter(Boolean);
  return { ho_ten: tenHoc, ten_goi: tenGoi, sdt: String(d.zalo || '').trim(), email: String(d.gmail || '').trim().toLowerCase() || null, ngon_ngu: 'vi', muc_tieu: d.mucTieu || null, ghi_chu: dong.join('\n') };
}
const dkTen = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/^(chi|anh|co|chu|em|ban)\s+/i, '').trim().toLowerCase();
function dkTrung(d) {
  const mail = String(d.gmail || '').trim().toLowerCase(), z = dkSo9(d.zalo);
  const theoLienHe = (S.hoc_vien || []).find(h => (mail && h.email && String(h.email).trim().toLowerCase() === mail) || (z.length >= 9 && dkSo9(h.sdt) === z));
  if (theoLienHe) return theoLienHe;
  /* học viên Thầy tạo tay trước, chưa có số/Gmail → khớp theo tên (chỉ khi đúng 1 người trùng tên) */
  const tuHoc = !d.nguoiHoc || d.nguoiHoc === 'Bản thân', ten = dkTen(tuHoc ? d.ten : (d.tenNguoiHoc || d.ten));
  const ds = ten ? (S.hoc_vien || []).filter(h => (!h.sdt || !h.email) && (dkTen(h.ho_ten) === ten || dkTen(h.ten_goi) === ten)) : [];
  return ds.length === 1 ? ds[0] : null;
}
/* gắn đơn vào học viên có sẵn: điền thêm số Zalo / Gmail còn thiếu (không ghi đè thông tin đã có) */
async function dkBoSung(h, d) {
  const patch = {}, z = String(d.zalo || '').trim(), m = String(d.gmail || '').trim().toLowerCase();
  if (!h.sdt && z) patch.sdt = z;
  if (!h.email && m) patch.email = m;
  if (Object.keys(patch).length) await luu('hoc_vien', patch, h.id);
  return Object.keys(patch);
}
async function dkCapNhat(id, patch) {
  const { error } = await DBX.sb.from('dang_ky').update(patch).eq('id', id);
  if (error) throw error;
  const r = (DK.ds || []).find(x => x.id === id); if (r) Object.assign(r, patch);
  try { localStorage.setItem('gyq_dk_moi', String((DK.ds || []).filter(x => x.trang_thai === 'moi').length)); } catch (e) { }
  if (typeof veMenu === 'function') veMenu();
}

function vDangKy() {
  if (typeof DBX === 'undefined' || !DBX || !DBX.sb) return `<header class="dau-trang gon"><div><p class="mat-tren">Từ trang đăng ký học</p><h1>Đăng ký mới</h1></div></header><section class="the-giay">${oTrong('Mục này cần chế độ lưu trên Supabase (đang dùng bản lưu trên máy).')}</section>`;
  if (DK.ds === null) { dkTai().then(() => ve()); return `<p class="mo" style="padding:2rem">Đang tải đơn đăng ký…</p>`; }
  const dem = t => DK.ds.filter(r => r.trang_thai === t).length;
  const ds = DK.ds.filter(r => DK.loc === 'tat' ? true : r.trang_thai === DK.loc);
  const the = r => {
    const d = r.du_lieu || {}, tuHoc = !d.nguoiHoc || d.nguoiHoc === 'Bản thân', hv = r.hoc_vien_id ? (S.hoc_vien || []).find(h => h.id === r.hoc_vien_id) : null, trung = !hv && r.trang_thai !== 'da_hoc' ? dkTrung(d) : null;
    const dong = (n, v) => v ? `<p class="mo nho" style="margin:2px 0"><b>${n}:</b> ${esc(v)}</p>` : '';
    return `<article class="the-giay" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap"><div><h3 style="margin:0">${esc(tuHoc ? ((d.xungHo && d.xungHo !== 'bạn') ? dkHoa(d.xungHo) + ' ' : '') + (d.ten || '') : (d.tenNguoiHoc || d.ten || ''))}${!tuHoc ? ` <small class="mo">(người đăng ký: ${esc(d.ten || '')})</small>` : ''}</h3><p class="mo nho" style="margin:2px 0">${esc(dkNgay(r.tao_luc))} · <b>${esc(DK_TT[r.trang_thai] || r.trang_thai)}</b></p></div></div>
      ${dong('Khoá muốn học', d.khoaHoc)}${dong('Trình độ', d.trinhDo)}${dong('Hình thức', (d.hinhThuc || '') + (d.soNguoi ? ' · ' + d.soNguoi + ' người' : ''))}${dong('Mục tiêu', d.mucTieu)}${dong('Lịch rảnh', d.lichRanh)}${dong('Ghi chú lịch', d.ghiChuLich)}${!tuHoc ? dong('Người học', (d.tenNguoiHoc || '') + (d.tuoi ? ' · ' + d.tuoi + ' tuổi' : '')) : dong('Độ tuổi', d.doTuoi)}${dong('Lời nhắn', d.loiNhan)}
      <p class="mo nho" style="margin:6px 0 2px">📱 <a href="https://zalo.me/${encodeURIComponent(String(d.zalo || '').replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(d.zalo || '')}</a> · ✉ ${esc(d.gmail || '')}</p>
      ${hv ? `<p class="mo nho" style="margin:6px 0 2px">✓ Đã có hồ sơ: <b>${esc(hv.ten_goi || hv.ho_ten)}</b> (${esc(hv.ma || '')})</p>` : ''}
      ${trung ? `<p class="canh-bao" style="margin:8px 0">⚠ Có thể trùng với học viên <b>${esc(trung.ten_goi || trung.ho_ten)}</b> (${esc(trung.ma || '')}) – trùng Gmail hoặc số điện thoại.</p>` : ''}
      <div class="nhom-nut" style="margin-top:8px;flex-wrap:wrap">
        ${!hv && r.trang_thai !== 'da_hoc' ? (trung ? `<button class="nut chinh nho" data-act="dk-gan" data-id="${r.id}" data-hv="${trung.id}">Gắn vào ${esc(trung.ten_goi || trung.ho_ten)}</button><button class="nut nho" data-act="dk-nhan" data-id="${r.id}">Vẫn tạo hồ sơ mới</button>` : `<button class="nut chinh nho" data-act="dk-nhan" data-id="${r.id}">✅ Nhận làm học viên</button>`) : ''}
        ${r.trang_thai !== 'tu_van' && r.trang_thai !== 'da_hoc' ? `<button class="nut nho" data-act="dk-tt" data-id="${r.id}" data-tt="tu_van">💬 Đang tư vấn</button>` : ''}
        ${r.trang_thai !== 'khong_hoc' && r.trang_thai !== 'da_hoc' ? `<button class="nut nho" data-act="dk-tt" data-id="${r.id}" data-tt="khong_hoc">✖ Không học</button>` : ''}
        ${r.trang_thai === 'khong_hoc' || r.trang_thai === 'tu_van' ? `<button class="nut nho" data-act="dk-tt" data-id="${r.id}" data-tt="moi">↩ Đặt lại là mới</button>` : ''}
        <button class="nut nho" data-act="dk-xoa" data-id="${r.id}">Xoá</button></div></article>`;
  };
  return `<header class="dau-trang gon"><div><p class="mat-tren">Từ trang đăng ký học</p><h1>Đăng ký mới ${dem('moi') ? `<span class="dem-nho">${dem('moi')}</span>` : ''}</h1></div>
    <div class="nhom-nut"><button class="nut chinh" data-act="dk-tai">⟳ Tải lại</button></div></header>
  <p class="mo nho" style="margin:0 0 10px">Đơn chỉ thành hồ sơ học viên khi Thầy bấm <b>Nhận làm học viên</b>. Thầy tự xếp lớp sau ở mục Lớp học.</p>
  ${DK.loi === 'chua-sql' ? `<p class="bao-loi">⚠ Supabase chưa có bảng đăng ký: Thầy chạy file SQL 26 (26-dang-ky-moi.sql) trong Supabase → SQL Editor.</p>` : DK.loi ? `<p class="bao-loi">⚠ ${esc(DK.loi)}</p>` : ''}
  <nav class="phan-doan">${[['moi', `Mới (${dem('moi')})`], ['tu_van', `Đang tư vấn (${dem('tu_van')})`], ['da_hoc', `Đã học (${dem('da_hoc')})`], ['khong_hoc', `Không học (${dem('khong_hoc')})`], ['tat', `Tất cả (${DK.ds.length})`]].map(([v, c]) => `<button data-act="dk-loc" data-v="${v}" class="${DK.loc === v ? 'on' : ''}">${c}</button>`).join('')}</nav>
  ${ds.length ? ds.slice(0, 150).map(the).join('') : `<section class="the-giay">${oTrong(DK.loc === 'moi' ? 'Không có đơn mới 🎉' : 'Không có đơn nào ở mục này.')}</section>`}`;
}
const dkTim = id => (DK.ds || []).find(x => String(x.id) === String(id));
HD_THEM.push({
  'dk-loc': el => { DK.loc = el.dataset.v; ve(); },
  'dk-tai': async () => { DK.ds = null; ve(); },
  'dk-tt': async el => { const r = dkTim(el.dataset.id); if (!r) return; try { await dkCapNhat(r.id, { trang_thai: el.dataset.tt }); ve(); } catch (e) { baoLoi(e); } },
  'dk-nhan': async el => {
    const r = dkTim(el.dataset.id); if (!r) return; const hs = dkHoSo(r.du_lieu || {}, r);
    if (!hs.ho_ten) { toast('Đơn này thiếu tên người học', 'loi'); return; }
    if (!(await hoi(`Tạo hồ sơ học viên <b>${esc(hs.ten_goi)}</b> từ đơn đăng ký này?`, 'Tạo hồ sơ'))) return;
    try {
      const h = await luu('hoc_vien', hs);
      await dkCapNhat(r.id, { trang_thai: 'da_hoc', hoc_vien_id: h.id });
      toast(`Đã tạo ${h.ma || 'hồ sơ'} ✓ – Thầy xếp lớp sau nhé`); ve();
    } catch (e) { baoLoi(e); }
  },
  'dk-gan': async el => {
    const r = dkTim(el.dataset.id), h = (S.hoc_vien || []).find(x => String(x.id) === el.dataset.hv); if (!r || !h) return;
    try { const them = await dkBoSung(h, r.du_lieu || {}); await dkCapNhat(r.id, { trang_thai: 'da_hoc', hoc_vien_id: h.id }); toast(`Đã gắn đơn vào ${h.ten_goi || h.ho_ten}${them.length ? ' · đã điền ' + them.map(k => k === 'sdt' ? 'số Zalo' : 'Gmail').join(' + ') : ''} ✓`); ve(); } catch (e) { baoLoi(e); }
  },
  'dk-xoa': async el => {
    const r = dkTim(el.dataset.id); if (!r) return;
    if (!(await hoi('Xoá đơn đăng ký này? (Hồ sơ học viên đã tạo từ đơn vẫn giữ.)', 'Xoá', 'nguy'))) return;
    try { const { error } = await DBX.sb.from('dang_ky').delete().eq('id', r.id); if (error) throw error; DK.ds = DK.ds.filter(x => x.id !== r.id); ve(); } catch (e) { baoLoi(e); }
  },
});
/* sau khi web mở xong, tải ngầm 1 lần để hiện chấm "có đơn mới" ở mục Học viên */
setTimeout(() => { dkTai().then(ok => { if (ok && typeof veMenu === 'function') veMenu(); }); }, 9000);
