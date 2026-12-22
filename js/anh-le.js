/* =========================================================
   ẢNH STORY CHÚC MỪNG LỄ (bản 10.37)
   15 ảnh pastel 1080×1920 trong thư mục le/ · Thầy tải hoặc chép ảnh để đăng story.
   Trước dịp lễ 3 ngày, mục "Cần làm hôm nay" nhắc Thầy chuẩn bị ảnh.
   ========================================================= */
const ANH_LE = [
  { id: '01-tet-duong-lich', ten: 'Tết Dương lịch', dl: '01-01' },
  { id: '02-le-tinh-nhan', ten: 'Lễ Tình nhân', dl: '02-14' },
  { id: '03-giao-thua', ten: 'Giao thừa', gt: true },
  { id: '04-tet-nguyen-dan', ten: 'Tết Nguyên đán', al: [1, 1] },
  { id: '05-tet-nguyen-tieu', ten: 'Tết Nguyên tiêu', al: [1, 15] },
  { id: '06-quoc-te-phu-nu', ten: 'Quốc tế Phụ nữ 8/3', dl: '03-08' },
  { id: '07-30-4-1-5', ten: 'Lễ 30/4 – 1/5', dl: '04-30' },
  { id: '08-quoc-te-thieu-nhi', ten: 'Quốc tế Thiếu nhi 1/6', dl: '06-01' },
  { id: '09-tet-doan-ngo', ten: 'Tết Đoan Ngọ', al: [5, 5] },
  { id: '10-that-tich', ten: 'Lễ Thất tịch', al: [7, 7] },
  { id: '11-quoc-khanh', ten: 'Quốc khánh 2/9', dl: '09-02' },
  { id: '12-trung-thu', ten: 'Tết Trung thu', al: [8, 15] },
  { id: '13-phu-nu-viet-nam', ten: 'Phụ nữ Việt Nam 20/10', dl: '10-20' },
  { id: '14-nha-giao-viet-nam', ten: 'Ngày Nhà giáo 20/11', dl: '11-20' },
  { id: '15-giang-sinh', ten: 'Giáng sinh', dl: '12-24' },
];
const ANH_LE_V = '10.42';
function leTrungNgay(x, ymd) {
  if (x.dl) return ymd.slice(5) === x.dl;
  try {
    if (x.gt) { const m = AL.cua(congNgay(ymd, 1)); return m.ngay === 1 && m.thang === 1 && !m.nhuan; }
    const a = AL.cua(ymd); return !a.nhuan && a.thang === x.al[0] && a.ngay === x.al[1];
  } catch (e) { return false; }
}
/* các dịp trong n ngày tới (0 = hôm nay) */
function leSapToi(n = 3) {
  const hn = homNay(), ra = [];
  for (let i = 0; i <= n; i++) { const d = congNgay(hn, i); ANH_LE.forEach(x => { if (leTrungNgay(x, d)) ra.push({ ...x, ngay: d, con: i }); }); }
  return ra;
}
function moAnhLe(chon) {
  const sap = leSapToi(30), dau = chon || (sap[0] && sap[0].id) || ANH_LE[0].id;
  const h = moHop({
    tieuDe: '🎉 Ảnh story chúc mừng lễ', rong: true,
    noiDung: `<p class="mo nho">Ảnh dọc 1080×1920 đăng thẳng lên story Zalo, Facebook, Instagram. Chọn dịp rồi <b>Tải ảnh</b> hoặc <b>Chép ảnh</b> để dán.</p>
      <div class="al-khung" style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:18px;align-items:start">
        <div class="al-luoi" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px">${ANH_LE.map(x => { const s = sap.find(y => y.id === x.id); return `<button type="button" data-al="${x.id}" style="border:2px solid transparent;border-radius:12px;padding:4px;background:#fff;cursor:pointer;text-align:center;font-size:12px;line-height:1.3">
          <img src="le/nho-${x.id}.jpg?v=${ANH_LE_V}" alt="" style="width:100%;border-radius:8px;display:block">${esc(x.ten)}${s ? `<br><b style="color:#CF3D2F">${s.con === 0 ? 'hôm nay' : 'còn ' + s.con + ' ngày'}</b>` : ''}</button>`; }).join('')}</div>
        <div class="al-xem"><img data-al-to alt="" style="width:100%;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.15)">
          <button class="nut chinh rong" data-al-tai style="margin-top:10px">⤓ Tải ảnh</button><button class="nut rong" data-al-chep style="margin-top:8px">⧉ Chép ảnh (dán vào Zalo)</button><p class="mo nho" data-al-tt></p></div>
      </div>`,
    nut: [{ chu: 'Đóng', bam: () => { } }],
  });
  const n = h.nen; let cur = dau;
  const ve = id => { cur = id; n.querySelectorAll('[data-al]').forEach(b => b.style.borderColor = b.dataset.al === id ? '#CF3D2F' : 'transparent'); n.querySelector('[data-al-to]').src = `le/${id}.jpg?v=${ANH_LE_V}`; n.querySelector('[data-al-tt]').textContent = ''; };
  const layBlob = async png => {
    const b = await (await fetch(`le/${cur}.jpg?v=${ANH_LE_V}`)).blob(); if (!png) return b;
    const img = await createImageBitmap(b), c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  };
  n.addEventListener('click', async e => {
    const b = e.target.closest('[data-al]'); if (b) return ve(b.dataset.al);
    const tt = n.querySelector('[data-al-tt]');
    if (e.target.closest('[data-al-tai]')) { taiFile(await layBlob(false), `story-${cur}.jpg`, 'image/jpeg'); tt.textContent = 'Đã tải ảnh ✓'; }
    else if (e.target.closest('[data-al-chep]')) {
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': layBlob(true) })]); tt.textContent = 'Đã chép ảnh – mở Zalo và dán ✓'; }
      catch (er) { tt.textContent = 'Trình duyệt chưa cho chép ảnh – Thầy bấm Tải ảnh nhé'; }
    }
  });
  if (innerWidth < 700) n.querySelector('.al-khung').style.gridTemplateColumns = '1fr';
  ve(dau);
}
HD_THEM.push({ 'anh-le': el => moAnhLe(el.dataset.id) });
