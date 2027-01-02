/* =========================================================
   LỚP & HỌC VIÊN (bản 11.1) – gộp 2 mục Lớp học + Học viên, bố cục theo trang "Lớp của tôi"
   · #/lop      : mỗi lớp 1 thẻ, có sẵn tên từng bạn
   · #/lop/<id> : đầu lớp + thẻ Tổng quan · Lịch & buổi · Học viên · Bài tập · Học phí · Trang lớp
   ========================================================= */
const LH_TAB = [['tq', '🏯', 'Tổng quan'], ['lich', '📅', 'Lịch học'], ['hv', '👥', 'Học viên'], ['bt', '📝', 'Bài tập'], ['hp', '💳', 'Học phí'], ['trang', '🔑', 'Trang lớp']];
const LH_MO = {};
const lhTen = h => h.ten_goi || h.ho_ten || '?';
const LH_MAU = [['#F3DCD5', '#8E2C22'], ['#DCE5E7', '#425961'], ['#E3E8D6', '#4F6B4A'], ['#F1E4C6', '#8A6420']];
const lhAv = (h, i) => `<span class="lh-av" style="background:${LH_MAU[i % 4][0]};color:${LH_MAU[i % 4][1]}">${esc(lhTen(h).trim().split(/\s+/).pop()[0] || '?')}</span>`;
/* tải phần cần mạng khi mở thẻ, tải xong thì vẽ lại */
let LH_DANG = false;
function lhTai(tab) {
  if (LH_DANG || typeof coSupa !== 'function' || !coSupa()) return;
  const viec = [];
  if (typeof VC !== 'undefined' && VC.all === null && !VC.loiTai) viec.push(() => vcTai().then(() => { if (VC.all === null) VC.loiTai = true; }));
  if (typeof BN !== 'undefined' && !BN.ds && !BN.dang && typeof maQT === 'function' && maQT() && Object.values(bnUrl()).some(Boolean)) viec.push(() => taiBaiNop({ im: true }));
  if (!viec.length) return;
  LH_DANG = true;
  setTimeout(async () => { for (const v of viec) { try { await v(); } catch (e) { console.warn('lop-hv', e); } } LH_DANG = false; if (/^#\/lop\//.test(location.hash) && !document.querySelector('#main input:focus, #main textarea:focus')) ve(); }, 0);
}
const lhBN = hv => { const ids = new Set(hv.map(h => h.id)); return (typeof BN !== 'undefined' && BN.ds || []).filter(x => x.hv && !x.thay && ids.has(x.hv.id)); };
const lhChuaXem = hv => { const xem = typeof bnXem === 'function' ? bnXem() : {}; return lhBN(hv).filter(x => !xem[x.key]); };
function lhDem(v, L, hv) {
  if (v === 'hv') return hv.length > 1 ? hv.length : 0;
  if (v === 'bt') return lhChuaXem(hv).length;
  return 0;
}
/* ---------- đầu lớp ---------- */
function lhDau(L, k, hv, tt, bg) {
  const ll = lichLop(L.id), toi = S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai === 'du_kien' && b.ngay >= homNay()).sort(soBuoi)[0];
  const lich = ll.kieu === 'co_dinh' && ll.slots.length ? ll.slots.slice().sort((a, b) => (a.thu || 7) - (b.thu || 7)).map(s => `${THU_NGAN[s.thu]} ${s.gio || ''}`).join(', ') : toi ? `buổi tới ${THU_NGAN[s2d(toi.ngay).getDay()]} ${ngayNgan(toi.ngay)}${toi.gio_bat_dau ? ' ' + toi.gio_bat_dau : ''}` : '';
  const tin = [['Mã lớp', L.ma_lop || L.ma], ['Hình thức', L.loai === 'nhom' ? 'Lớp nhóm' : 'Kèm 1-1'], ['Trình độ', trinhDoCua(L, khoaHienTai(L.id))], bg && ['Bảng giá', bg.nhom + ' – ' + bg.ten], k && k.giao_trinh && ['Giáo trình', k.giao_trinh], lich && ['Lịch', lich], ['Báo cáo bằng', L.ngon_ngu === 'zh' ? 'tiếng Trung' : 'tiếng Việt'], L.ghi_chu && ['Ghi chú', L.ghi_chu]].filter(x => x && x[1]);
  return `<section class="the-giay lh-dau">
    <div class="lh-dau-tren"><div><h1>${chamMau(L)}${esc(L.ten)}</h1><p class="phu">${esc([L.ma_lop || L.ma, trinhDoCua(L, khoaHienTai(L.id))].filter(Boolean).join(' · '))} ${the(tt.chu, 'tt-' + tt.ma)}</p></div></div>
    <details data-lh-mo="${L.id}" ${LH_MO[L.id] ? 'open' : ''}><summary><span>👥 ${hv.length ? hv.map(h => esc(lhTen(h))).join(', ') : 'Chưa có học viên'}${lich ? ` · ${esc(lich)}` : ''}</span><b>Chi tiết</b></summary>
      <div class="lh-ct"><div><h3>Học viên trong lớp</h3>${hv.map((h, i) => `<button class="lh-hv" data-act="sua-hv" data-id="${h.id}">${lhAv(h, i)}<span><b>${esc(lhTen(h))}</b><small>${esc([h.ma, h.sdt].filter(Boolean).join(' · '))}</small></span></button>`).join('') || '<p class="mo">Chưa có học viên.</p>'}</div>
      <div><h3>Thông tin lớp</h3><dl>${tin.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div></div></details>
  </section>`;
}
document.addEventListener('toggle', e => { const d = e.target.closest && e.target.closest('[data-lh-mo]'); if (d) LH_MO[d.dataset.lhMo] = d.open; }, true);
/* ---------- các khối mới ---------- */
function lhHoatDong(L, hv) {
  const m = lhChuaXem(hv).length, vc = hv.map(h => [h, typeof udTong === 'function' ? udTong(h.id) : 0]).filter(x => x[1]);
  if (!m && !vc.length) return '';
  return `<section class="the-giay lh-bao">${m ? `<button data-act="lop-tab" data-lop="${L.id}" data-v="bt">📝 <b>${m} bài nộp</b> chưa xem</button>` : ''}${vc.length ? `<button data-act="lop-tab" data-lop="${L.id}" data-v="hp">🎟 Voucher còn dùng: ${vc.map(([h, p]) => `${esc(lhTen(h))} <b>${p}%</b>`).join(', ')}</button>` : ''}</section>`;
}
function lhBaiNop(L, hv) {
  const ds = lhBN(hv), xem = typeof bnXem === 'function' ? bnXem() : {};
  return `<section class="the-giay"><div class="dau-muc"><h2>Bài học viên đã nộp</h2><a class="nut nho" href="#/bai-nop">Mở mục Bài nộp</a></div>
    ${ds.length ? `<table class="bang gon lh-bang"><tbody>${ds.slice(0, 15).map(x => `<tr><td><b>${esc(lhTen(x.hv))}</b></td><td>${the(bnSach(x))} ${esc(String(x.bai || '').split(' (')[0])}<small class="mo">${esc(x.tg || '')}</small></td><td class="nowrap"><b>${esc(x.diem || '')}</b></td><td class="phai">${bnNx(x) ? the('Đã sửa', 'xanh') : xem[x.key] ? the('Đã xem') : the('Chưa xem', 'vang')}</td></tr>`).join('')}</tbody></table>${ds.length > 15 ? `<p class="mo nho">Còn ${ds.length - 15} bài cũ hơn trong mục Bài nộp.</p>` : ''}` : `<p class="mo">${typeof BN !== 'undefined' && BN.dang || LH_DANG ? 'Đang tải bài nộp…' : 'Chưa có bài nộp nào của lớp này.'}</p>`}</section>`;
}
function lhVoucher(L, hv) {
  const all = typeof VC !== 'undefined' && VC.all, ids = hv.map(h => h.id), hn = homNay();
  const ds = (all || []).filter(v => ids.includes(v.hoc_vien_id)).slice().sort((a, b) => (a.ngay || '') < (b.ngay || '') ? 1 : -1);
  return `<section class="the-giay"><div class="dau-muc"><h2>Voucher & ưu đãi</h2><button class="nut nho" data-act="them-vc-lop" data-lop="${L.id}">＋ Thêm</button></div>
    ${!all ? `<p class="mo">${LH_DANG ? 'Đang tải voucher…' : 'Chưa tải được voucher.'}</p>` : ds.length ? `<table class="bang gon lh-bang"><tbody>${ds.map(v => { const h = hvTheoId(v.hoc_vien_id), het = v.het_han && v.het_han < hn, kd = v.dung_khoa_id && khoaTheoId(v.dung_khoa_id);
      return `<tr class="${v.da_dung || het ? 'lh-cu' : ''}"><td><b>${esc(h ? lhTen(h) : '?')}</b></td><td><b>${Number(v.phan_tram)}%</b> · ${esc(v.bai ? [v.sach, v.bai].filter(Boolean).join(' · ') : v.ly_do || v.sach || 'Ưu đãi')}<small class="mo">nhận ${ngayVN(v.ngay)}${v.het_han ? ' · hạn ' + ngayVN(v.het_han) : ''}</small></td><td class="phai">${v.da_dung ? the('Đã dùng' + (kd ? ' · ' + kd.ma : ''), '') : het ? the('Hết hạn') : the('Còn dùng', 'xanh')}</td></tr>`; }).join('')}</tbody></table>` : '<p class="mo">Lớp này chưa có voucher nào.</p>'}</section>`;
}
/* ---------- danh sách: mỗi lớp 1 thẻ ---------- */
function vLop() {
  const q = LOC_LOP.tim.toLowerCase().trim();
  let ds = S.lop.slice();
  if (LOC_LOP.trang === 'dang_hoc') ds = ds.filter(L => L.dang_hoat_dong);
  if (LOC_LOP.trang === 'tam_dung') ds = ds.filter(L => !L.dang_hoat_dong);
  if (q) ds = ds.filter(L => [L.ten, L.ma, L.ma_lop, L.trinh_do, ...hvCuaLop(L.id).flatMap(h => [h.ho_ten, h.ten_goi, h.sdt, h.ma])].some(x => x && String(x).toLowerCase().includes(q)));
  const uu = { het: 0, sap_het: 1, moi: 2, dang_hoc: 3, tam_dung: 4 };
  ds.sort((a, b) => uu[tinhTrangLop(a).ma] - uu[tinhTrangLop(b).ma] || a.ten.localeCompare(b.ten, 'vi'));
  const dem = { dang_hoc: S.lop.filter(L => L.dang_hoat_dong).length, tam_dung: S.lop.filter(L => !L.dang_hoat_dong).length, tat_ca: S.lop.length };
  const le = LOC_LOP.trang === 'tat_ca' || q ? S.hoc_vien.filter(h => !lopCuaHv(h.id).length && (!q || [h.ho_ten, h.ten_goi, h.sdt, h.ma].some(x => x && String(x).toLowerCase().includes(q)))) : [];
  return `
  <header class="dau-trang gon">
    <div><p class="mat-tren">班级 · 学员</p><h1>Lớp & học viên</h1></div>
    <div class="nhom-nut"><button class="nut" data-act="bao-cao-quy">📈 Báo cáo quý</button><button class="nut" data-act="hv-moi">＋ Học viên</button><button class="nut chinh" data-act="lop-moi">＋ Lớp mới</button></div>
  </header>
  ${lopChuaChuan().length ? `<div class="bao-nhe"><b>${lopChuaChuan().length} lớp chưa có mã lớp / trình độ chuẩn.</b> <button class="nut nho chinh" data-act="chuyen-ma-lop">Chuyển ngay</button></div>` : ''}
  <div class="thanh-loc">
    <div class="o-tim"><input id="tim-lop" placeholder="Tìm tên lớp, tên học viên, số điện thoại, mã…" value="${esc(LOC_LOP.tim)}"></div>
    <div class="phan-doan">${[['dang_hoc', 'Đang học'], ['tam_dung', 'Tạm dừng / bảo lưu'], ['tat_ca', 'Tất cả']].map(([k, c]) => `<button data-act="loc-lop" data-v="${k}" class="${LOC_LOP.trang === k ? 'on' : ''}">${c} <small>${dem[k]}</small></button>`).join('')}</div>
  </div>
  ${ds.length ? `<div class="lh-luoi">${ds.map(L => {
    const k = khoaHienTai(L.id), t = tk(k), tt = tinhTrangLop(L), hv = hvCuaLop(L.id);
    return `<article class="the-giay lh-the">
      <div class="lh-the-dau"><div><h2>${tenLop(L)}</h2><p class="mo nho">${esc([L.ma_lop || L.ma, trinhDoCua(L, k)].filter(Boolean).join(' · '))}</p></div>${the(tt.chu, 'tt-' + tt.ma)}</div>
      <div class="lh-ds">${hv.map((h, i) => `<button data-act="sua-hv" data-id="${h.id}" title="Mở hồ sơ">${lhAv(h, i)}${esc(lhTen(h))}</button>`).join('') || '<span class="mo nho">Chưa có học viên</span>'}</div>
      ${k ? `<div class="lh-khoa">${thanhTienDo(t)}<small>còn ${luongChu(t, t.conLai)}${t.ngayCuoi ? ` · gần nhất ${ngayNgan(t.ngayCuoi)}` : ''}</small></div>
      <p class="lh-tien"><span>${k.ma} · ${tien(k.hoc_phi)}</span>${t.conNo <= 0 ? the('Đã đóng ✓', 'xanh') : t.daDong > 0 ? the('Còn ' + tienGon(t.conNo), 'vang') : the('Chưa đóng', 'do')}</p>` : '<p class="mo nho">Chưa có khoá học</p>'}
      <div class="lh-nut"><button class="nut nho" data-act="them-buoi" data-lop="${L.id}">＋ Buổi</button><button class="nut nho" data-act="xuat-png" data-lop="${L.id}" data-mau="02">PNG</button><a class="nut nho chinh" href="#/lop/${L.id}">Mở lớp</a></div>
    </article>`; }).join('')}</div>` : `<section class="the-giay">${oTrong(q ? 'Không tìm thấy lớp hay học viên phù hợp.' : 'Chưa có lớp nào.', '<button class="nut chinh" data-act="lop-moi">＋ Tạo lớp đầu tiên</button>')}</section>`}
  ${le.length ? `<section class="the-giay"><div class="dau-muc"><h2>Học viên chưa xếp lớp (${le.length})</h2></div><div class="lh-ds">${le.map((h, i) => `<button data-act="sua-hv" data-id="${h.id}">${lhAv(h, i)}${esc(lhTen(h))}</button>`).join('')}</div></section>` : ''}`;
}
document.head.insertAdjacentHTML('beforeend', `<style>
.lh-av{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:13px}
.lh-dau h1{font-size:24px;line-height:1.3}.lh-dau .phu{margin:4px 0 0}
.lh-dau details{margin-top:12px;border-top:1px solid var(--vien);padding-top:10px}.lh-dau summary{display:flex;gap:12px;align-items:center;justify-content:space-between;cursor:pointer;list-style:none;font-size:13.5px}.lh-dau summary::-webkit-details-marker{display:none}.lh-dau summary b{flex:none;color:var(--maroon);font-size:12.5px}.lh-dau summary b::after{content:" ▾"}.lh-dau details[open] summary b::after{content:" ▴"}
.lh-ct{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:12px}.lh-ct h3{font-size:14px;margin:0 0 8px}.lh-hv{display:flex;width:100%;gap:10px;align-items:center;text-align:left;font:inherit;color:inherit;background:rgba(255,255,255,.6);border:1px solid var(--vien);border-radius:12px;padding:7px 10px;margin-bottom:6px;cursor:pointer}.lh-hv small{display:block;color:var(--ink-faint)}
.lh-ct dl{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;margin:0;font-size:13.5px}.lh-ct dt{color:var(--ink-faint)}.lh-ct dd{margin:0;font-weight:600}
.lh-tab{position:sticky;top:8px;z-index:6;display:flex;gap:4px;margin:0 0 16px;padding:5px;border-radius:99px;background:var(--giay);border:1px solid var(--vien);box-shadow:var(--bong)}
.lh-tab button{flex:1;min-width:0;border:0;background:none;font:600 13.5px/1.2 var(--f-than);color:var(--ink-soft);border-radius:99px;padding:10px 8px;cursor:pointer;white-space:nowrap;position:relative}.lh-tab button.on{background:var(--maroon);color:#FBF6E9}.lh-tab i{font-style:normal;display:none}.lh-tab em{font-style:normal;font-size:11px;background:#C8A33A;color:#2B2013;border-radius:9px;padding:0 6px;margin-left:5px}
.lh-bao{display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px}.lh-bao button{font:inherit;border:1px solid var(--vien);background:rgba(255,255,255,.6);border-radius:99px;padding:6px 14px;cursor:pointer;color:inherit;text-align:left}
.lh-bang td small{display:block}.lh-cu{opacity:.6}
.lh-luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px;margin-bottom:18px}.lh-the{margin:0;display:flex;flex-direction:column;gap:10px;padding:16px}.lh-the-dau{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.lh-the-dau h2{font-size:17px}.lh-the-dau p{margin:2px 0 0}
.lh-ds{display:flex;flex-wrap:wrap;gap:6px}.lh-ds button{display:flex;align-items:center;gap:6px;font:600 12.5px var(--f-than);color:inherit;border:1px solid var(--vien);background:rgba(255,255,255,.6);border-radius:99px;padding:3px 11px 3px 3px;cursor:pointer}
.lh-khoa small{color:var(--ink-faint)}.lh-tien{display:flex;justify-content:space-between;gap:8px;margin:0;font-size:13px}.lh-nut{display:flex;gap:6px;margin-top:auto}.lh-nut .chinh{margin-left:auto}
@media (max-width:700px){.lh-ct{grid-template-columns:1fr}.lh-tab{border-radius:18px;top:4px;gap:2px;padding:4px}.lh-tab button{padding:7px 1px;font-size:10.5px;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:2px}.lh-tab i{display:block;font-size:17px}.lh-tab em{position:absolute;top:2px;right:4px;margin:0;font-size:10px;padding:0 5px}.lh-luoi{grid-template-columns:minmax(0,1fr)}.lh-tab button{letter-spacing:-.02em}.lop-nhanh{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;margin-right:-12px;padding:2px 12px 6px 0}.lop-nhanh::-webkit-scrollbar{display:none}.lop-nhanh>*{flex:none}.tab-gop{display:flex;overflow-x:auto;scrollbar-width:none}.tab-gop a{flex:none;white-space:nowrap}table.lh-bang,.lh-bang tbody{display:block;width:100%!important;min-width:0!important}.lh-bang tr{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--vien-nhat)}.lh-bang td{display:block!important;border:0!important;padding:0!important;width:auto!important;position:static!important}.lh-bang td:nth-child(2){order:3;flex:1 1 100%}}
</style>`);
