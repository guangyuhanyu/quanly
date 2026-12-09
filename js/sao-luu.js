/* =========================================================
   SAO LƯU 10.5 (thay phần sao lưu cũ trong app.js)
   · Mỗi tháng 1 lần (lần đầu mở web trên máy tính trong tháng mới) tự tải 2 file:
       guangyu-sao-luu-YYYY-MM.xlsx  – mỗi bảng 1 trang tính, tên cột tiếng Việt, để Thầy mở xem
       guangyu-sao-luu-YYYY-MM.json  – để khôi phục nguyên trạng vào web
   · Có thêm bảng bài làm học viên (bai_lam) và voucher (nếu có).
   · Khôi phục: xem trước số dòng từng bảng → chọn toàn bộ hoặc từng bảng → app tự tải bản sao lưu
     dữ liệu hiện tại trước → GỘP vào (thêm lại / sửa đúng dòng trong file, KHÔNG xoá dòng mới tạo sau).
   · Quá 35 ngày chưa có bản nào → ô Cần làm nhắc.
   ========================================================= */
const SL_THEM = ['bai_lam', 'voucher'];           // bảng không nằm trong S, lấy thẳng từ Supabase
const SL_TEN = { bang_gia: 'Bảng giá', hoc_vien: 'Học viên', lop: 'Lớp', lop_hoc_vien: 'Lớp – học viên', khoa_hoc: 'Khoá học', buoi_hoc: 'Buổi học',
  thanh_toan: 'Thanh toán', cong_viec: 'Công việc', cai_dat: 'Cài đặt', thoi_quen: 'Thói quen', thoi_quen_nhat_ky: 'Nhật ký thói quen', chi_tieu: 'Chi tiêu',
  so_tu: 'Sổ từ', bai_lam: 'Bài làm học viên', voucher: 'Voucher' };
const SL_COT = { id: 'ID', ma: 'Mã', ten: 'Tên', ho_ten: 'Họ tên', ten_goi: 'Tên gọi', ngay: 'Ngày', ghi_chu: 'Ghi chú', lop_id: 'ID lớp', hoc_vien_id: 'ID học viên',
  khoa_id: 'ID khoá', so_tien: 'Số tiền', hinh_thuc: 'Hình thức', hoc_phi: 'Học phí', hoc_phi_goc: 'Học phí gốc', so_buoi: 'Số buổi', thoi_luong_phut: 'Thời lượng (phút)',
  ngay_bat_dau: 'Ngày bắt đầu', gio_bat_dau: 'Giờ bắt đầu', trang_thai: 'Trạng thái', noi_dung: 'Nội dung', sdt: 'Số điện thoại', ngay_sinh: 'Ngày sinh', email: 'Email',
  ma_hv: 'Mã học viên', giao_trinh: 'Giáo trình', lich_hoc: 'Lịch học', muc_tieu: 'Mục tiêu', ket_thuc: 'Đã kết thúc', dang_hoat_dong: 'Đang học',
  nhom: 'Nhóm', mo_ta: 'Mô tả', ten_zh: 'Tên tiếng Trung', don_gia_gio: 'Đơn giá / giờ', tu: 'Từ', py: 'Pinyin', nghia: 'Nghĩa', nguon: 'Nguồn',
  bai: 'Bài', diem: 'Điểm', sach: 'Sách', nhan_xet: 'Nhận xét', created_at: 'Tạo lúc', khoa: 'Khoá', gia_tri: 'Giá trị', phan_tram: 'Phần trăm', het_han: 'Hết hạn' };
const SL_KHOA = { lop_hoc_vien: 'lop_id,hoc_vien_id', cai_dat: 'khoa', bai_lam: 'khoa' };
const slThang = () => homNay().slice(0, 7);

