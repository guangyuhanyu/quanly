/* =========================================================
   BỐ CỤC TRANG HÔM NAY (bản 7.5)
   Thầy tự xếp thứ tự, ẩn/hiện, chọn khung: 'ca' (cả hàng) | 'trai' | 'phai'.
   Các khối 'trai'/'phai' liền nhau được gom thành 2 cột.
   Lưu: cai_dat 'bo_cuc_hom_nay' = { ds: [{ id, khung }], an: [id] }
   ========================================================= */
const goiHam = (ten, ...a) => (typeof window[ten] === 'function' ? window[ten](...a) : '');
const GOP_CAN_LAM = ['nhac-toi', 'tin', 'tong-ket-lop', 'hoc-vien', 'sao-luu', 'chi-thang', 'tien-nong', 'tong-ket-tuan'];
const KHOI_HN = [
  { id: 'can-lam', ben: 'chung', ten: 'Cần làm hôm nay (gộp mọi lời nhắc)', khung: 'ca', f: () => goiHam('khoiCanLam') },
  { id: 'nhac-toi', ben: 'ca', ten: 'Nhắc buổi tối (thói quen, chi tiêu)', khung: 'ca', an: true, f: () => goiHam('nhacToiHomNay') },
  { id: 'tin', ben: 'day', ten: 'Gợi ý tin nhắn cần gửi', khung: 'ca', an: true, f: () => goiHam('tinHomNay') },
  { id: 'dem-nguoc', ben: 'ca', ten: 'Đếm ngược', khung: 'ca', f: () => goiHam('theDemNguoc') },
  { id: 'lich', ben: 'day', ten: 'Lịch dạy hôm nay & 7 ngày tới', khung: 'ca', f: () => khoiLichHomNay() },
  { id: 'tong-ket-lop', ben: 'day', ten: 'Tổng kết lớp / gia hạn', khung: 'ca', an: true, f: () => goiHam('theTongKetHomNay') },
  { id: 'hoc-vien', ben: 'day', ten: 'Học viên (sinh nhật, lời nhắn…)', khung: 'ca', an: true, f: () => goiHam('hsHomNay') },
  { id: 'chiem-tinh', ben: 'ca', ten: 'Chiêm tinh hôm nay', khung: 'ca', f: () => goiHam('theChiemTinhHomNay') },
  { id: 'o-so', ben: 'day', ten: 'Ô số liệu (buổi tuần, thu nhập…)', khung: 'ca', f: () => khoiOSoHomNay() },
  { id: 'viec', ben: 'day', ten: 'Việc cần làm', khung: 'trai', f: () => khoiViecHomNay() },
  { id: 'thoi-quen', ben: 'ca', ten: 'Thói quen hôm nay', khung: 'phai', f: () => khoiThoiQuenHomNay() },
  { id: 'sao-luu', ben: 'day', ten: 'Nhắc sao lưu dữ liệu', khung: 'phai', an: true, f: () => goiHam('nhacSaoLuu') },
  { id: 'chi-thang', ben: 'ca', ten: 'Tổng kết chi tiêu tháng trước', khung: 'phai', an: true, f: () => goiHam('ctHomNay') },
  { id: 'tien-nong', ben: 'ca', ten: 'Tiền nong cần để ý (chi cố định, đáo hạn)', khung: 'phai', an: true, f: () => goiHam('viHomNay') },
  { id: 'manifest', ben: 'ca', ten: 'Manifest', khung: 'phai', f: () => goiHam('mfHomNay') },
  { id: 'ky-niem', ben: 'ca', ten: 'Kỷ niệm', khung: 'phai', f: () => goiHam('knHomNay') },
  { id: 'tong-ket-tuan', ben: 'ca', ten: 'Tổng kết tuần', khung: 'phai', an: true, f: () => goiHam('tongKetHomNay') },
  { id: 'muc-tieu', ben: 'ca', ten: 'Mục tiêu', khung: 'phai', f: () => goiHam('mtHomNay') },
  { id: 'quy', ben: 'ca', ten: 'Quỹ tiết kiệm', khung: 'phai', f: () => goiHam('quyHomNay') },
  { id: 'outfit', ben: 'ca', ten: 'Gợi ý trang phục', khung: 'phai', f: () => goiHam('stOutfitHomNay') },
  /* khối thêm, mặc định ẩn */
  { id: 'vi-tien', ben: 'ca', ten: 'Ví & tiền thật của Thầy', khung: 'ca', an: true, f: () => goiHam('theViTaiSan') },
  { id: 'chi-co-dinh', ben: 'ca', ten: 'Chi cố định tháng này', khung: 'phai', an: true, f: () => goiHam('theCoDinh', homNay().slice(0, 7)) },
  { id: 'tai-san', ben: 'ca', ten: 'Biểu đồ tài sản', khung: 'ca', an: true, f: () => goiHam('bieuDoTaiSan') },
];
const khoiTheoId = id => KHOI_HN.find(k => k.id === id);
function boCucHN() {
  const luu = caiDat('bo_cuc_hom_nay', null);
  if (!luu || !Array.isArray(luu.ds)) return { ds: KHOI_HN.filter(k => !k.an).map(k => ({ id: k.id, khung: k.khung })), an: KHOI_HN.filter(k => k.an).map(k => k.id) };
  let ds = luu.ds.filter(x => khoiTheoId(x.id)), an = (luu.an || []).filter(id => khoiTheoId(id) && !ds.some(x => x.id === id));
  if (!ds.some(x => x.id === 'can-lam') && !an.includes('can-lam')) {   // bố cục lưu trước bản 7.9: thêm ô Cần làm lên đầu, ẩn các ô nhắc đã gộp
    ds = [{ id: 'can-lam', khung: 'ca' }, ...ds.filter(x => !GOP_CAN_LAM.includes(x.id))]; an = [...new Set([...an, ...GOP_CAN_LAM])];
  }
  KHOI_HN.forEach(k => { if (!ds.some(x => x.id === k.id) && !an.includes(k.id)) (k.an ? an.push(k.id) : ds.push({ id: k.id, khung: k.khung })); });   // khối mới ở bản sau
  return { ds, an };
}
function veBoCucHN() {
  const { ds } = boCucHN(), ra = []; let nhom = null, ben = typeof BEN !== 'undefined' ? BEN : 'day';
  const chay = k => { try { return k.f() || ''; } catch (e) { console.error(k.id, e); return ''; } };
  ds.forEach(x => {
    const k = khoiTheoId(x.id); if (k.ben && k.ben !== 'chung' && k.ben !== ben) return;
    const h = chay(k); if (!h.trim()) return;
    if (x.khung === 'ca') { if (nhom) { ra.push(nhom); nhom = null; } ra.push(`<div class="bc-khoi" data-khoi="${k.id}">${h}</div>`); }
    else { nhom = nhom || { trai: [], phai: [] }; nhom[x.khung === 'trai' ? 'trai' : 'phai'].push(`<div class="bc-khoi" data-khoi="${k.id}">${h}</div>`); }
  });
  if (nhom) ra.push(nhom);
  const noi = typeof khoiNoiBen === 'function' ? khoiNoiBen() : ''; if (noi) ra.push(noi);
  return ra.map(r => typeof r === 'string' ? r : !r.trai.length || !r.phai.length ? `<div class="bc-mot">${[...r.trai, ...r.phai].join('')}</div>` : `<div class="luoi-2 bc-hai"><div class="bc-cot">${r.trai.join('')}</div><div class="bc-cot">${r.phai.join('')}</div></div>`).join('');
}

