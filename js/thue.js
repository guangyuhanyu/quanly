/* =========================================================
   DOANH THU KHAI THUẾ (bản 10.31) – cá nhân kinh doanh dịch vụ dạy học
   · Doanh thu tính theo TIỀN ĐÃ THU (bảng thanh_toan, theo ngày ghi nhận khoản thu).
   · Bảng theo tháng / quý / năm, so với ngưỡng không chịu thuế.
   · Tải Excel: Sổ doanh thu (theo mẫu S1a-HKD: ngày ghi sổ, chứng từ, diễn giải, số tiền)
     + Tổng hợp theo tháng + Đối chiếu theo buổi đã dạy.
   Căn cứ (tại thời điểm làm, 12/2026): NĐ 68/2026/NĐ-CP sửa đổi bởi NĐ 141/2026/NĐ-CP –
   doanh thu năm từ 1 tỷ đồng trở xuống không nộp thuế GTGT, TNCN nhưng vẫn thông báo doanh thu
   (mẫu 01/TKN-CNKD) chậm nhất ngày 31/1 năm sau.
   ========================================================= */
const THUE = { nam: null };
const THUE_NGUONG = 1000000000;
function thueTongNam(nam) {
  const tu = `${nam}-01-01`, den = `${nam}-12-31`;
  const tt = (S.thanh_toan || []).filter(t => t.ngay >= tu && t.ngay <= den && Number(t.so_tien) > 0).sort((a, b) => a.ngay < b.ngay ? -1 : a.ngay > b.ngay ? 1 : (a.id || 0) - (b.id || 0));
  const thang = Array.from({ length: 12 }, () => 0);
  tt.forEach(t => { thang[Number(t.ngay.slice(5, 7)) - 1] += Number(t.so_tien) || 0; });
  const day = Array.from({ length: 12 }, () => 0);
  (S.buoi_hoc || []).filter(b => b.trang_thai === 'da_day' && b.tinh_phi !== false && b.ngay >= tu && b.ngay <= den).forEach(b => { day[Number(b.ngay.slice(5, 7)) - 1] += doanhThuBuoi(b) || 0; });
  const quy = [0, 1, 2, 3].map(q => thang.slice(q * 3, q * 3 + 3).reduce((s, x) => s + x, 0));
  return { tt, thang, quy, day, tong: thang.reduce((s, x) => s + x, 0), tongDay: day.reduce((s, x) => s + x, 0) };
}
function thueDienGiai(t) {
  const L = lopTheoId(t.lop_id), k = t.khoa_id ? khoaTheoId(t.khoa_id) : null;
  const ht = L && L.loai === 'thu';
  return [ht ? 'Thu phí buổi học thử' : 'Thu học phí', L && !ht ? 'lớp ' + L.ten : '', k ? 'khoá ' + k.ma : '', k && k.ghi_chu && ht ? k.ghi_chu.replace(/^Học thử\s*·?\s*/, '') : '', t.ghi_chu || ''].filter(Boolean).join(' · ');
}
function moThue() {
  const namNay = Number(homNay().slice(0, 4));
  if (!THUE.nam) THUE.nam = namNay;
  const ve_ = n => {
    const r = thueTongNam(THUE.nam), pt = Math.min(100, Math.round(r.tong / THUE_NGUONG * 100));
    const tenThang = i => `Tháng ${i + 1}`;
    $('.thue-noi', n).innerHTML = `
      <div class="nhom-nut" style="justify-content:space-between;align-items:center;margin-bottom:10px">
        <div class="nhom-nut"><button class="nut nho" data-thue-nam="-1">‹</button><b style="font-size:20px">Năm ${THUE.nam}</b><button class="nut nho" data-thue-nam="1" ${THUE.nam >= namNay ? 'disabled' : ''}>›</button></div>
        <div style="text-align:right"><div class="mo nho">Tổng doanh thu đã thu</div><b style="font-size:22px">${tien(r.tong)}</b></div></div>
      <div class="thanh-tien-do" style="height:10px;background:var(--kem-dam,#EBE6D0);border-radius:9px;overflow:hidden"><i style="display:block;height:100%;width:${pt}%;background:${r.tong > THUE_NGUONG ? '#CF3D2F' : '#49717E'}"></i></div>
      <p class="nho" style="margin:6px 0 12px">${r.tong <= THUE_NGUONG ? `Dưới ngưỡng ${tien(THUE_NGUONG)}/năm (${pt}%): không nộp thuế GTGT, TNCN, chỉ cần <b>thông báo doanh thu</b> (mẫu 01/TKN-CNKD) chậm nhất <b>31/1/${THUE.nam + 1}</b>.` : `<b style="color:#CF3D2F">Vượt ngưỡng ${tien(THUE_NGUONG)}/năm.</b> Thầy cần kê khai, nộp thuế theo quy định; nên hỏi cơ quan thuế hoặc kế toán.`}</p>
      <table class="bang gon"><thead><tr><th>Kỳ</th><th class="phai">Tiền đã thu</th><th class="phai">Theo buổi đã dạy <small class="mo">(đối chiếu)</small></th></tr></thead><tbody>
        ${[0, 1, 2, 3].map(q => `${[0, 1, 2].map(i => { const m = q * 3 + i; return `<tr><td>${tenThang(m)}</td><td class="phai">${r.thang[m] ? tien(r.thang[m]) : '<span class="mo">–</span>'}</td><td class="phai mo">${r.day[m] ? tien(r.day[m]) : '–'}</td></tr>`; }).join('')}
          <tr style="background:#F4EFE1"><td><b>Quý ${['I', 'II', 'III', 'IV'][q]}</b></td><td class="phai"><b>${tien(r.quy[q])}</b></td><td class="phai mo">${tien(r.day.slice(q * 3, q * 3 + 3).reduce((s, x) => s + x, 0))}</td></tr>`).join('')}
        <tr><td><b>Cả năm</b></td><td class="phai"><b>${tien(r.tong)}</b></td><td class="phai mo">${tien(r.tongDay)}</td></tr></tbody></table>
      <p class="mo nho" style="margin-top:10px">${r.tt.length} khoản thu. Doanh thu tính theo <b>ngày ghi nhận khoản thu</b> trong mục Thu học phí của từng lớp; cột "theo buổi đã dạy" chỉ để Thầy đối chiếu. Khoản thu nào ghi sai ngày, Thầy sửa ở trang lớp đó.</p>`;
  };
  moHop({
    tieuDe: '🧾 Doanh thu khai thuế', rong: true,
    noiDung: `<div class="thue-noi"></div>`,
    nut: [{ chu: 'Đóng', bam: () => { } }, { chu: '⤓ Tải sổ doanh thu (Excel)', kieu: 'chinh', bam: async () => { await thueXlsx(THUE.nam); return false; } }],
    khiMo: n => { ve_(n); n.addEventListener('click', e => { const b = e.target.closest('[data-thue-nam]'); if (!b) return; THUE.nam += Number(b.dataset.thueNam); ve_(n); }); },
  });
}
async function thueXlsx(nam) {
  try {
    const X = await slNapXlsx(), wb = X.utils.book_new(), r = thueTongNam(nam);
    /* Sổ doanh thu theo mẫu S1a-HKD */
    const so = [
      ['SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ'], ['(theo mẫu S1a-HKD)'], [],
      ['Họ tên cá nhân kinh doanh:', ''], ['Mã số thuế:', ''], ['Địa chỉ:', ''], ['Ngành nghề:', 'Dịch vụ dạy tiếng Trung (trực tuyến)'], [`Kỳ: Năm ${nam}`], [],
      ['Ngày ghi sổ', 'Số hiệu chứng từ', 'Ngày chứng từ', 'Diễn giải', 'Số tiền (đồng)'],
    ];
    for (let m = 0; m < 12; m++) {
      const ds = r.tt.filter(t => Number(t.ngay.slice(5, 7)) === m + 1);
      ds.forEach(t => so.push([ngayVN(t.ngay), t.ma || ('GD' + String(t.id).padStart(4, '0')), ngayVN(t.ngay), thueDienGiai(t), Number(t.so_tien) || 0]));
      if (ds.length) so.push(['', '', '', `Cộng tháng ${m + 1}`, r.thang[m]]);
    }
    so.push(['', '', '', `TỔNG CỘNG NĂM ${nam}`, r.tong]);
    so.push([], ['', '', '', 'Ngày …… tháng …… năm ……'], ['', '', '', 'Người lập sổ (ký, ghi rõ họ tên)']);
    const ws = X.utils.aoa_to_sheet(so);
    ws['!cols'] = [{ wch: 13 }, { wch: 16 }, { wch: 13 }, { wch: 60 }, { wch: 18 }];
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 4 } }];
    for (let i = 10; i < so.length; i++) { const c = ws[X.utils.encode_cell({ r: i, c: 4 })]; if (c && typeof c.v === 'number') c.z = '#,##0'; }
    X.utils.book_append_sheet(wb, ws, 'So doanh thu S1a');
    /* tổng hợp theo tháng, quý */
    const th = [['Kỳ', 'Doanh thu đã thu (đồng)', 'Theo buổi đã dạy – đối chiếu (đồng)']];
    for (let q = 0; q < 4; q++) {
      for (let i = 0; i < 3; i++) { const m = q * 3 + i; th.push([`Tháng ${m + 1}/${nam}`, r.thang[m], r.day[m]]); }
      th.push([`Quý ${['I', 'II', 'III', 'IV'][q]}/${nam}`, r.quy[q], r.day.slice(q * 3, q * 3 + 3).reduce((s, x) => s + x, 0)]);
    }
    th.push([`Cả năm ${nam}`, r.tong, r.tongDay], [], ['Ngưỡng không chịu thuế', THUE_NGUONG], ['Tình trạng', r.tong <= THUE_NGUONG ? 'Dưới ngưỡng: không nộp thuế GTGT, TNCN; thông báo doanh thu mẫu 01/TKN-CNKD' : 'Vượt ngưỡng: phải kê khai, nộp thuế']);
    const ws2 = X.utils.aoa_to_sheet(th); ws2['!cols'] = [{ wch: 26 }, { wch: 26 }, { wch: 34 }];
    Object.keys(ws2).forEach(a => { if (a[0] !== '!' && typeof ws2[a].v === 'number') ws2[a].z = '#,##0'; });
    X.utils.book_append_sheet(wb, ws2, 'Tong hop thang quy');
    const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
    taiFile(buf, `so-doanh-thu-${nam}-guangyu-hanyu.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    toast('Đã tải sổ doanh thu ✓');
  } catch (e) { baoLoi(e); }
}
HD_THEM.push({ 'thue-mo': () => moThue() });