async function slLayThem() {
  const o = {}; if (DBX.mode !== 'supabase') return o;
  for (const t of SL_THEM) {
    try { const { data, error } = await DBX.sb.from(t).select('*'); if (!error) o[t] = data || []; } catch (e) { }
  }
  return o;
}
async function slDuLieu() {
  const du = { phien_ban: 2, ung_dung: 'guangyu-quanly', xuat_luc: new Date().toISOString() };
  BANG.forEach(t => du[t] = S[t]);
  try { const anh = await DBX.tatCaAnh(); if (anh.length) du.cai_dat = [...S.cai_dat.filter(r => !r.khoa.startsWith('anh:')), ...anh]; } catch (e) { toast('Không lấy được ảnh để sao lưu, file chỉ có dữ liệu chữ', 'canh'); }
  Object.assign(du, await slLayThem());
  return du;
}
let _xlsx = null;
function slNapXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (_xlsx) return _xlsx;
  _xlsx = new Promise((ok, loi) => { const s = document.createElement('script'); s.src = 'vendor/xlsx.full.min.js'; s.onload = () => ok(window.XLSX); s.onerror = () => { _xlsx = null; loi(new Error('Không tải được bộ tạo Excel (mất mạng?)')); }; document.head.appendChild(s); });
  return _xlsx;
}
const slO = v => v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : v;
async function slXlsx(du, ten) {
  const X = await slNapXlsx(), wb = X.utils.book_new();
  [...BANG, ...SL_THEM].forEach(t => {
    const rows = (du[t] || []).filter(r => !(t === 'cai_dat' && String(r.khoa || '').startsWith('anh:')));
    const cot = [...new Set(rows.flatMap(r => Object.keys(r)))];
    const aoa = [cot.map(c => SL_COT[c] || c), ...rows.map(r => cot.map(c => slO(r[c])))];
    const ws = X.utils.aoa_to_sheet(aoa.length > 1 ? aoa : [['(trống)']]);
    ws['!cols'] = cot.map(c => ({ wch: Math.min(40, Math.max(8, (SL_COT[c] || c).length + 2)) }));
    X.utils.book_append_sheet(wb, ws, (SL_TEN[t] || t).slice(0, 31));
  });
  const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
  taiFile(buf, ten, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
/* tải bản sao lưu: json (+ xlsx) */
async function saoLuu(chiJson) {
  const du = await slDuLieu(), goc = `guangyu-sao-luu-${homNay()}`;
  taiFile(JSON.stringify(du, null, 1), goc + '.json', 'application/json');
  if (!chiJson) { try { await new Promise(r => setTimeout(r, 600)); await slXlsx(du, goc + '.xlsx'); } catch (e) { toast(e.message, 'canh'); } }
  await luuCaiDat('lan_sao_luu', new Date().toISOString()); ve();
  return du;
}
async function xuatXlsx() { try { const du = await slDuLieu(); await slXlsx(du, `guangyu-du-lieu-${homNay()}.xlsx`); toast('Đã tải file Excel ✓'); } catch (e) { baoLoi(e); } }

/* tự sao lưu mỗi tháng (máy tính) */
function tuSaoLuu() {
  try {
    if (DBX.mode !== 'supabase' || window.innerWidth <= 760 || localStorage.getItem('gyq_tu_sao_luu') === 'tat' || CHI_DOC) return;
    const lan = caiDat('lan_sao_luu', null); if (lan && lan.slice(0, 7) === slThang()) return;
    setTimeout(async () => { try { await saoLuu(); toast(`Đã tự tải bản sao lưu tháng ${Number(slThang().slice(5))} (Excel + file khôi phục) vào thư mục Tải về ✓`); } catch (e) { } }, 3000);
  } catch (e) { }
}
/* nhắc khi quá 35 ngày chưa sao lưu (VD chỉ mở web trên điện thoại) */
function slCanNhac() { const lan = caiDat('lan_sao_luu', null); return DBX.mode === 'supabase' && (!lan || Date.now() - new Date(lan).getTime() > 35 * 864e5); }

/* ---------- khôi phục: chọn bảng, gộp vào ---------- */
async function khoiPhuc(file) {
  let du; try { du = JSON.parse(await file.text()); } catch (e) { return baoLoi(new Error('File này không đọc được')); }
  if (!du || du.ung_dung !== 'guangyu-quanly') return baoLoi(new Error('File không phải bản sao lưu của web này'));
  const ds = [...BANG, ...SL_THEM].filter(t => Array.isArray(du[t]) && du[t].length);
  const ngay = du.xuat_luc ? new Date(du.xuat_luc).toLocaleString('vi-VN') : '';
  moHop({
    tieuDe: '⤒ Khôi phục từ file sao lưu',
    noiDung: `<p>File <b>${esc(file.name)}</b>${ngay ? ` · sao lưu lúc ${esc(ngay)}` : ''}</p>
      <p class="mo nho">Chọn bảng cần khôi phục. App <b>gộp</b> dữ liệu trong file vào: dòng bị xoá sẽ được thêm lại, dòng bị sửa sẽ trở về như trong file; dòng Thầy tạo sau ngày sao lưu vẫn giữ nguyên. Trước khi ghi, app tự tải 1 bản sao lưu dữ liệu hiện tại để lỡ chọn nhầm vẫn quay lại được.</p>
      <label class="hop-chon-dong"><input type="checkbox" data-sl-het checked> <b>Toàn bộ</b></label>
      <div class="sl-ds">${ds.map(t => `<label class="hop-chon-dong"><input type="checkbox" data-sl-bang="${t}" checked> ${esc(SL_TEN[t] || t)} <small class="mo">· ${du[t].length} dòng${S[t] ? ` (hiện có ${S[t].length})` : ''}</small></label>`).join('')}</div>`,
    nut: [{ chu: 'Huỷ', bam: () => { } }, { chu: 'Khôi phục', kieu: 'nguy', bam: async n => {
      const chon = [...n.querySelectorAll('[data-sl-bang]:checked')].map(x => x.dataset.slBang);
      if (!chon.length) { toast('Chưa chọn bảng nào', 'canh'); return false; }
      await slGop(du, chon);
    } }],
    khiMo: n => {
      const het = n.querySelector('[data-sl-het]');
      het.addEventListener('change', () => n.querySelectorAll('[data-sl-bang]').forEach(x => x.checked = het.checked));
      n.addEventListener('change', e => { if (e.target.dataset.slBang) het.checked = [...n.querySelectorAll('[data-sl-bang]')].every(x => x.checked); });
    },
  });
}
async function slGop(du, chon) {
  $('#man-cho').classList.add('hien'); $('#man-cho p').textContent = 'Đang tải bản sao lưu dữ liệu hiện tại…';
  try {
    const hienTai = await slDuLieu();
    taiFile(JSON.stringify(hienTai, null, 1), `guangyu-truoc-khi-khoi-phuc-${homNay()}.json`, 'application/json');
    if (DBX.mode !== 'supabase') {   // dữ liệu trên máy: thay các bảng đã chọn
      const moi = { ...hienTai }; chon.forEach(t => { if (BANG.includes(t)) moi[t] = du[t]; });
      await DBX.replaceAll(moi);
    } else {
      if (typeof lamSachSaoLuu === 'function') du = lamSachSaoLuu(du);
      const thuTu = [...BANG, ...SL_THEM]; chon.sort((a, b) => thuTu.indexOf(a) - thuTu.indexOf(b));
      for (const t of chon) {
        $('#man-cho p').textContent = `Đang khôi phục ${SL_TEN[t] || t}…`;
        let rows = (du[t] || []).map(r => { const x = { ...r }; if (MA[t]) delete x.ma; return x; });   // cột mã do Supabase tự sinh
        if (t === 'khoa_hoc') rows.sort((a, c) => a.id - c.id);
        for (let i = 0; i < rows.length; i += 200) {
          const { error } = await DBX.sb.from(t).upsert(rows.slice(i, i + 200), { onConflict: SL_KHOA[t] || 'id' });
          if (error) throw new Error(`${SL_TEN[t] || t}: ${error.message}`);
        }
      }
    }
    if (DBX.mode === 'supabase') { const { error } = await DBX.sb.rpc('dong_bo_ma'); if (error) console.warn('dong_bo_ma', error); }
    await taiLai(); toast(`Đã khôi phục ${chon.length} bảng ✓ (bản sao lưu trước khi khôi phục đã tải về máy)`);
  } catch (e) { baoLoi(e); } finally { $('#man-cho').classList.remove('hien'); }
}
HD_THEM.push({ 'sao-luu-xlsx': () => xuatXlsx(), 'sao-luu-ngay': async () => { try { await saoLuu(); toast('Đã tải bản sao lưu ✓'); } catch (e) { baoLoi(e); } } });