/* ---------- hộp sắp xếp ---------- */
function moSapXepHN() {
  let { ds, an } = boCucHN(); ds = ds.map(x => ({ ...x })); an = [...an];
  const KH = [['ca', 'Cả hàng'], ['trai', 'Cột trái'], ['phai', 'Cột phải']];
  const ve = n => {
    $('.bc-ds', n).innerHTML = ds.map((x, i) => `<li class="bc-dong" draggable="true" data-i="${i}"><span class="bc-keo" title="Kéo để đổi chỗ">⠿</span><b>${({ day: '🏮 ', ca: '🌿 ' })[khoiTheoId(x.id).ben] || ''}${esc(khoiTheoId(x.id).ten)}</b>
      <select data-khung="${i}" aria-label="Khung">${KH.map(([v, t]) => `<option value="${v}" ${x.khung === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <span class="bc-nut"><button type="button" class="nut-tron nho" data-len="${i}" ${i ? '' : 'disabled'} aria-label="Lên">↑</button><button type="button" class="nut-tron nho" data-xuong="${i}" ${i < ds.length - 1 ? '' : 'disabled'} aria-label="Xuống">↓</button><button type="button" class="nut nho" data-an="${i}">Ẩn</button></span></li>`).join('');
    $('.bc-an', n).innerHTML = an.length ? an.map(id => `<li class="bc-dong an"><b>${esc(khoiTheoId(id).ten)}</b><button type="button" class="nut nho chinh" data-hien="${esc(id)}">＋ Thêm</button></li>`).join('') : '<li class="mo nho">Không có khối nào đang ẩn.</li>';
  };
  moHop({
    tieuDe: '⚙ Sắp xếp trang Hôm nay', rong: true,
    noiDung: `<p class="mo nho">Kéo ⠿ hoặc bấm ↑ ↓ để đổi thứ tự. "Cột trái / Cột phải": các khối liền nhau sẽ xếp thành 2 cột. Khối không có nội dung hôm nay sẽ tự ẩn.</p>
      <ol class="bc-ds"></ol><h4 class="bc-tieu">Khối đang ẩn</h4><ul class="bc-an"></ul>`,
    nut: [{ chu: 'Về mặc định', trai: true, bam: async () => { await luuCaiDat('bo_cuc_hom_nay', null); toast('Đã trả về bố cục mặc định'); ve_(); } },
      { chu: 'Huỷ' }, { chu: 'Lưu', kieu: 'chinh', bam: async () => { await luuCaiDat('bo_cuc_hom_nay', { ds, an }); toast('Đã lưu bố cục ✓'); ve_(); } }],
    khiMo: n => {
      ve(n); let keo = null;
      n.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
        if (d.len) { const i = +d.len; [ds[i - 1], ds[i]] = [ds[i], ds[i - 1]]; }
        else if (d.xuong) { const i = +d.xuong; [ds[i + 1], ds[i]] = [ds[i], ds[i + 1]]; }
        else if (d.an) { an.push(ds[+d.an].id); ds.splice(+d.an, 1); }
        else if (d.hien) { an = an.filter(x => x !== d.hien); ds.push({ id: d.hien, khung: khoiTheoId(d.hien).khung }); }
        else return;
        ve(n);
      });
      n.addEventListener('change', e => { if (e.target.dataset.khung != null) ds[+e.target.dataset.khung].khung = e.target.value; });
      n.addEventListener('dragstart', e => { const li = e.target.closest('.bc-dong[data-i]'); if (li) { keo = +li.dataset.i; li.classList.add('dang-keo'); } });
      n.addEventListener('dragover', e => { if (keo != null && e.target.closest('.bc-dong[data-i]')) e.preventDefault(); });
      n.addEventListener('drop', e => { const li = e.target.closest('.bc-dong[data-i]'); if (keo == null || !li) return; e.preventDefault(); const den = +li.dataset.i, [x] = ds.splice(keo, 1); ds.splice(den, 0, x); keo = null; ve(n); });
      n.addEventListener('dragend', () => { keo = null; $$('.dang-keo', n).forEach(x => x.classList.remove('dang-keo')); });
    },
  });
}
const ve_ = () => ve();
function ngamTranh() {
  if (document.body.classList.contains('ngam-tranh')) return;
  setTimeout(() => {
    document.body.classList.add('ngam-tranh');
    const goi = document.createElement('div'); goi.className = 'ngam-goi'; goi.textContent = 'Chạm vào đâu cũng được để quay lại'; document.body.appendChild(goi);
    const thoat = e => { if (e.type === 'keydown' && e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); document.body.classList.remove('ngam-tranh'); goi.remove(); ['click', 'keydown'].forEach(t => document.removeEventListener(t, thoat, true)); };
    setTimeout(() => ['click', 'keydown'].forEach(t => document.addEventListener(t, thoat, true)), 50);
  }, 200);
}
const HD_BC = { 'bc-sap-xep': () => moSapXepHN(), 'ngam-tranh': () => ngamTranh() };
