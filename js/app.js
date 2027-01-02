/* =========================================================
   Điều hướng · sự kiện · xuất PNG · lịch Apple · sao lưu · khởi động
   ========================================================= */
const MENU = [
  ['hom-nay', 'Hôm nay', '今日'], ['lich', 'Lịch dạy', '课表'], ['lop', 'Lớp & học viên', '班级'], ['hoc-vien', 'Học viên', '学员'], ['ma-hv', 'Mã học viên', '学员码'], ['dang-ky', 'Đăng ký mới', '报名'], ['bai-nop', 'Bài nộp', '作业'], ['so-tu', 'Sổ từ', '生词本'], ['xem-bai', 'Học viên xem bài', '看课'],
  ['tai-chinh', 'Tài chính', '财务'], ['cong-viec', 'Công việc', '事务'], ['tin-mau', 'Mẫu', '模板'], ['trang-chu', 'Trang chủ', '主页'], ['uu-dai', 'Ưu đãi', '优惠'], ['noi-dung', 'Nội dung web', '内容'], ['tu-sach', 'Sách & đáp án', '教材'],
  ['-', 'Cá nhân'], ['muc-tieu', 'Mục tiêu', '目标'], ['manifest', 'Manifest', '显化'], ['thoi-quen', 'Thói quen', '习惯'], ['nen-79', 'Ảnh nền 7–9', '壁纸'], ['tong-ket', 'Tổng kết tuần', '回顾'], ['quy', 'Quỹ tiết kiệm', '存钱'], ['chi-tieu', 'Chi tiêu', '记账'],
  ['-', 'Đời sống'], ['style', 'Style', '风格'], ['ky-niem', 'Kỷ niệm', '回忆'], ['chiem-tinh', 'Chiêm tinh', '星座'],
  ['-', ''], ['cai-dat', 'Cài đặt', '设置'],
];
let NAV_DUOI = ['hom-nay', 'lich', 'lop', 'thoi-quen'];
/* (10.14) 2 không gian: 🏮 Dạy học · 🌿 Cá nhân — mỗi bên menu, trang Hôm nay, Cần làm, thanh dưới riêng */
const BEN_DS = { day: ['hom-nay', 'lich', 'lop', 'bai-nop', 'tu-sach', 'tai-chinh', 'tin-mau', 'trang-chu', 'uu-dai'], ca: ['hom-nay', 'thoi-quen', 'muc-tieu', 'chi-tieu', 'quy', 'tong-ket', 'style', 'ky-niem'] };
const BEN_CHUNG = ['cong-viec', 'cai-dat'];
const BEN_TEN = { day: ['🏮', 'Dạy học', '教学'], ca: ['🌿', 'Cá nhân', '生活'] };
/* trang gộp thành tab trong 1 mục menu */
const GOP_TRANG = { 'lop': [['lop', 'Lớp'], ['hoc-vien', 'Danh bạ học viên'], ['ma-hv', 'Mã học viên'], ['dang-ky', 'Đăng ký mới']], 'bai-nop': [['bai-nop', 'Bài nộp'], ['xem-bai', 'Xem bài'], ['so-tu', 'Sổ từ']], 'muc-tieu': [['muc-tieu', 'Mục tiêu'], ['manifest', 'Manifest'], ['nen-79', 'Ảnh nền 7–9']], 'ky-niem': [['ky-niem', 'Kỷ niệm'], ['chiem-tinh', 'Chiêm tinh']], 'trang-chu': [['trang-chu', '🏠 Trang chủ'], ['noi-dung', '🧩 Nội dung web']] };
const NHAN_BEN = { day: { 'tai-chinh': ['Học phí & báo cáo', '财务'] }, ca: { 'hom-nay': ['Hôm nay của tôi', '今日'], 'muc-tieu': ['Mục tiêu & Manifest', '目标'], 'ky-niem': ['Kỷ niệm & Chiêm tinh', '回忆'] } };
let BEN = benHien();
const dauGop = k => Object.keys(GOP_TRANG).find(h => GOP_TRANG[h].some(x => x[0] === k)) || k;
const benCuaTrang = k => { const h = dauGop(k === 'rut-tham' ? 'chiem-tinh' : k); return BEN_DS.day.includes(h) && h !== 'hom-nay' ? 'day' : BEN_DS.ca.includes(h) && h !== 'hom-nay' ? 'ca' : null; };
const NAV_MD = { day: ['hom-nay', 'lich', 'lop'], ca: ['hom-nay', 'thoi-quen', 'chi-tieu'] };
function datBen(b, giuTrang) {
  BEN = b === 'ca' ? 'ca' : 'day'; try { localStorage.setItem('gyq_ben', BEN); } catch (e) { }
  document.body.dataset.ben = BEN; if (typeof apDungGiaoDien === 'function') apDungGiaoDien();
  veMenu();
  const tr = (location.hash.replace(/^#\/?/, '') || 'hom-nay').split('/')[0], bt = benCuaTrang(tr);
  if (!giuTrang && bt && bt !== BEN) location.hash = '#/hom-nay'; else ve();
}
document.body.dataset.ben = BEN;
/* menu tuỳ chỉnh theo từng máy: ẩn mục, đổi thứ tự trong nhóm, chọn mục cho thanh dưới (điện thoại) */
const MENU_CO_DINH = ['hom-nay', 'cai-dat'];
const menuCD = () => { try { return JSON.parse(localStorage.getItem('gyq_menu') || '{}'); } catch (e) { return {}; } };
function nhomMenu() {
  const lay = k => { const m = MENU.find(x => x[0] === k); if (!m) return null; const nh = (NHAN_BEN[BEN] || {})[k]; return nh ? [k, nh[0], nh[1]] : m; };
  const nhom = [{ ten: BEN_TEN[BEN][1], ds: BEN_DS[BEN].map(lay).filter(Boolean) }, { ten: '', ds: BEN_CHUNG.map(lay).filter(Boolean) }];
  const cd = menuCD(), tt = cd.thu_tu || {};
  nhom.forEach(g => { const o = tt[g.ten]; if (o) g.ds.sort((a, b) => (o.indexOf(a[0]) + 1 || 99) - (o.indexOf(b[0]) + 1 || 99)); });
  return nhom;
}
function veMenu() {
  const cd = menuCD(), an = cd.an || [];
  const dd = cd['duoi_' + BEN]; NAV_DUOI = (Array.isArray(dd) && dd.length === 3) ? dd : NAV_MD[BEN];
  const cong = `<div class="ben-cong">${['day', 'ca'].map(b => `<button type="button" data-act="doi-ben" data-ben="${b}" class="${BEN === b ? 'on' : ''}">${BEN_TEN[b][0]} ${BEN_TEN[b][1]}</button>`).join('')}</div>`;
  $('#menu').innerHTML = cong + nhomMenu().map((g, gi) => { const ds = g.ds.filter(m => !an.includes(m[0])); if (!ds.length) return ''; return `<p class="menu-nhom">${g.ten}</p>` + ds.map(([k, c, z]) => `<a href="#/${k}" data-trang="${k}" title="${esc(c)}"><i class="mi">${ICON[k]}</i>${k === 'bai-nop' && Number(localStorage.getItem('gyq_bn_chua') || 0) ? `<em class="so-moi">${Number(localStorage.getItem('gyq_bn_chua'))}</em>` : ''}${k === 'lop' && Number(localStorage.getItem('gyq_dk_moi') || 0) ? '<em class="cham-moi"></em>' : ''}<span>${c}</span><small>${z}</small>${k === 'cong-viec' ? '<em id="dem-viec"></em>' : ''}</a>`).join(''); }).join('');
  const kia = BEN === 'day' ? 'ca' : 'day';
  $('#nav-duoi').innerHTML = NAV_DUOI.map(k => { const m = MENU.find(x => x[0] === k); const nh = (NHAN_BEN[BEN] || {})[k]; return m ? `<a href="#/${k}" data-trang="${k}"><i>${ICON[k]}</i><span>${k === 'hom-nay' ? 'Hôm nay' : k === 'lop' ? 'Lớp học' : nh ? nh[0].split(' & ')[0] : m[1]}</span></a>` : ''; }).join('') + `<button class="nd-ben" data-act="doi-ben" data-ben="${kia}"><i>${BEN_TEN[kia][0]}</i><span>${BEN_TEN[kia][1]}</span></button><button data-act="mo-menu"><i>${ICON.menu}</i><span>Thêm</span>${!NAV_DUOI.includes('bai-nop') && Number(localStorage.getItem('gyq_bn_chua') || 0) ? `<em class="so-moi">${Number(localStorage.getItem('gyq_bn_chua'))}</em>` : ''}</button>`;
  const tr = (location.hash.replace(/^#\/?/, '') || 'hom-nay').split('/')[0]; $$('.menu a, #nav-duoi a').forEach(a => a.classList.toggle('on', a.dataset.trang === dauGop(tr)));
}
function moSapMenu() {
  const luuCD = cd => { localStorage.setItem('gyq_menu', JSON.stringify(cd)); veMenu(); };
  const ve2 = n => {
    const cd = menuCD(), an = cd.an || [];
    n.querySelector('.sm-ds').innerHTML = nhomMenu().map(g => `<div class="sm-nhom"><h4>${g.ten || 'Công việc'}</h4>${g.ds.map(([k, c], i) => `<div class="sm-dong ${an.includes(k) ? 'tat' : ''}"><label><input type="checkbox" data-sm-an="${k}" ${an.includes(k) ? '' : 'checked'} ${MENU_CO_DINH.includes(k) ? 'disabled' : ''}><i class="mi">${ICON[k]}</i>${c}</label><span><button type="button" data-sm-len="${k}" data-g="${g.ten}" ${i === 0 ? 'disabled' : ''}>↑</button><button type="button" data-sm-xuong="${k}" data-g="${g.ten}" ${i === g.ds.length - 1 ? 'disabled' : ''}>↓</button></span></div>`).join('')}</div>`).join('');
    const duoi = (Array.isArray(cd['duoi_' + BEN]) && cd['duoi_' + BEN].length === 3) ? cd['duoi_' + BEN] : NAV_MD[BEN];
    n.querySelector('.sm-duoi').innerHTML = duoi.map((k, i) => `<select data-sm-duoi="${i}">${MENU.filter(m => [...BEN_DS[BEN], ...BEN_CHUNG, ...(GOP_TRANG[m[0]] ? [] : [])].includes(m[0])).map(m => `<option value="${m[0]}" ${m[0] === k ? 'selected' : ''}>${m[1]}</option>`).join('')}</select>`).join('');
  };
  moHop({
    tieuDe: '⇅ Sắp xếp menu', rong: true,
    noiDung: `<div class="sm"><p class="mo nho">Đang sắp menu bên <b>${BEN_TEN[BEN][0]} ${BEN_TEN[BEN][1]}</b> (đổi bên ở công tắc trên menu để sắp bên kia). Bỏ tick để ẩn mục ít dùng · bấm ↑ ↓ để đổi thứ tự. Mỗi máy nhớ riêng.</p><div class="sm-ds"></div>
      <h4>3 mục trên thanh dưới (điện thoại) · bên ${BEN_TEN[BEN][1]}</h4><div class="sm-duoi"></div></div>`,
    nut: [{ chu: 'Về mặc định', trai: true, bam: n => { localStorage.removeItem('gyq_menu'); veMenu(); ve2(n); return false; } }, { chu: 'Xong', kieu: 'chinh', bam: () => { } }],
    khiMo: n => {
      ve2(n);
      n.addEventListener('change', e => {
        const cd = menuCD(), t = e.target;
        if (t.dataset.smAn) { const an = new Set(cd.an || []); t.checked ? an.delete(t.dataset.smAn) : an.add(t.dataset.smAn); cd.an = [...an]; luuCD(cd); ve2(n); }
        if (t.dataset.smDuoi != null) { const k = 'duoi_' + BEN, d = [...((Array.isArray(cd[k]) && cd[k].length === 3) ? cd[k] : NAV_MD[BEN])]; d[Number(t.dataset.smDuoi)] = t.value; cd[k] = d; luuCD(cd); }
      });
      n.addEventListener('click', e => {
        const b = e.target.closest('[data-sm-len],[data-sm-xuong]'); if (!b) return;
        const cd = menuCD(), g = nhomMenu().find(x => x.ten === b.dataset.g), ds = g.ds.map(m => m[0]), k = b.dataset.smLen || b.dataset.smXuong, i = ds.indexOf(k), j = b.dataset.smLen ? i - 1 : i + 1;
        [ds[i], ds[j]] = [ds[j], ds[i]]; cd.thu_tu = { ...(cd.thu_tu || {}), [g.ten]: ds }; luuCD(cd); ve2(n);
      });
    },
  });
}
/* thư viện nặng chỉ tải khi mở trang cần tới (web nhẹ hơn khi mở) */
const THU_VIEN = { chart: ['vendor/chart.umd.min.js?v=7.1', () => window.Chart], map: ['vendor/leaflet.js?v=7.1', () => window.L && window.L.map] };
const CAN_TV = { 'tai-chinh': ['chart'], 'ky-niem': ['map'] };
const TV_HUA = {};
const napTV = k => TV_HUA[k] = TV_HUA[k] || new Promise(ok => { const s = document.createElement('script'); s.src = THU_VIEN[k][0]; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
function ve() {
  const [trang, id] = (location.hash.replace(/^#\/?/, '') || 'hom-nay').split('/');
  const thieuTV = (CAN_TV[trang] || []).filter(k => !THU_VIEN[k][1]());
  if (thieuTV.length) { $('#main').innerHTML = '<p class="mo" style="padding:2rem">Đang tải…</p>'; Promise.all(thieuTV.map(napTV)).then(() => ve()); return; }
  const bt = benCuaTrang(trang); if (bt && bt !== BEN) { BEN = bt; try { localStorage.setItem('gyq_ben', BEN); } catch (e) { } document.body.dataset.ben = BEN; if (typeof apDungGiaoDien === 'function') apDungGiaoDien(); veMenu(); }
  $$('.menu a, #nav-duoi a').forEach(a => a.classList.toggle('on', a.dataset.trang === dauGop(trang)));
  const main = $('#main'); const cuon = main.scrollTop;
  const giuCuon = main.dataset.trang === location.hash;
  let html;
  switch (trang) {
    case 'lich': html = vLich(); break;
    case 'lop': html = id ? vChiTietLop(Number(id)) : vLop(); break;
    case 'hoc-vien': html = vHocVien(); break;
    case 'ma-hv': html = vMaHv(); break;
    case 'dang-ky': html = vDangKy(); break;
    case 'bai-nop': html = vBaiNop(); break;
    case 'nen-79': html = vNen79(); break;
    case 'so-tu': html = vSoTu(); break;
    case 'xem-bai': html = vXemBai(); break;
    case 'tai-chinh': html = vTaiChinh(); break;
    case 'cong-viec': html = vCongViec(); break;
    case 'cai-dat': html = vCaiDat(); break;
    case 'chiem-tinh': case 'rut-tham': html = vRutTham(); break;
    case 'thoi-quen': html = vThoiQuen(); break;
    case 'muc-tieu': html = vMucTieu(); break;
    case 'style': html = vStyle(); break;
    case 'quy': html = vQuy(); break;
    case 'tong-ket': html = vTongKetTuan(); break;
    case 'ky-niem': html = vKyNiem(); break;
    case 'manifest': html = vManifest(); break;
    case 'chi-tieu': html = vChiTieu(); break;
    case 'tin-mau': html = vTinMau(); break;
    case 'trang-chu': html = vTrangChu(); break;
    case 'uu-dai': html = vUuDai(); break;
    case 'noi-dung': html = vNoiDung(); break;
    case 'tu-sach': html = vSach(); break;
    default: html = vHomNay();
  }
  const gop = GOP_TRANG[dauGop(trang === 'rut-tham' ? 'chiem-tinh' : trang)];
  if (gop && !(trang === 'lop' && id)) html = `<nav class="tab-gop">${gop.map(([k, t]) => `<a href="#/${k}" class="${k === trang || (trang === 'rut-tham' && k === 'chiem-tinh') ? 'on' : ''}">${t}</a>`).join('')}</nav>` + html;
  if (typeof thanhTren === 'function') html = thanhTren() + html;
  main.innerHTML = `<div class="noi-dung-trang">${html}</div>`;
  main.dataset.trang = location.hash;
  if (giuCuon) main.scrollTop = cuon; else main.scrollTop = 0;
  if (trang === 'lich') { ganLich(main); const than = $('.lt-than', main); const khoaCuon = LICH.kieu + LICH.moc; if (than && (!giuCuon || LICH._cuon !== khoaCuon)) { LICH._cuon = khoaCuon; const tops = $$('.lt-cot .su-kien', main).map(e => parseInt(e.style.top)); than.scrollTop = tops.length ? Math.max(0, Math.min(...tops) - 2 * O) : (17 - 7) * 2 * O; } }
  if (trang === 'tai-chinh') veBieuDo();
  const tim = $('#tim-lop'); if (tim) { tim.oninput = () => { LOC_LOP.tim = tim.value; const p = tim.selectionStart; ve(); const t2 = $('#tim-lop'); t2.focus(); t2.setSelectionRange(p, p); }; }
  const timhv = $('#tim-hv'); if (timhv) { timhv.oninput = () => { LOC_HV.tim = timhv.value; const p = timhv.selectionStart; ve(); const t2 = $('#tim-hv'); t2.focus(); t2.setSelectionRange(p, p); }; }
  $$('.bang-gia input', main).forEach(inp => inp.onchange = async () => {
    const id = Number(inp.closest('tr').dataset.bg); const f = inp.dataset.f;
    let v = inp.value.trim(); if (f === 'don_gia_gio') v = soO(v);
    await luu('bang_gia', { [f]: v || null }, id); toast('Đã lưu bảng giá'); if (f === 'don_gia_gio') { const b = bgTheoId(id), tr = inp.closest('tr'); if (b && tr) tr.querySelectorAll('[data-gn]').forEach(x => x.textContent = tienGon(giaGioNguoi(b, Number(x.dataset.gn)))); }
  });
  ganOTien(main);
  $$('[data-cai]', main).forEach(inp => inp.onchange = async () => { await luuCaiDat(inp.dataset.cai, Number(inp.value)); lamMoi(); toast('Đã lưu'); });
  $('#dem-viec').textContent = viecTuNhac().length + S.cong_viec.filter(c => !c.xong && c.han && c.han <= homNay()).length || '';
}
window.addEventListener('hashchange', ve);

const HD = {
  'them-buoi': el => moBuoi({ ngay: el.dataset.ngay, gio: el.dataset.gio || undefined, lopId: el.dataset.lop ? Number(el.dataset.lop) : null, dat: el.dataset.dat }),
  'mo-buoi': el => moBuoi({ id: Number(el.dataset.id), dat: el.dataset.dat }),
  'lich-kieu': el => { LICH.kieu = el.dataset.v; ve(); },
  'lich-lui': () => { LICH.moc = LICH.kieu !== 'thang' ? congNgay(LICH.moc, -7) : dichKy('thang', LICH.moc, -1); ve(); },
  'lich-toi': () => { LICH.moc = LICH.kieu !== 'thang' ? congNgay(LICH.moc, 7) : dichKy('thang', LICH.moc, 1); ve(); },
  'lich-nay': () => { LICH.moc = homNay(); ve(); },
  'lich-den': el => { LICH.moc = el.dataset.ngay; LICH.kieu = LICH.kieu === 'thang' ? 'so' : LICH.kieu; ve(); },
  'lhn-xem-lai': el => { const u = el.closest('.lich-hom-nay').querySelector('.lhn-cu'); if (u) { u.hidden = !u.hidden; el.textContent = u.hidden ? 'Xem lại' : 'Thu gọn'; } },
  'lich-apple': () => { location.hash = '#/cai-dat'; },
  'mo-ngay': el => moNgay(el.dataset.ngay),
  'tin-gia-han': el => moTinGiaHan(Number(el.dataset.lop)),
  'chuc-sn': el => moChucSN(Number(el.dataset.id)),
  'chuyen-ma-lop': () => moChuyenMaLop(),
  'tong-ket': el => moTongKet(el.dataset.thang),
  'chi-tiet-so': el => moChiTietSo(el.dataset.loai, el.dataset.tu, el.dataset.den, el.dataset.ten),
  'giao-dien': () => moGiaoDien(),
  'mo-menu': () => moMenu(),
  'doi-ben': el => { datBen(el.dataset.ben); if (window.innerWidth <= 760 && typeof dongMenu === 'function') dongMenu(0); },
  'rt-cd': el => { RT.cd = el.dataset.v; ve(); },
  'rut-tham': () => rutTham(),
  'rt-tab': el => { RT.tab = el.dataset.v; ve(); },
  'ct-doi': () => { RT.doiCung = true; ve(); },
  'ct-huy': () => { RT.doiCung = false; ve(); },
  'ct-ngay': el => { const d = Number(el.dataset.d); RT.ngayCT = d === 0 ? null : congNgay(RT.ngayCT || homNay(), d); ve(); },
  'ct-thanh-viec': async () => { const ci = cungThay(); if (ci == null) return; const ls = laSoNgay(ci, homNay()); await luu('cong_viec', { tieu_de: ls.khuyen, nhom: 'Cá nhân', han: homNay(), uu_tien: 2, xong: false, ghi_chu: `Chiêm tinh · ${CUNG[ls.ls.mt].vi}` }); toast('Đã thêm vào việc hôm nay ✓'); },
  'di-chiem-tinh': () => { location.hash = '#/chiem-tinh'; },
  'di-rut-tham': () => { location.hash = '#/rut-tham'; setTimeout(rutTham, 300); },
  'them-la': () => moThemLa(),
  'xoa-la': async el => { const ds = laRieng().slice(); ds.splice(Number(el.dataset.i), 1); await luuCaiDat('la_tham_rieng', ds); ve(); },
  'tham-thanh-viec': async () => { const la = laHomNay(); if (!la) return; await luu('cong_viec', { tieu_de: la.kh, nhom: 'Cá nhân', han: homNay(), uu_tien: 2, xong: false, ghi_chu: la.zh }); toast('Đã thêm vào việc hôm nay ✓'); },
  'tq-tab': el => { TQ.tab = el.dataset.v; ve(); },
  'tq-lui': () => { TQ.ngay = congNgay(TQ.ngay, -1); ve(); },
  'tq-toi': () => { if (TQ.ngay < homNay()) { TQ.ngay = congNgay(TQ.ngay, 1); ve(); } },
  'tq-moi': () => moTQ(),
  'tq-sua': el => moTQ(Number(el.dataset.id)),
  'tq-goi-y': async () => { for (const [i, h] of TQ_GOI_Y.entries()) await luu('thoi_quen', { ...h, thu_tu: i, dang_dung: true }); toast('Đã tạo 6 thói quen ✓'); ve(); },
  'tq-tich': async el => { if (el.dataset.nhanh) TQ.ngay = homNay(); const h = S.thoi_quen.find(x => x.id === Number(el.dataset.id)); await ghiTQ(h, TQ.ngay, giaTriTQ(h.id, TQ.ngay) ? 0 : 1); ve(); },
  'tq-cong': async el => { const h = S.thoi_quen.find(x => x.id === Number(el.dataset.id)); await ghiTQ(h, TQ.ngay, giaTriTQ(h.id, TQ.ngay) + Number(el.dataset.v)); ve(); },
  'tq-nhap': el => { if (el.dataset.nhanh) TQ.ngay = homNay(); nhapTQ(S.thoi_quen.find(x => x.id === Number(el.dataset.id))); },
  'ct-lui': () => { const d = s2d(CT.thang + '-01'); d.setMonth(d.getMonth() - 1); CT.thang = d2s(d).slice(0, 7); ve(); },
  'ct-toi': () => { const d = s2d(CT.thang + '-01'); d.setMonth(d.getMonth() + 1); CT.thang = d2s(d).slice(0, 7); ve(); },
  'ct-loai': el => { CT.loai = el.dataset.v; ve(); setTimeout(() => { const o = $('[data-form=chi-tieu] [name=so_tien]'); o && o.focus(); }, 30); },
  'ct-sua': el => moCT(Number(el.dataset.id)),
  'ct-loc': el => { CT.locDm = CT.locDm === el.dataset.v ? null : el.dataset.v; ve(); },
  'ct-bo-loc': () => { CT.locDm = null; ve(); },
  'ct-cai': () => moCaiCT(),
  'ct-du-chi': () => moDuChi(),
  'ct-xem-thang': el => { CT.thang = el.dataset.th; if (location.hash !== '#/chi-tieu') location.hash = '#/chi-tieu'; else ve(); },
  'lich-loai': el => { LICH.loai = el.dataset.v; ve(); },
  'lich-tab': el => { LICH.tab = el.dataset.v; ve(); },
  'lich-loc': el => { const id = Number(el.dataset.lop); LICH.loc = LICH.loc === id ? null : id; ve(); },
  'lich-bo-loc': () => { LICH.loc = null; ve(); },
  'ben-mo': el => { LICH.moRong[el.dataset.k] = !LICH.moRong[el.dataset.k]; ve(); },
  'loc-lop': el => { LOC_LOP.trang = el.dataset.v; ve(); },
  'ds-hv-lop': (el, e) => { e.stopPropagation(); hienDsHvLop(Number(el.dataset.lop), el); },
  'lop-moi': () => moFormLop(),
  'sua-lop': el => moFormLop(Number(el.dataset.lop)),
  'gia-han': el => moGiaHan(Number(el.dataset.lop)),
  'sua-khoa': el => moSuaKhoa(Number(el.dataset.id)),
  'lop-theo-gio': async el => {
    const id = Number(el.dataset.lop), ds = (caiDat('lop_theo_gio', []) || []).filter(x => x !== id), bat = !lopTheoGio(id);
    if (bat) ds.push(id);
    await luuCaiDat('lop_theo_gio', ds); lamMoi();
    toast(bat ? 'Lớp này giờ trừ theo số phút thực tế của từng buổi ⏱' : 'Lớp này trở lại tính theo buổi'); ve();
  },
  'chon-khoa-nut': el => { CHON_KHOA[Number(el.dataset.lop)] = Number(el.dataset.id); ve(); $('#main').scrollTop = 0; },
  'thanh-toan': el => moThanhToan({ lopId: Number(el.dataset.lop), khoaId: el.dataset.khoa ? Number(el.dataset.khoa) : null }),
  'sua-tt': el => moThanhToan({ id: Number(el.dataset.id) }),
  'hv-moi': () => moHocVien(),
  'sua-hv': (el, e) => { e.preventDefault(); moHocVien(Number(el.dataset.id)); },
  'tc-ky': el => { TC.ky = el.dataset.v; ve(); },
  'tc-lui': () => { TC.moc = dichKy(TC.ky, TC.moc, -1); ve(); },
  'tc-toi': () => { TC.moc = dichKy(TC.ky, TC.moc, 1); ve(); },
  'tc-nay': () => { TC.moc = homNay(); ve(); },
  'them-viec': () => moViec(),
  'sua-viec': el => moViec(Number(el.dataset.id)),
  'xong-viec': async el => { await luu('cong_viec', { xong: el.checked }, Number(el.dataset.id)); setTimeout(ve, 250); },
  'loc-viec': el => { CV.nhom = el.dataset.v; ve(); },
  'hien-xong': () => { CV.hienXong = !CV.hienXong; ve(); },
  'xuat-png': el => moXuatPNG(Number(el.dataset.lop), el.dataset.mau || '02'),
  'bg-png': () => { const L = S.lop.find(x => khoaCuaLop(x.id).length); if (!L) return toast('Cần có ít nhất 1 lớp có khoá học để mở hộp xuất ảnh', 'canh'); moXuatPNG(L.id, '06'); },
  'bg-them': async () => { await luu('bang_gia', { nhom: 'Khác', ten: 'Mới', don_gia_gio: 0, thu_tu: 99, dang_dung: true }); ve(); },
  'bg-xoa': async el => { if (await hoi('Xoá dòng bảng giá này?', 'Xoá', 'nguy')) { await xoa('bang_gia', Number(el.dataset.id)); ve(); } },
  'tao-ics': async () => { const t = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); await luuCaiDat('ics_token', t); ve(); toast('Đã tạo link lịch'); },
  'chep-ics': async () => { await navigator.clipboard.writeText($('#link-ics').value); toast('Đã sao chép link'); },
  'tai-ics': () => taiFile(taoICS(), 'lich-day-guangyu.ics', 'text/calendar'),
  'sao-luu': () => saoLuu(),
  'sap-menu': () => moSapMenu(),
  'sao-luu-csv': () => xuatCSV(),
  'nap-excel': () => napExcel(),
  'dang-xuat': async () => { await DBX.logout(); location.reload(); },
  'doi-ket-noi': async () => { if (await hoi('Đổi kết nối sẽ đưa Thầy về màn hình chọn nơi lưu dữ liệu. Dữ liệu hiện có không bị xoá.', 'Tiếp tục')) { localStorage.removeItem('gyq_che_do'); location.reload(); } },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = HD[el.dataset.act] || HD_L79[el.dataset.act] || HD_MT[el.dataset.act] || HD_ST[el.dataset.act] || HD_QY[el.dataset.act] || HD_TK[el.dataset.act] || HD_KN[el.dataset.act] || HD_DN[el.dataset.act] || HD_FC[el.dataset.act] || HD_MF[el.dataset.act] || HD_LH[el.dataset.act] || (typeof HD_MUA !== 'undefined' && HD_MUA[el.dataset.act]) || (typeof HD_CONG !== 'undefined' && HD_CONG[el.dataset.act]) || (typeof HD_KT !== 'undefined' && HD_KT[el.dataset.act]) || (typeof HD_NT !== 'undefined' && HD_NT[el.dataset.act]) || (typeof HD_TM !== 'undefined' && HD_TM[el.dataset.act]) || (typeof HD_VT !== 'undefined' && HD_VT[el.dataset.act]) || (typeof HD_BC !== 'undefined' && HD_BC[el.dataset.act]) || (typeof HD_SO !== 'undefined' && HD_SO[el.dataset.act]) || (typeof HD_NH !== 'undefined' && HD_NH[el.dataset.act]) || (window.HD_THEM || []).map(h => h[el.dataset.act]).find(Boolean); if (!f) return;
  const chay = async () => {
    try {
      if (CHI_DOC && !/^(mo-|st-tab|l79-xem|tk-|mt-tuan|mt-nam|mt-chon|kn-mo|kn-loc|st-loc|mp-loc|st-dip|sk-buoi|chi-tiet|giao-dien)/.test(el.dataset.act)) { toast('Đang mất mạng, chỉ xem được. Có mạng lại Thầy thao tác tiếp nhé.', 'canh'); return; }
      if (canLamMoi() && !el.closest('.hop-nen')) await taiLai(true);
      const r = f(el, e); if (r && r.catch) r.catch(baoLoi);
    } catch (er) { baoLoi(er); }
  };
  if (el.tagName === 'INPUT' && el.type === 'checkbox') { chay(); return; }
  e.preventDefault(); chay();
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.actChange === 'chon-khoa') { CHON_KHOA[Number(el.dataset.lop)] = Number(el.value); ve(); }
  if (el.dataset.change === 'khoi-phuc' && el.files[0]) khoiPhuc(el.files[0]);
  if (typeof HD_CONG_DOI !== 'undefined' && HD_CONG_DOI[el.dataset.actChange]) HD_CONG_DOI[el.dataset.actChange](el);
  if (typeof HD_KT_DOI !== 'undefined' && HD_KT_DOI[el.dataset.actChange]) HD_KT_DOI[el.dataset.actChange](el);
  if (typeof HD_TM_DOI !== 'undefined' && HD_TM_DOI[el.dataset.actChange]) HD_TM_DOI[el.dataset.actChange](el);
  if (el.dataset.actChange === 'tq-chon') { TQ.chon = Number(el.value); ve(); }
  if (el.dataset.actChange === 'l79-start') l79DoiNgayBatDau(el.value);
  if (el.dataset.actChange === 'kn-nam') { KN.nam = el.value; ve(); }
  if (el.dataset.actChange === 'st-thu-mau') { ST.mauThu = el.value; ve(); }
  if (el.dataset.actChange === 'tu-sao-luu') { localStorage.setItem('gyq_tu_sao_luu', el.checked ? 'bat' : 'tat'); toast(el.checked ? 'Đã bật tự sao lưu hằng tuần ✓' : 'Đã tắt tự sao lưu'); }
  if (el.dataset.actChange === 'st-size-loai') { ST.sizeLoai = el.value; ST.kqSize = null; ST.sizeVal = null; ve(); }
});
document.addEventListener('submit', async e => {
  const f = e.target;
  if (f.dataset.form === 'chi-tieu') {
    e.preventDefault(); const d = docForm(f); if (!d.so_tien) { toast('Thầy nhập số tiền giúp em', 'loi'); return; }
    const row = { ngay: d.ngay || homNay(), so_tien: d.so_tien, loai: CT.loai, danh_muc: d.danh_muc, ghi_chu: d.ghi_chu };
    if (d.vi) { row.vi = d.vi; await luuCT(row); } else await luu('chi_tieu', row);
    if (CT.loai === 'chi') canhGiuHo();
    toast(`Đã ghi ${CT.loai === 'chi' ? 'chi' : 'thu'} ${tien(d.so_tien)} ✓`); ve(); const o = $('[data-form=chi-tieu] [name=so_tien]'); o && o.focus(); return;
  }
  if (f.dataset.form === 'tk-luu') { e.preventDefault(); await luuTongKet(f); return; }
  if (f.dataset.form === 'st-vali') { e.preventDefault(); const d = docForm(f); await luuCaiDat('vali', soanVali(d.noi || 'nui', Math.max(1, Number(d.ngay) || 3), !!f.querySelector('[name=tet]').checked, d.ten || '')); ve(); return; }
  if (f.dataset.form === 'st-size') { e.preventDefault(); const d = docForm(f); ST.kqSize = kiemSize(d.loai, d); ST.sizeVal = d; ve(); return; }
  if (f.dataset.form === 'ct-ls') {
    e.preventDefault(); const d = docForm(f); if (!d.ngay) return;
    if (d.gio_den && !d.gio_tu) { d.gio_tu = d.gio_den; d.gio_den = ''; }
    await luuCaiDat('la_so_goc', { ngay: d.ngay, gio_tu: d.gio_tu || '', gio_den: d.gio_den || '', noi_sinh: d.noi_sinh, noi_o: d.noi_o });
    RT.doiCung = false; RT.ngayCT = null; toast('Đã lập lá số ✓'); ve(); return;
  }
  if (f.dataset.form !== 'viec-nhanh') return; e.preventDefault();
  const d = docForm(f); if (!d.tieu_de) return;
  await luu('cong_viec', { tieu_de: d.tieu_de, han: d.han, nhom: d.nhom || 'Dạy học', uu_tien: d.uu_tien ? Number(d.uu_tien) : 2, xong: false });
  toast('Đã thêm việc'); ve(); const o = $('[data-form=viec-nhanh] [name=tieu_de]'); o && o.focus();
});
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || $('.hop-nen')) return;
  if (e.key === 'n') { e.preventDefault(); moBuoi({}); }
});

/* ================= XUẤT PNG ================= */
const TEN_THU_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const tienZh = n => new Intl.NumberFormat('en-US').format(Math.round(n || 0)) + ' 越南盾';
const ngayZh = s => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return `${y}年${m}月${d}日`; };
function duLieuPNG(L, k, mau, opt) {
  const t = tk(k); const zh = opt.lang === 'zh'; const bg = bgTheoId(L.bang_gia_id);
  const money = zh ? tienZh : tien;
  const trinhDo = zh ? (nhanCap(L, true) || (bg && bg.ten_zh) || trinhDoCua(L, k)) : trinhDoCua(L, k);
  const hv = hvCuaLop(L.id);
  let ttHocPhi;
  if (t.conNo <= 0) { const cuoi = t.tt[t.tt.length - 1]; ttHocPhi = zh ? `已收齐 ✓${cuoi ? `（${ngayZh(cuoi.ngay)}）` : ''}` : `Đã nhận ✓${cuoi ? ` ngày ${ngayVN(cuoi.ngay)}` : ''}`; }
  else if (t.daDong > 0) ttHocPhi = zh ? `已收 ${money(t.daDong)}，尚欠 ${money(t.conNo)}` : `Đã nhận ${money(t.daDong)} – còn ${money(t.conNo)}`;
  else ttHocPhi = zh ? `待缴 ${money(k.hoc_phi)}` : `Chưa đóng (${money(k.hoc_phi)})`;
  const cong = typeof congPNG === 'function' ? congPNG(L) : null;
  if (mau === '01') {
    return { cong, theo_gio: t.theoGio,
      lop: tenLopIn(L), so_hv: zh ? `${Math.max(hv.length, 1)} 人` : `${Math.max(hv.length, 1)} học viên`,
      ngay_bd: k.ngay_bat_dau ? (zh ? ngayZh(k.ngay_bat_dau) : ngayVN(k.ngay_bat_dau)) : '',
      so_buoi: t.theoGio ? (zh ? `共 ${gioChu(t.tong * t.tl, true)}（按每次实际上课时长扣除）` : `Tổng ${gioChu(t.tong * t.tl)} (trừ theo thời lượng thực tế từng buổi)`) : (zh ? `${t.tong} 次课 × ${k.thoi_luong_phut || 90} 分钟` : `${t.tong} buổi × ${k.thoi_luong_phut || 90} phút`),
      lich: k.lich_hoc || '', tai_lieu: k.giao_trinh || trinhDo, muc_tieu: k.muc_tieu || '',
      hoc_phi: money(k.hoc_phi) + (k.buoi_chuyen_sang > 0 ? (zh ? `（含上期转入 ${luongChu(t, k.buoi_chuyen_sang, true)}）` : ` (cộng thêm ${luongChu(t, k.buoi_chuyen_sang)} chuyển từ khoá trước)`) : ''),
      tinh_trang: ttHocPhi,
    };
  }
  const daDay = t.daDay;
  return { cong,
    theo_gio: t.theoGio, lop: tenLopIn(L), trinh_do: trinhDo,
    tong: t.theoGio ? gioChu(t.daPhut, zh) : String(t.daHoc),
    con_lai: t.theoGio ? (t.conLai < 0 ? (zh ? `0（超出 ${gioChu(-t.conLai * t.tl, true)}）` : `0 (vượt ${gioChu(-t.conLai * t.tl)})`) : gioChu(t.conLai * t.tl, zh)) : String(Math.max(t.conLai, 0)) + (t.conLai < 0 ? (zh ? `（超出 ${-t.conLai}）` : ` (vượt ${-t.conLai})`) : ''),
    hoc_phi: money(k.hoc_phi),
    ngay_list: daDay.map(b => (zh ? `${Number(b.ngay.slice(5, 7))}月${Number(b.ngay.slice(8))}日` : ngayNgan(b.ngay)) + (t.theoGio ? (zh ? `（${gioNgan(b.thoi_luong_phut || t.tl)}）` : ` (${gioNgan(b.thoi_luong_phut || t.tl)})`) : '')).join(zh ? '、' : ', '),
    buoi: daDay.map((b, i) => ({ stt: i + 1, ngay: zh ? `${Number(b.ngay.slice(5, 7))}月${Number(b.ngay.slice(8))}日（${TEN_THU_ZH[s2d(b.ngay).getDay()]}）` : `${THU_NGAN[s2d(b.ngay).getDay()]} ${ngayVN(b.ngay)}`, noi_dung: b.noi_dung || '', tl: t.theoGio || b.thoi_luong_phut !== (k.thoi_luong_phut || 90) ? (zh ? `${b.thoi_luong_phut}分钟` : thoiLuongChu(b.thoi_luong_phut)) : '' })),
    hien_noi_dung: opt.noiDung, tinh_trang: ttHocPhi,
    khoa_sau: opt.khoaSau ? (t.theoGio ? `${gioChu(opt.soBuoiSau * t.tl, zh)}${zh ? '：' : ': '}${money(opt.hpSau)}` : zh ? `${opt.soBuoiSau} 次课：${money(opt.hpSau)}` : `${opt.soBuoiSau} buổi: ${money(opt.hpSau)}`) + daNhanKe(k, zh) : '',
  };
}
/* khoá kế tiếp đã tạo sẵn (phụ huynh đóng sớm) → mặc định báo đúng số buổi/học phí khoá đó, kèm "Đã nhận ✓ ngày …" nếu đã đóng đủ */
function khoaKe(k) { return k ? (S.khoa_hoc || []).filter(x => x.khoa_truoc_id === k.id).sort((a, b) => a.id - b.id)[0] || null : null; }
function daNhanKe(k, zh) {
  const ke = khoaKe(k); if (!ke) return '';
  const t = tk(ke); if (!t.tt.length || t.conNo > 0) return '';
  const d = t.tt[t.tt.length - 1].ngay;
  return zh ? `（已收 ✓ ${Number(d.slice(0, 4))}年${Number(d.slice(5, 7))}月${Number(d.slice(8))}日）` : ` · Đã nhận ✓ ngày ${ngayVN(d)}`;
}
/* lớp nhóm: [số bạn, % giảm cho mỗi bạn] – Thầy chốt 23/12/2026 */
const GIAM_NHOM = [[1, 0], [2, 25], [3, 40], [4, 50]];
const keSoBuoi = ke => Math.round(((ke.so_buoi || 0) + (ke.buoi_chuyen_sang || 0)) * 100) / 100;
/* ===== XUẤT PNG (bản 8.1): 5 mẫu mới của Thầy, tự điền dữ liệu; bản 中文 của mẫu 01/02 dùng mẫu cũ ===== */
const MAU_PNG = [
  { id: '01', ten: 'Thông tin lớp', file: 'thong-tin-lop' },
  { id: '02', ten: 'Theo dõi buổi & học phí', file: 'theo-doi-khoa-hoc' },
  { id: '03', ten: 'Xác nhận học phí', file: 'xac-nhan-hoc-phi' },
  { id: '04', ten: 'Thông báo', file: 'thong-bao' },
  { id: '05', ten: 'Giấy chứng nhận', file: 'chung-nhan' },
  { id: '06', ten: 'Bảng học phí', file: 'bang-hoc-phi' },
  { id: '07', ten: 'Hướng dẫn học viên mới', file: 'huong-dan-hoc-vien' },
  { id: '08', ten: 'Học phí lớp nhóm', file: 'hoc-phi-lop-nhom' },
  { id: '09', ten: 'Thiệp sinh nhật', file: 'thiep-sinh-nhat' },
  { id: '10', ten: 'Phiếu ưu đãi', file: 'phieu-uu-dai' },
];
const thuNgayZh = ymd => ymd ? `${ngayZh(ymd)}（星期${'日一二三四五六'[s2d(ymd).getDay()]}）` : '';
const thuNgay = ymd => ymd ? `${['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][s2d(ymd).getDay()]}, ${ngayVN(ymd)}` : '';
function duLieuMauMoi(L, k, st) {
  const zh = st.lang === 'zh', NG = zh ? ngayZh : ngayVN, TN = zh ? thuNgayZh : thuNgay;
  if (st.mau === '07') {   // tranh hướng dẫn buổi đầu: điền sẵn mã lớp của lớp này
    const c = (typeof congCD === 'function' ? congCD() : {})[L.id] || {}, u = typeof congUrl === 'function' ? congUrl() : '';
    return { ma: c.ma && c.bat !== false ? maDep(c.ma) : '', dia_chi: u ? u.replace(/^https?:\/\//, '').replace(/\/$/, '') : '' };
  }
  if (st.mau === '10') {   // phiếu ưu đãi: lấy từ bảng voucher (ưu đãi riêng + voucher học tập còn hạn)
    const hvs = hvCuaLop(L.id), h = hvs.find(x => x.id === Number(st.hv)) || hvs.find(x => typeof udTong === 'function' && udTong(x.id)) || hvs[0];
    const cg = h && typeof cachGoi === 'function' ? cachGoi(h) : null, goi = cg ? cg.goi : (h ? (h.ten_goi || h.ho_ten) : 'anh/chị/bạn'), goiT = goi.charAt(0).toLowerCase() + goi.slice(1);
    const ds = h && typeof udCon === 'function' ? udCon(h.id) : [], nhom = hvs.length > 1;
    const han = ds.some(v => !v.het_han) ? null : ds.map(v => v.het_han).sort()[0];
    return { ten: goi.charAt(0).toUpperCase() + goi.slice(1), tong: ds.length ? udTong(h.id) : 0,
      ds: ds.map(v => ({ ly_do: [v.sach || 'Ưu đãi từ Thầy', v.bai].filter(Boolean).join(' · '), pt: Number(v.phan_tram) })),
      kieu: st.vcKieu || 'kem', han: han ? ngayVN(han) : 'Khoá học tiếp theo', ma: ds.length ? maPhieuUD(Math.max(...ds.map(v => v.id))) : maPhieuUD(0),
      cach: nhom ? `Khi lớp đóng học phí khoá tiếp theo, Thầy sẽ hoàn lại riêng cho ${goiT} số tiền được giảm. Học phí cả lớp vẫn đóng như bình thường.` : `Được trừ thẳng vào học phí khoá tiếp theo của ${goiT}.` };
  }
  if (st.mau === '09') {   // thiệp sinh nhật: tên & lời chúc sửa thẳng trên ảnh
    const h = (S.hoc_vien || []).find(x => x.id === Number(st.hv)) || hvCuaLop(L.id)[0];
    const cg = h && typeof cachGoi === 'function' ? cachGoi(h) : null;
    const goi = cg ? cg.goi : (h ? (h.ten_goi || h.ho_ten) : 'anh/chị/bạn');
    const kieu = st.snKieu || (/^(anh|chú|ông|bác|cậu|em trai)(\s|$)/i.test(goi) ? 'nam' : 'nu');
    return { kieu, nen: (caiDat('thiep_sn', {}) || {}).nen || '', ten: goi.charAt(0).toUpperCase() + goi.slice(1), goi: goi.charAt(0).toLowerCase() + goi.slice(1), ve: st.snVe !== false };
  }
  if (st.mau === '08') {   // học phí lớp nhóm: mỗi bạn/giờ theo từng trình độ
    const f = v => NF.format(v) + 'đ';
    const dong = nhom => S.bang_gia.filter(b => b.nhom === nhom && b.dang_dung !== false).sort((a, b) => a.thu_tu - b.thu_tu)
      .map(b => ({ ten: b.ten, phu: b.mo_ta || '', gia: GIAM_NHOM.map(([n]) => f(giaGioNguoi(b, n))) }));
    return { nhom: [['HSK 3.0', 'HSK 3.0'], ['Giao tiếp', 'Giao tiếp cấp tốc']].map(([n, t]) => ({ ten: t, ds: dong(n) })).filter(x => x.ds.length) };
  }
  if (st.mau === '06') {
    const dong = nhom => S.bang_gia.filter(b => b.nhom === nhom && b.dang_dung !== false).sort((a, b) => a.thu_tu - b.thu_tu)
      .map(b => zh ? [b.ten_zh || b.ten, [b.ten, b.mo_ta].filter(Boolean).join(' · '), Number(b.don_gia_gio || 0).toLocaleString('en-US') + ' 越南盾', '／小时'] : [b.ten, b.mo_ta || '', NF.format(b.don_gia_gio) + 'đ', '/giờ']);
    return { gia: { hsk: dong('HSK 3.0'), gt: dong('Giao tiếp') } };
  }
  const t = tk(k), cong = typeof congPNG === 'function' ? congPNG(L) : null, hv = hvCuaLop(L.id);
  const pngVi = (m) => duLieuPNG(L, k, m, { ...st, lang: zh ? 'zh' : 'vi' });
  const dc = cong ? { url: cong.dia_chi, ma: cong.ma } : {};
  const buoiK = S.buoi_hoc.filter(b => b.khoa_id === k.id).sort(soBuoi);
  if (st.mau === '01') { const x = pngVi('01'); return { cong, gio: t.theoGio, k: { lop: x.lop, hv: x.so_hv, bd: x.ngay_bd, sb: x.so_buoi, tl: x.tai_lieu, hp: x.hoc_phi, tt: x.tinh_trang, ...dc } }; }
  if (st.mau === '02') { const x = pngVi('02'); return { cong, tong: t.tong, k: { lop: x.lop, td: x.trinh_do, ngay: x.ngay_list, da: x.tong, con: x.con_lai, hp: x.hoc_phi, tt: x.tinh_trang, hpt: x.khoa_sau || '—', ...dc } }; }
  if (st.mau === '03') {
    const tt = (S.thanh_toan || []).find(x => x.id === st.tt) || {};
    const cuoi = buoiK.length ? buoiK[buoiK.length - 1].ngay : null, nhom = hv.length > 1 || (L.loai === 'nhom' && hv.length !== 1);
    const ten = h => h.ho_ten || h.ten_goi;
    return { cong, gio: t.theoGio, an: nhom ? [] : ['nhom'], chips: { lop: nhom ? 1 : 0, tt: /mặt/i.test(tt.hinh_thuc || '') ? 1 : 0 }, soTien: tt.so_tien || k.hoc_phi || 0, du: st.du,
      k: { so: tt.ma || '', ngay: NG(tt.ngay || homNay()), hv: hv.length ? ten(hv[0]) : '', shv: nhom ? String(hv.length) : '', nhom: nhom ? hv.map(ten).join(zh ? '、' : ', ') : '',
        lop: [tenLopIn(L), nhanCap(L, zh) || k.giao_trinh].filter(Boolean).join(' · '), sb: luongChu(t, t.tong, zh), tg: k.ngay_bat_dau ? (zh ? `${NG(k.ngay_bat_dau)}${cuoi && cuoi > k.ngay_bat_dau ? ` 至 ${NG(cuoi)}` : ' 起'}` : `Từ ${ngayVN(k.ngay_bat_dau)}${cuoi && cuoi > k.ngay_bat_dau ? ` đến ${ngayVN(cuoi)}` : ''}`) : '', gc: '', ...dc } };
  }
  if (st.mau === '04') {
    const c = typeof ctxTin === 'function' ? ctxTin(L, null) : null, hn = homNay();
    const K = zh ? { dip: '放假节日|Dịp', tu: '放假开始|Nghỉ từ', den: '放假结束|Đến hết', lai: '复课日期|Học lại', lop: '班级|Lớp', cu: '原上课时间|Lịch cũ', moi: '新上课时间|Lịch mới', ad: '生效日期|Áp dụng', ngay: '日期|Ngày', gio: '时间|Giờ', nd: '考试内容|Nội dung' }
      : { dip: 'Dịp', tu: 'Nghỉ từ', den: 'Đến hết', lai: 'Học lại', lop: 'Lớp', cu: 'Lịch cũ', moi: 'Lịch mới', ad: 'Áp dụng', ngay: 'Ngày', gio: 'Giờ', nd: 'Nội dung' };
    let rows = null;
    if (st.loai === 'le' || st.loai === 'tet') {
      const o = (typeof dsOff === 'function' ? dsOff() : []).filter(x => (x.den || x.tu) >= hn).sort((a, b) => a.tu < b.tu ? -1 : 1)[0];
      if (o) { const den = o.den || o.tu, lai = S.buoi_hoc.filter(b => b.lop_id === L.id && b.ngay > den && b.trang_thai === 'du_kien').sort(soBuoi)[0];
        rows = [[K.dip, o.ten || ''], [K.tu, TN(o.tu)], [K.den, TN(den)], [K.lai, TN(lai ? lai.ngay : congNgay(den, 1))]]; }
    } else if (st.loai === 'doi') rows = [[K.lop, tenLopIn(L)], [K.cu, k.lich_hoc || '…'], [K.moi, '…'], [K.ad, zh ? '…起' : 'Từ ngày …']];
    else if (st.loai === 'kt') { const sau = S.buoi_hoc.filter(b => b.lop_id === L.id && b.ngay >= hn && b.trang_thai === 'du_kien').sort(soBuoi)[0];
      rows = [[K.lop, tenLopIn(L)], [K.ngay, sau ? TN(sau.ngay) : '…'], [K.gio, sau && sau.gio_bat_dau ? sau.gio_bat_dau.slice(0, 5) : '…'], [K.nd, '…']]; }
    const xh = c ? { G: c.G, g: c.g, X: c.X, Xh: c.Xh } : null;
    if (st.loai === 'tk') {                                   // tổng kết khoá học gửi học viên
      const t = tk(k), dd = t ? t.daDay : [], so = dd.map(b => +(((b.noi_dung || '').match(/bài\s*(\d+)/i) || [])[1] || 0)).filter(Boolean);
      const cuoi = dd.slice().reverse().find(b => b.noi_dung);
      const T = zh ? { lop: '班级|Lớp', td: '水平|Trình độ', tg: '学习时间|Thời gian', da: '已学|Đã học', den: '学到|Học đến', nd: '学习内容|Nội dung' } : { lop: 'Lớp', td: 'Trình độ', tg: 'Thời gian', da: 'Đã học', den: 'Học đến', nd: 'Nội dung' };
      const rTk = [[T.lop, tenLopIn(L)], [T.td, nhanCap(L, zh) || trinhDoCua(L, k)], [T.tg, dd.length ? `${NG(dd[0].ngay)} – ${NG(dd[dd.length - 1].ngay)}` : '…'],
        [T.da, t ? luongChu(t, t.daHoc, zh) : '…'], [T.den, cuoi ? cuoi.noi_dung : '…'], ...(so.length ? [[T.nd, zh ? `第${Math.min(...so)}课 – 第${Math.max(...so)}课` : `Bài ${Math.min(...so)} – Bài ${Math.max(...so)}`]] : [])];
      const nVi = `Cảm ơn Anh/chị/bạn đã chăm chỉ theo học suốt khóa vừa qua. Nhận xét của Thầy: … Chúc Anh/chị/bạn tiếp tục giữ vững tinh thần ở khóa tiếp theo nhé!`;
      return { loai: 'tk', tieu: { zh: '课程总结', vi: zh ? 'Tổng kết khóa học' : 'Tổng kết khóa học' }, rows: rTk, note: zh ? '感谢您这段时间的认真学习。老师点评：……期待您在下一阶段继续进步！' : nVi, noteVi: zh ? 'Cảm ơn Anh/chị/bạn đã chăm chỉ theo học. Nhận xét của Thầy: …' : undefined, xh };
    }
    if (!zh) return { loai: st.loai, rows, xh };
    const VI = { le: 'Lịch học các buổi bị trùng sẽ được Thầy sắp xếp học bù. Chúc Anh/chị/bạn có kỳ nghỉ lễ thật vui và trọn vẹn bên gia đình!',
      tet: 'Cảm ơn Anh/chị/bạn đã đồng hành cùng Guangyu Hanyu trong năm qua. Chúc Anh/chị/bạn và gia đình năm mới an khang, vạn sự như ý, học tiếng Trung ngày càng tiến bộ!',
      doi: 'Mong Anh/chị/bạn thông cảm và sắp xếp thời gian giúp Thầy. Nếu lịch mới chưa phù hợp, Anh/chị/bạn nhắn Thầy qua Zalo để mình cùng trao đổi nhé.',
      kt: 'Bài kiểm tra giúp Anh/chị/bạn tự đánh giá tiến độ học. Anh/chị/bạn ôn lại từ vựng và mẫu câu trước buổi kiểm tra nhé. Chúc Anh/chị/bạn làm bài thật tốt!' };
    const ZH = { le: '与假期重合的课程，老师会另行安排补课。祝您节日快乐，与家人共度美好假期！', tet: '感谢您在过去一年里与光余汉语一路同行。祝您和家人新年安康、万事如意，汉语学习更上一层楼！',
      doi: '感谢您的理解与配合。如新时间不方便，请通过Zalo联系老师，我们再一起商量。', kt: '考试可以帮助您了解自己的学习进度。请在考试前复习生词和句型，祝您考试顺利！' };
    let vi = VI[st.loai]; if (xh) vi = vi.replace(/Anh\/chị\/bạn/g, xh.G).replace(/\bThầy\b/g, xh.Xh === 'Thầy' ? 'Thầy' : xh.X).replace(/(^|[.!?]\s+)([a-zà-ỹđ])/g, (m, a, b) => a + b.toUpperCase());
    return { loai: st.loai, rows, note: ZH[st.loai], noteVi: vi };
  }
  /* 05 · giấy chứng nhận */
  const h = hv.find(x => x.id === st.hv) || hv[0] || {}, daDay = buoiK.filter(b => b.trang_thai === 'da_day'), d = new Date();
  return { gio: t.theoGio, k: { so: `GY-${d.getFullYear()}-${String(h.id || 0).padStart(3, '0')}`, ten: h.ho_ten || '', khoa: nhanCap(L, zh) || k.giao_trinh || trinhDoCua(L, k) || L.ten,
    tu: k.ngay_bat_dau ? NG(k.ngay_bat_dau) : '', den: daDay.length ? NG(daDay[daDay.length - 1].ngay) : (buoiK.length ? NG(buoiK[buoiK.length - 1].ngay) : ''), sb: t.theoGio ? gioChu(t.daPhut, zh) : String(t.daHoc),
    ngay: zh ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` : `Ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}` } };
}
/* ---- voucher trên ảnh PNG (bản 10.4) ---- */
const vcGiamCu = k => k && k.giam ? { pt: k.giam.pt || '', them: k.giam.them ? String(k.giam.them) : '', ly_do: k.giam.ly_do || '' } : null;
function xpVc(L, k, st, n) {
  const fs = n && n.querySelector('.vc-o'); if (!fs || typeof vcTinh !== 'function') return null;
  const zh = st.lang === 'zh', money = zh ? tienZh : tien;
  const goc = st.mau === '02' ? (st.khoaSau ? Number(st.hpSau) || 0 : 0) : Number(k.hoc_phi_goc || k.hoc_phi) || 0;
  fs.dataset.goc = goc; const r = vcCapNhat(fs, goc), d = vcDoc(fs);
  if (!r || !r.giam) return null;
  const daLuu = k.giam && st.mau !== '02' && Number(k.giam.pt || 0) === Number(r.pt) ? (k.giam.vc || []) : null;
  const ds = r.pt ? (daLuu || (d.hv ? vcCon(d.hv).map(v => ({ bai: vcNhan(v), pt: Number(v.phan_tram) })) : [])) : [];
  const t = tk(k), truoc = st.mau === '02' ? (t.theoGio ? `${gioChu(st.soBuoiSau * t.tl, zh)}${zh ? '：' : ': '}` : zh ? `${st.soBuoiSau} 次课：` : `${st.soBuoiSau} buổi: `) : '';
  return { zh, so: r.thanh, goc: money(r.goc), thanh: money(r.thanh), pt: r.pt, giam: money(r.giam), dich: st.mau === '02' ? 'hpt' : 'hp', truoc,
    ds: ds.reduce((s, x) => s + x.pt, 0) === r.pt ? ds.map(x => ({ nhan: x.bai, pt: x.pt })) : [],
    them: r.giamThem ? { ly: d.ly_do, tien: money(r.giamThem) } : null };
}
async function xpApDung(k, n) {
  const fs = n.querySelector('.vc-o'); if (!fs) return;
  if (VC.co === false) { toast('Chưa chạy file SQL 14 nên chưa lưu được phần giảm', 'canh'); return; }
  const goc = Number(k.hoc_phi_goc || k.hoc_phi) || 0, d = vcDoc(fs), r = vcTinh(goc, d.pt, d.them, d.ly_do);
  const ds = r.pt && d.hv ? vcCon(d.hv).map(v => ({ bai: vcNhan(v), pt: Number(v.phan_tram) })) : ((k.giam || {}).vc || []);
  await luu('khoa_hoc', r.giam ? { hoc_phi: r.thanh, hoc_phi_goc: goc, giam: { pt: r.pt, vc: ds, them: r.giamThem, ly_do: d.ly_do } } : { hoc_phi: goc, hoc_phi_goc: null, giam: null }, k.id);
  if (r.pt && d.hv && vcCon(d.hv).length) await vcDung(d.hv, k.id);
}
function moXuatPNG(lopId, mau, them) {
  const L = lopTheoId(lopId); const ks = khoaCuaLop(lopId).reverse();
  if (!ks.length) { toast('Lớp chưa có khoá học', 'loi'); return; }
  const k0 = khoaTheoId(CHON_KHOA[lopId]) || khoaHienTai(lopId), t0 = tk(k0), hv = hvCuaLop(lopId);
  const ttCua = kid => (S.thanh_toan || []).filter(x => x.khoa_id === kid).sort((a, b) => a.ngay < b.ngay ? 1 : -1);
  const st = { mau, lang: L.ngon_ngu === 'zh' ? 'zh' : 'vi', khoa: k0.id, noiDung: false, khoaSau: t0.conLai <= nguongGiaHan() || !!khoaKe(k0), soBuoiSau: khoaKe(k0) ? keSoBuoi(khoaKe(k0)) : k0.so_buoi, hpSau: khoaKe(k0) ? khoaKe(k0).hoc_phi : k0.hoc_phi,
    tt: (ttCua(k0.id)[0] || {}).id, du: t0.conNo <= 0, loai: 'le', hv: (hv[0] || {}).id };
  const optTT = kid => { const ds = ttCua(kid); return ds.length ? ds.map(x => `<option value="${x.id}">${ngayVN(x.ngay)} · ${tien(x.so_tien)}${x.hinh_thuc ? ' · ' + esc(x.hinh_thuc) : ''}</option>`).join('') : '<option value="">Khoá này chưa ghi khoản thanh toán</option>'; };
  { const bg = (S.bang_gia || []).filter(b => b.dang_dung !== false), gt = String(k0.giao_trinh || ''), q = (gt.match(/(?:Q|Quyển\s*)(\d)/i) || [])[1], h = (gt.match(/HSK\s*(\d)/i) || [])[1];
    const tim = bg.find(b => q && b.nhom === 'Giao tiếp' && b.mo_ta === 'Quyển ' + q) || bg.find(b => h && b.ten === 'HSK ' + h) || bg.find(b => b.nhom === 'Giao tiếp') || bg[0] || {};
    Object.assign(st, { snVe: true, vcKieu: 'kem', hpKieu: 'chung', hpHv: (hv[0] || {}).id, gnBg: tim.id }); }
  if (them) Object.assign(st, them);
  const { nen } = moHop({
    tieuDe: `Xuất PNG – ${esc(L.ten)}`, rong: true,
    noiDung: `<div class="xuat-png">
      <aside class="xp-ben">
        <div class="xp-mau">${MAU_PNG.map(m => `<button data-xp="mau" data-v="${m.id}"><b>${m.id}</b>${m.ten}</button>`).join('')}</div>
        <button type="button" class="nut nho" data-act="anh-rieng" style="width:100%;margin:6px 0 10px">🖼 Ảnh mẫu của Thầy (tự thêm)</button>
        <div class="phan-doan rong"><button data-xp="lang" data-v="vi">Tiếng Việt</button><button data-xp="lang" data-v="zh">中文 + tiếng Việt</button></div>
        <label data-chi="01 02 03 05">Khoá<select data-xp-in="khoa">${ks.map(k => `<option value="${k.id}" ${k.id === k0.id ? 'selected' : ''}>${k.ma} · ${luongNgan(tk(k), tk(k).daHoc)}/${luongNgan(tk(k), tk(k).tong)}${tk(k).theoGio ? '' : ' buổi'}</option>`).join('')}</select></label>
        <label data-chi="09">Kiểu thiệp<select data-xp-in="snKieu" data-chuoi><option value="">Tự chọn theo xưng hô (Anh → màu trầm)</option><option value="nu">Hồng đào</option><option value="nam">Màu trầm (nam)</option></select></label>
        <label class="hop-chon-dong" data-chi="09"><input type="checkbox" data-xp-in="snVe" checked> Kèm quà sinh nhật −5% học phí</label>
        <div data-chi="09" class="nho" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0 8px"><span>🎨 Tranh minh hoạ (Canva):</span><label class="nut nho" style="cursor:pointer">${(caiDat('thiep_sn', {}) || {}).nen ? 'Đổi tranh' : 'Tải tranh lên'}<input type="file" accept="image/*" data-sn-nen hidden></label>${(caiDat('thiep_sn', {}) || {}).nen ? '<button type="button" class="nut nho" data-sn-bo-nen>Dùng tranh bóng bay</button>' : '<span class="mo">đang dùng tranh bóng bay</span>'}</div>
        <div data-chi="01 02 03" id="xp-hp-goiy"></div>
        ${hv.length > 1 ? `<div data-chi="01 03"><label>Báo học phí<select data-xp-in="hpKieu" data-chuoi><option value="chung">Chung cả lớp (${hv.length} bạn)</option><option value="rieng">Riêng từng bạn</option></select></label>
          <label data-hp-rieng>Phiếu của bạn<select data-xp-in="hpHv">${hv.map(h => `<option value="${h.id}">${esc(h.ho_ten || h.ten_goi)}</option>`).join('')}</select></label></div>` : ''}
        <label class="hop-chon-dong" data-chi="01 02"><input type="checkbox" data-xp-in="ckQR" checked> Mã QR chuyển khoản điền sẵn số tiền</label>
        <div data-chi="02">
          <label class="hop-chon-dong"><input type="checkbox" data-xp-in="khoaSau" ${st.khoaSau ? 'checked' : ''}> Báo học phí khoá tiếp theo</label>
          <div class="luoi-form" data-khoa-sau>${t0.theoGio ? `<label>Số giờ<input data-xp-in="gioSau" inputmode="decimal" value="${gioO(st.soBuoiSau * t0.tl)}"></label>` : `<label>Số buổi<input type="number" data-xp-in="soBuoiSau" value="${st.soBuoiSau}"></label>`}<label>Học phí<input data-so data-xp-in="hpSau" value="${st.hpSau}"></label></div>
        </div>
        <div data-chi="03"><label>Khoản thanh toán<select data-xp-in="tt" data-chuoi>${optTT(k0.id)}</select></label>
          <label class="hop-chon-dong"><input type="checkbox" data-xp-in="du" ${st.du ? 'checked' : ''}> Đóng dấu “Đã nhận đủ”</label></div>
        ${typeof VC_PNG !== 'undefined' && VC_PNG ? `<div data-chi="01 02 03" class="xp-vc">${typeof oVoucher === 'function' ? oVoucher(hv, null, vcGiamCu(k0) || { pt: '' }) : ''}
          <label class="hop-chon-dong" data-chi="01 03"><input type="checkbox" data-xp-ap> Lưu học phí sau giảm vào khoá này (khi tải/chép ảnh)</label></div>` : ''}
        <label data-chi="04">Loại thông báo<select data-xp-in="loai" data-chuoi><option value="le">Nghỉ lễ</option><option value="tet">Nghỉ Tết</option><option value="doi">Đổi lịch học</option><option value="kt">Lịch kiểm tra</option><option value="tk">Tổng kết khóa học</option></select></label>
        <label data-chi="04">Khổ ảnh<select data-xp-in="kho" data-chuoi>${[['', 'Bài đăng 4:5'],['story', 'Story 9:16 (Zalo, Facebook)']].map(([v, t]) => `<option value="${v}" ${(st.kho || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label data-chi="04">Màu nền<select data-xp-in="nen" data-chuoi>${[['', 'Theo loại (mặc định)'],['#425961', 'Xám xanh'],['#7F2015', 'Đỏ son'],['#2B3F5C', 'Lam chàm'],['#2E5B4F', 'Ngọc bích'],['#5B3D2A', 'Nâu trà'],['#4A3956', 'Tím mực'],['#4D5636', 'Xanh rêu'],['#2A2E30', 'Mực đen'],['kem', 'Kem sáng']].map(([v, t]) => `<option value="${v}" ${(st.nen || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label data-chi="10">Kiểu phiếu<select data-xp-in="vcKieu" data-chuoi>${[['kem', 'Kem cổ phong'], ['xam', 'Xám xanh'], ['dao', 'Hồng đào']].map(([v, t]) => `<option value="${v}" ${st.vcKieu === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label data-chi="05 09 10">Học viên<select data-xp-in="hv">${hv.length ? hv.map(h => `<option value="${h.id}" ${h.id === Number(st.hv) ? 'selected' : ''}>${esc(h.ho_ten || h.ten_goi)}</option>`).join('') : '<option value="">Lớp chưa có học viên</option>'}</select></label>
        <p class="mo nho">Bấm thẳng vào chữ trong ảnh xem trước để sửa hoặc thêm trước khi tải (ví dụ tên tiếng Trung, lời nhắn).</p>
        <button class="nut chinh rong" data-xp="tai">⤓ Tải ảnh PNG</button>
        <button class="nut rong" data-xp="chep">⧉ Sao chép ảnh (dán vào Zalo)</button>
        <button class="nut rong" data-act="anh-le" style="margin-top:6px">🎉 Ảnh story chúc mừng lễ</button>
        <button class="nut rong" data-act="chu-han" style="margin-top:6px">🖼 Ảnh story mỗi tuần</button>
        <p class="mo nho" id="xp-tt"></p>
      </aside>
      <div class="xp-xem"><iframe id="xp-khung" title="Xem trước"></iframe></div>
    </div>`,
    khiMo: (n) => {
      const khung = $('#xp-khung', n);
      const cu = () => false;
      /* khung xem trước luôn rộng đúng khổ thiết kế (ảnh xuất ra không bị bóp trên điện thoại), rồi thu nhỏ cho vừa màn hình */
      const dinhCo = w => {
        try {
          const vo = khung.parentElement, rong = w.GY_RONG ? w.GY_RONG + 32 : 800;
          khung.style.width = rong + 'px';
          const cao = w.document.documentElement.scrollHeight; khung.style.height = cao + 'px';
          const ti = Math.min(1, (vo.clientWidth - 32) / rong);
          khung.style.transform = `scale(${ti})`; khung.style.marginBottom = `${-(1 - ti) * cao}px`; khung.style.marginRight = `${-(1 - ti) * rong}px`;
        } catch (e) { }
      };
      window.addEventListener('resize', () => { try { dinhCo(khung.contentWindow); } catch (e) { } });
      const nap = () => {
        $$('[data-xp=mau]', n).forEach(b => b.classList.toggle('on', b.dataset.v === st.mau));
        $$('[data-xp=lang]', n).forEach(b => b.classList.toggle('on', b.dataset.v === st.lang));
        $$('[data-chi]', n).forEach(x => { x.style.display = x.dataset.chi.split(' ').includes(st.mau) ? '' : 'none'; });
        $('[data-khoa-sau]', n).style.display = st.khoaSau ? '' : 'none';
        { const r = $('[data-hp-rieng]', n); if (r) r.style.display = st.hpKieu === 'rieng' && st.mau === '03' ? '' : 'none'; }
        { const o = $('#xp-hp-goiy', n), kk = khoaTheoId(st.khoa), coTT = (S.thanh_toan || []).some(x => x.khoa_id === kk.id), sn = typeof soNguoiLop === 'function' ? soNguoiLop(L) : 1;
          const g = kk && !kk.giam && !coTT && typeof goiYHocPhi === 'function' ? goiYHocPhi(L.bang_gia_id, kk.thoi_luong_phut || 90, kk.so_buoi || 0, sn) : 0;
          o.innerHTML = g && g !== Number(kk.hoc_phi) ? `<p class="canh-bao" style="margin:0 0 8px">Khoá ${kk.ma} đang lưu học phí <b>${tien(kk.hoc_phi)}</b>, theo bảng giá ${sn > 1 ? `lớp ${sn} bạn` : 'kèm 1-1'} (${kk.so_buoi} buổi × ${kk.thoi_luong_phut || 90} phút) là <b>${tien(g)}</b>.<br><button class="nut nho chinh" data-xp="cap-hp" data-g="${g}" style="margin-top:6px">Cập nhật thành ${tien(g)}</button></p>` : ''; }
        const src = `templates/m${st.mau}${st.lang === 'zh' && !['07', '08', '09', '10'].includes(st.mau) ? 'z' : ''}.html?v=10.96`;
        const dien = () => {
          const w = khung.contentWindow; if (!w || !w.dien) return setTimeout(dien, 60);
          const k = khoaTheoId(st.khoa);
          const vc = xpVc(L, k, st, n), du = cu() ? duLieuPNG(L, k, st.mau, st) : duLieuMauMoi(L, k, st);
          if (vc && st.mau === '03') du.soTien = vc.so;
          { const hvs = hvCuaLop(L.id), sn = hvs.length;
            if (sn > 1 && ['01', '03'].includes(st.mau) && du.k) {
              const vi = st.lang !== 'zh', M = vi ? tien : tienZh, tong = st.mau === '03' ? Number(du.soTien) || 0 : (vc ? vc.so : Number(k.hoc_phi) || 0), moi = Math.round(tong / sn / 1000) * 1000, rieng = st.hpKieu === 'rieng';
              if (st.mau === '03') {
                const h = hvs.find(x => x.id === Number(st.hpHv)) || hvs[0];
                if (rieng) { du.soTien = moi; du.k.hv = h.ho_ten || h.ten_goi; }
                du.k.gc = vi ? (rieng ? `Học phí riêng của ${h.ho_ten || h.ten_goi} · cả lớp ${sn} bạn: ${M(tong)}` : `Học phí chung cả lớp ${sn} bạn · mỗi bạn ${M(moi)}`) : (rieng ? `${h.ho_ten || h.ten_goi} 个人学费 · 全班 ${sn} 人：${M(tong)}` : `全班 ${sn} 人学费 · 每人 ${M(moi)}`);
              } else if (!vc) du.k.hp = vi ? (rieng ? `${M(moi)} mỗi bạn (cả lớp ${sn} bạn: ${M(tong)})` : `${M(tong)} cả lớp ${sn} bạn (mỗi bạn ${M(moi)})`) : (rieng ? `每人 ${M(moi)}（全班 ${sn} 人：${M(tong)}）` : `全班 ${sn} 人 ${M(tong)}（每人 ${M(moi)}）`);
            } }
          if (vc && st.mau === '01') { const t = tk(k), con = vc.so - t.daDong, M = st.lang === 'zh' ? tienZh : tien, ttm = con <= 0 ? null : t.daDong > 0 ? (st.lang === 'zh' ? `已收 ${M(t.daDong)}，尚欠 ${M(con)}` : `Đã nhận ${M(t.daDong)} – còn ${M(con)}`) : (st.lang === 'zh' ? `待缴 ${M(vc.so)}` : `Chưa đóng (${M(vc.so)})`);
            if (ttm) { if (du.k) du.k.tt = ttm; else du.tinh_trang = ttm; } }
          if (cu()) w.dien(du, st.lang); else w.dien(du);
          if (st.mau === '04' && w.datNen) w.datNen(st.nen || ''); if (st.mau === '04' && w.datKho) w.datKho(st.kho || '');
          if (w.dienVc) w.dienVc(['01', '02', '03'].includes(st.mau) ? vc : null);
          if (typeof ndPng === 'function') ndPng(w);
          if (['01', '02'].includes(st.mau)) datQRck(w, soTienCK(L, k, st, vc), noiDungCK(L, k), st.lang === 'zh');
          setTimeout(() => dinhCo(w), 250);
        };
        if (!khung.src.endsWith(src)) { khung.onload = dien; khung.src = src; } else dien();
      };
      n.addEventListener('click', async e => {
        const b = e.target.closest('[data-xp]'); if (!b) return;
        const a = b.dataset.xp;
        if (a === 'mau' || a === 'lang') { st[a] = b.dataset.v; nap(); return; }
        if (a === 'cap-hp') { const kk = khoaTheoId(st.khoa); try { await luu('khoa_hoc', { hoc_phi: Number(b.dataset.g), hoc_phi_goc: null, giam: null, don_gia_gio: (bgTheoId(L.bang_gia_id) || {}).don_gia_gio || null }, kk.id); toast(`Đã cập nhật học phí khoá ${kk.ma} ✓`); } catch (e) { baoLoi(e); } nap(); return; }
        const ttEl = $('#xp-tt', n); b.disabled = true; ttEl.textContent = 'Đang tạo ảnh…';
        try {
          const m = MAU_PNG.find(x => x.id === st.mau), hvc = (hvCuaLop(L.id).find(h => h.id === st.hv) || {});
          const goc = st.mau === '05' && hvc.ho_ten ? hvc.ho_ten : L.ten;
          const ten = `${m.file}${st.mau === '04' ? '-' + st.loai : ''}${st.lang === 'zh' ? '-zh' : ''}-${goc.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`;
          if (a === 'tai') { const blob = await khung.contentWindow.chupAnh(); taiFile(blob, ten, 'image/png'); ttEl.textContent = 'Đã tải ảnh ✓'; }
          else {
            // Safari cần gọi clipboard.write ngay trong cú bấm, ảnh truyền vào dạng Promise
            const hua = khung.contentWindow.chupAnh().then(x => new Blob([x], { type: 'image/png' }));
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': hua })]);
            ttEl.textContent = 'Đã chép ảnh – mở Zalo và dán (⌘V) ✓';
          }
          if (st.mau === '01') { const k = khoaTheoId(st.khoa); if (!k.da_gui_thong_tin) await luu('khoa_hoc', { da_gui_thong_tin: true }, k.id); }
          const ap = $('[data-xp-ap]', n);
          if (ap && ap.checked && ['01', '03'].includes(st.mau)) { await xpApDung(khoaTheoId(st.khoa), n); ap.checked = false; ttEl.textContent += ' · Đã lưu học phí sau giảm ✓'; }
        } catch (err) { ttEl.textContent = 'Lỗi tạo ảnh: ' + err.message; console.error(err); }
        finally { b.disabled = false; }
      });
      $$('[data-xp-in]', n).forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => {
        const k = inp.dataset.xpIn;
        if (k === 'gioSau') { const g = docGio(inp.value), kk = khoaTheoId(st.khoa); if (g > 0) st.soBuoiSau = g / (kk.thoi_luong_phut || 90); nap(); return; }
        st[k] = inp.type === 'checkbox' ? inp.checked : inp.dataset.chuoi != null ? inp.value : inp.dataset.so != null ? soO(inp.value) : Number(inp.value);
        if (k === 'tt') st.tt = Number(inp.value) || null;
        if (k === 'khoa') {
          const kk = khoaTheoId(st.khoa), ke = khoaKe(kk); st.soBuoiSau = ke ? keSoBuoi(ke) : kk.so_buoi; st.hpSau = ke ? ke.hoc_phi : kk.hoc_phi; st.du = tk(kk).conNo <= 0;
          if (ke) { st.khoaSau = true; const cb = $('[data-xp-in=khoaSau]', n); if (cb) cb.checked = true; const ks = $('[data-khoa-sau]', n); if (ks) ks.style.display = ''; }
          const os = $('[data-xp-in=soBuoiSau]', n), og = $('[data-xp-in=gioSau]', n); if (os) os.value = st.soBuoiSau; if (og) og.value = gioO(st.soBuoiSau * (kk.thoi_luong_phut || 90)); $('[data-xp-in=hpSau]', n).value = NF.format(st.hpSau);
          const s = $('[data-xp-in=tt]', n); s.innerHTML = optTT(kk.id); st.tt = (ttCua(kk.id)[0] || {}).id; $('[data-xp-in=du]', n).checked = st.du;
        }
        nap();
      }));
      ganOTien(n);
      let hen = null; n.addEventListener('input', e => { if (e.target.closest('.vc-o')) { clearTimeout(hen); hen = setTimeout(nap, 250); } });
      n.addEventListener('change', e => { if (e.target.closest('.vc-o')) nap(); });
      nap();
    },
  });
  nen.querySelector('.hop').classList.add('hop-xuat');
}
function taiFile(du, ten, loai) {
  const blob = typeof du === 'string' ? new Blob([du], { type: loai + ';charset=utf-8' }) : new Blob([du], { type: loai });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ================= LỊCH APPLE (.ics) ================= */
function taoICS() {
  const tu = congNgay(homNay(), -30);
  const dong = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Guangyu Hanyu//Lich day//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Lịch dạy Guangyu', 'X-WR-TIMEZONE:Asia/Ho_Chi_Minh'];
  const utc = (ngay, phut) => { const d = new Date(Date.UTC(...ngay.split('-').map((x, i) => i === 1 ? x - 1 : +x), 0, phut - 7 * 60)); return d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; };
  const thoat = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
  S.buoi_hoc.filter(b => b.ngay >= tu && b.gio_bat_dau && (b.trang_thai === 'du_kien' || b.trang_thai === 'da_day')).forEach(b => {
    const L = lopTheoId(b.lop_id); if (!L) return; const s = gio2phut(b.gio_bat_dau);
    dong.push('BEGIN:VEVENT', `UID:buoi-${b.id}@guangyu`, `DTSTAMP:${utc(homNay(), 0)}`, `DTSTART:${utc(b.ngay, s)}`, `DTEND:${utc(b.ngay, s + (b.thoi_luong_phut || 90))}`,
      `SUMMARY:${thoat('📚 ' + L.ten + (b.trang_thai === 'da_day' ? ' ✓' : ''))}`, `DESCRIPTION:${thoat([`Buổi ${thuTuBuoi(b)}`, b.noi_dung, b.ghi_chu].filter(Boolean).join('\n'))}`,
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Sắp đến giờ dạy', 'END:VALARM', 'END:VEVENT');
  });
  dong.push('END:VCALENDAR'); return dong.join('\r\n');
}

/* ================= SAO LƯU ================= */
/* tự sao lưu hằng tuần: mở web trên máy tính, quá 7 ngày chưa sao lưu → tự tải file .json (tắt được trong Cài đặt) */
function tuSaoLuu() {
  try {
    if (DBX.mode !== 'supabase' || window.innerWidth <= 760 || localStorage.getItem('gyq_tu_sao_luu') === 'tat' || CHI_DOC) return;
    const lan = caiDat('lan_sao_luu', null); if (lan && Date.now() - new Date(lan).getTime() < 7 * 864e5) return;
    setTimeout(async () => { await saoLuu(); toast('Đã tự tải bản sao lưu tuần này vào thư mục Tải về ✓'); }, 2500);
  } catch (e) { }
}
async function saoLuu() {
  const du = { phien_ban: 1, ung_dung: 'guangyu-quanly', xuat_luc: new Date().toISOString() };
  BANG.forEach(t => du[t] = S[t]);
  try { const anh = await DBX.tatCaAnh(); if (anh.length) du.cai_dat = [...S.cai_dat.filter(r => !r.khoa.startsWith('anh:')), ...anh]; } catch (e) { toast('Không lấy được ảnh để sao lưu, file chỉ có dữ liệu chữ', 'canh'); }
  taiFile(JSON.stringify(du, null, 1), `sao-luu-guangyu-${homNay()}.json`, 'application/json');
  await luuCaiDat('lan_sao_luu', new Date().toISOString()); ve();
}
function xuatCSV() {
  const dongs = [['Mã buổi', 'Ngày', 'Giờ', 'Lớp', 'Mã lớp', 'Khoá', 'Trạng thái', 'Tính phí', 'Thời lượng', 'Doanh thu', 'Nội dung', 'Ghi chú']];
  S.buoi_hoc.slice().sort(soBuoi).forEach(b => { const L = lopTheoId(b.lop_id) || {}; const k = khoaTheoId(b.khoa_id) || {}; dongs.push([b.ma, b.ngay, b.gio_bat_dau || '', L.ten, L.ma, k.ma || '', TRANG_THAI[b.trang_thai].chu, tinhBuoi(b) ? 'x' : '', b.thoi_luong_phut, tinhBuoi(b) ? Math.round(doanhThuBuoi(b)) : 0, b.noi_dung || '', b.ghi_chu || '']); });
  const csv = '\ufeff' + dongs.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  taiFile(csv, `buoi-hoc-guangyu-${homNay()}.csv`, 'text/csv');
}
async function apDungSaoLuu(du) {
  if (!du || du.ung_dung !== 'guangyu-quanly') throw new Error('File không phải bản sao lưu của web này');
  $('#man-cho').classList.add('hien'); $('#man-cho p').textContent = 'Đang ghi dữ liệu…';
  try {
    await DBX.replaceAll(du);
    await DBX.setCaiDat('ngay_dung_web', caiDat('ngay_dung_web', homNay()));
    await taiLai(); toast('Đã khôi phục dữ liệu ✓');
  } finally { $('#man-cho').classList.remove('hien'); }
}
async function khoiPhuc(file) {
  try {
    const du = JSON.parse(await file.text());
    if (!(await hoi(`Khôi phục từ <b>${esc(file.name)}</b>? Toàn bộ dữ liệu hiện tại sẽ được thay bằng dữ liệu trong file (${(du.lop || []).length} lớp, ${(du.buoi_hoc || []).length} buổi).`, 'Khôi phục', 'nguy'))) return;
    await apDungSaoLuu(du);
  } catch (e) { baoLoi(e); }
}
async function napExcel() {
  if (!(await hoi('Nạp dữ liệu Excel 2026 đã chuyển sẵn (27 lớp, 96 khoá, 989 buổi)? Dữ liệu hiện có trong web sẽ bị thay thế.', 'Nạp dữ liệu', 'nguy'))) return;
  try { const du = await (await fetch('data/du-lieu-excel-2026.json', { cache: 'no-store' })).json(); await apDungSaoLuu(du); location.hash = '#/lop'; } catch (e) { baoLoi(e); }
}

/* ================= KHỞI ĐỘNG ================= */
let LAN_TAI = 0, CHI_DOC = false;
async function taiLai(ngam) {
  let d; const ghiTruoc = SO_GHI;
  try { d = await DBX.loadAll(); if (SO_GHI !== ghiTruoc) d = await DBX.loadAll(); }   // có sửa trong lúc đang tải → tải lại cho chắc
  catch (e) {   // mất mạng → dùng bản lưu gần nhất trên máy (chỉ xem)
    const bs = (() => { try { return JSON.parse(localStorage.getItem('gyq_ban_sao') || 'null'); } catch (x) { return null; } })();
    if (DBX.mode === 'supabase' && bs && /fetch|network|Failed|Load failed|NetworkError/i.test(e.message || '')) {
      Object.assign(S, bs.S); CHI_DOC = true; lamMoi(); ve();
      if (!ngam) toast(`Đang mất mạng: Thầy đang xem bản lưu lúc ${new Date(bs.luc).toLocaleString('vi-VN')}. Có mạng lại web tự cập nhật.`, 'canh');
      return;
    }
    if (ngam) return; throw e;
  }
  Object.assign(S, d); LAN_TAI = Date.now(); CHI_DOC = false; lamMoi(); ve();
  if (DBX.mode === 'supabase') { try { localStorage.setItem('gyq_ban_sao', JSON.stringify({ luc: Date.now(), S: d })); } catch (e) { } }
}
/* đồng bộ an toàn giữa các máy: dữ liệu cũ quá 2 phút thì lấy bản mới trước khi sửa */
const canLamMoi = () => DBX.mode === 'supabase' && Date.now() - LAN_TAI > 120000;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && canLamMoi() && !document.querySelector('.hop-nen')) taiLai(true); });
window.addEventListener('online', () => { if (CHI_DOC) taiLai(true).then(() => !CHI_DOC && toast('Có mạng lại, đã cập nhật dữ liệu mới nhất ✓')); });

/* ảnh lưu riêng (khoá 'anh:…'), chỉ tải khi cần xem */
const ANH = {}; let _anhCho = new Set(), _anhHen = null;
function layAnhCache(k) {
  const v = caiDat(k, undefined); if (v !== undefined) return v || '';
  if (k in ANH) return ANH[k];
  _anhCho.add(k); clearTimeout(_anhHen);
  _anhHen = setTimeout(async () => { const ks = [..._anhCho]; _anhCho = new Set(); ks.forEach(x => ANH[x] = ''); try { Object.assign(ANH, await DBX.layAnh(ks)); ve(); } catch (e) { } }, 40);
  return '';
}
function manHinhDau(loi) {
  const conn = JSON.parse(localStorage.getItem('gyq_ket_noi') || 'null');
  const che = localStorage.getItem('gyq_che_do');
  const o = $('#man-dau'); o.classList.add('hien');
  const dangNhap = che === 'supabase' && conn;
  o.innerHTML = `<div class="md-the">
    <img src="assets/logo.webp" alt="" class="md-logo"><p class="md-cn">光余汉语</p><h1>GUANGYU HANYU</h1><p class="md-phu">Sổ quản lý lớp học</p><div class="vach-vang"></div>
    ${loi ? `<p class="canh-bao">${esc(loi)}</p>` : ''}
    ${dangNhap ? `
      <form id="f-dang-nhap" class="form"><label>Email<input name="email" type="email" autocomplete="username" required></label>
        <label>Mật khẩu<input name="mk" type="password" autocomplete="current-password" required></label>
        <button class="nut chinh rong">Đăng nhập</button></form>
      <button class="nut-chu" id="quen-mk">Quên mật khẩu?</button>
      <p class="mo nho" id="quen-tb" hidden></p>
      <button class="nut-chu" id="doi-kn">Đổi kết nối Supabase</button>`
    : `
      <form id="f-ket-noi" class="form">
        <p class="mo nho">Dán 2 thông tin lấy từ Supabase (nút <b>Connect</b> trên đầu trang project, hoặc Settings → API Keys):</p>
        <label>Project URL<input name="url" placeholder="https://xxxx.supabase.co" value="${esc(conn ? conn.url : '')}" required autocapitalize="off" autocorrect="off"></label>
        <label>Publishable key<input name="key" placeholder="sb_publishable_…" value="${esc(conn ? conn.key : '')}" required autocapitalize="off" autocorrect="off"></label>
        <button class="nut chinh rong">Kết nối</button></form>
      <div class="hoac"><span>hoặc</span></div>
      <button class="nut rong" id="dung-thu">Dùng thử trên máy này (chưa cần Supabase)</button>`}
  </div>`;
  const fk = $('#f-ket-noi'); if (fk) fk.onsubmit = e => { e.preventDefault(); const f = docForm(fk); let url = f.url.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, ''); if (!/^https?:\/\//.test(url)) url = 'https://' + url; localStorage.setItem('gyq_ket_noi', JSON.stringify({ url, key: f.key.replace(/\s/g, '') })); localStorage.setItem('gyq_che_do', 'supabase'); location.reload(); };
  const dt = $('#dung-thu'); if (dt) dt.onclick = () => { localStorage.setItem('gyq_che_do', 'local'); location.reload(); };
  const dk = $('#doi-kn'); if (dk) dk.onclick = () => { localStorage.removeItem('gyq_che_do'); manHinhDau(); };
  const qm = $('#quen-mk'); if (qm) qm.onclick = async () => {
    const em = ($('#f-dang-nhap [name=email]') || {}).value || '', tb = $('#quen-tb');
    if (!/.+@.+\..+/.test(em.trim())) { tb.hidden = false; tb.textContent = 'Thầy gõ email vào ô Email trước, rồi bấm lại "Quên mật khẩu?" nhé.'; return; }
    qm.disabled = true; tb.hidden = false; tb.textContent = 'Đang gửi…';
    try { await DBX.quenMatKhau(em.trim()); tb.innerHTML = `Đã gửi link đặt lại mật khẩu vào <b>${esc(em.trim())}</b>. Thầy mở Gmail (xem cả mục Spam), bấm link trong thư <b>trên chính máy này</b> để đặt mật khẩu mới.`; }
    catch (er) { tb.textContent = 'Chưa gửi được: ' + er.message + (/rate|seconds/i.test(er.message) ? ' (đợi khoảng 1 phút rồi thử lại)' : ''); }
    qm.disabled = false;
  };
  const fd = $('#f-dang-nhap'); if (fd) fd.onsubmit = async e => {
    e.preventDefault(); const f = docForm(fd); const btn = $('button', fd); btn.disabled = true; btn.textContent = 'Đang đăng nhập…';
    try { await DBX.login(f.email, f.mk); o.classList.remove('hien'); await vaoApp(); } catch (er) { manHinhDau(er.message); }
  };
}
async function vaoApp() {
  veMenu();
  $('#nut-giao-dien').innerHTML = `${ICON['giao-dien']}<span>Giao diện</span>`;
  $('#che-do').innerHTML = DBX.mode === 'supabase' ? '<i class="cham" style="--mau:#4F8A5B"></i>Đang lưu online' : '<i class="cham" style="--mau:#B08A3E"></i>Bản dùng thử (lưu trên máy)';
  /* mở nhanh: hiện ngay bản lưu trên máy (≤ 7 ngày), rồi lấy bản mới ở phía sau */
  const banSao = DBX.mode === 'supabase' ? (() => { try { const b = JSON.parse(localStorage.getItem('gyq_ban_sao') || 'null'); return b && Date.now() - b.luc < 7 * 864e5 ? b : null; } catch (e) { return null; } })() : null;
  if (banSao) {
    Object.assign(S, banSao.S); lamMoi(); ve(); $('#che-do').innerHTML = '<i class="cham" style="--mau:#B08A3E"></i>Đang cập nhật…';
    taiLai().then(() => {
      $('#che-do').innerHTML = CHI_DOC ? '<i class="cham" style="--mau:#B08A3E"></i>Đang xem bản lưu (mất mạng)' : '<i class="cham" style="--mau:#4F8A5B"></i>Đang lưu online';
      tuSaoLuu(); if (typeof ndApDung === 'function') ndApDung(); if (typeof udApDung === 'function') udApDung(); if (typeof tuDongBoMa === "function" && !CHI_DOC) tuDongBoMa(); if (typeof tuDongTaiBaiNop === "function" && !CHI_DOC) setTimeout(tuDongTaiBaiNop, 4000); if (typeof ktTuDong === "function" && !CHI_DOC) ktTuDong(); if (typeof vcTai === "function" && !CHI_DOC) vcTai().then(() => { if (VC.all && VC.all.length) ve(); }).catch(() => {}); if (typeof tbTai === "function" && !CHI_DOC) setTimeout(() => tbTai().catch(() => {}), 6000); if (typeof chTai === "function" && !CHI_DOC) setTimeout(() => chTai().catch(() => {}), 7000); if (typeof khoiTaoTruVi === "function" && !CHI_DOC) khoiTaoTruVi(); if (typeof donGhiChu === "function" && !CHI_DOC) setTimeout(donGhiChu, 15000); if (typeof nhacCoGiMoi === "function") { nhacCoGiMoi(); setTimeout(kiemTraBan, 8000); }
    }).catch(e => manHinhDau('Không tải được dữ liệu mới: ' + e.message));
  } else $('#man-cho').classList.add('hien');
  if (!banSao) try {
    await taiLai();
    tuSaoLuu(); if (typeof ndApDung === 'function') ndApDung(); if (typeof udApDung === 'function') udApDung(); if (typeof tuDongBoMa === "function" && !CHI_DOC) tuDongBoMa(); if (typeof tuDongTaiBaiNop === "function" && !CHI_DOC) setTimeout(tuDongTaiBaiNop, 4000); if (typeof ktTuDong === "function" && !CHI_DOC) ktTuDong(); if (typeof vcTai === "function" && !CHI_DOC) vcTai().then(() => { if (VC.all && VC.all.length) ve(); }).catch(() => {}); if (typeof tbTai === "function" && !CHI_DOC) setTimeout(() => tbTai().catch(() => {}), 6000); if (typeof chTai === "function" && !CHI_DOC) setTimeout(() => chTai().catch(() => {}), 7000); if (typeof khoiTaoTruVi === "function" && !CHI_DOC) khoiTaoTruVi(); if (typeof donGhiChu === "function" && !CHI_DOC) setTimeout(donGhiChu, 15000); if (typeof nhacCoGiMoi === "function") { nhacCoGiMoi(); setTimeout(kiemTraBan, 8000); }
    if (!caiDat('ngay_dung_web', null)) await luuCaiDat('ngay_dung_web', homNay());
    if (!S.lop.length && !location.hash) location.hash = '#/cai-dat';
    if (DBX.thieuBang && DBX.thieuBang.some(t => t !== 'so_tu')) toast('Có mục mới (Thói quen, Chi tiêu): Thầy chạy file SQL số 3 trên Supabase để dùng nhé', 'canh');
  } catch (e) { manHinhDau('Không tải được dữ liệu: ' + e.message + (/permission denied/i.test(e.message) ? ' – Thầy chạy file supabase/5-cap-quyen.sql trong SQL Editor rồi đăng nhập lại nhé.' : ' – Thầy kiểm tra đã chạy file SQL chưa nhé.')); }
  finally { $('#man-cho').classList.remove('hien'); }
  setInterval(() => { if (typeof tuDongTaiBaiNop === 'function') tuDongTaiBaiNop(); }, 60000);
  setInterval(() => { if (!$('.hop-nen') && document.visibilityState === 'visible' && !document.activeElement.matches('input,textarea,select')) { if (canLamMoi()) taiLai(true); else ve(); } }, 60000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
}
/* Kết nối Supabase của Thầy (publishable key là khoá công khai, an toàn khi để trong web) */
const KET_NOI_MAC_DINH = { url: 'https://tifzrefqfygavobfjysi.supabase.co', key: 'sb_publishable_PS5aOpMFzG8tC25KC5yFMg_XZFV1uli' };
async function khoiDong() {
  let che = localStorage.getItem('gyq_che_do');
  let conn = JSON.parse(localStorage.getItem('gyq_ket_noi') || 'null');
  if (!che || (che === 'supabase' && !conn)) {   // máy mới / app mới trên màn hình chính → vào thẳng màn hình đăng nhập
    conn = KET_NOI_MAC_DINH; che = 'supabase';
    localStorage.setItem('gyq_ket_noi', JSON.stringify(conn)); localStorage.setItem('gyq_che_do', che);
  }
  if (che === 'local') { DBX = LocalDB; await DBX.init(); return vaoApp(); }
  if (che === 'supabase' && conn) {
    DBX = SupaDB;
    /* đã đăng nhập trên máy này → mở ngay bản lưu, kiểm tra phiên ở phía sau (không bắt chờ mạng) */
    if (localStorage.getItem('gyq_auth') && localStorage.getItem('gyq_ban_sao')) {
      let p; try { p = DBX.init(conn); } catch (e) { return manHinhDau('Kết nối Supabase lỗi: ' + e.message); }
      p.then(co => { if (!co) manHinhDau(); }).catch(e => manHinhDau('Kết nối Supabase lỗi: ' + e.message));
      return vaoApp();
    }
    try { const co = await DBX.init(conn); if (co) { await vaoApp(); if (DBX.khoiPhuc) moDatMatKhau(); return; } } catch (e) { return manHinhDau('Kết nối Supabase lỗi: ' + e.message); }
  }
  manHinhDau();
}
khoiDong();

/* nền thiệp sinh nhật từ Canva: Thầy tải ảnh lên 1 lần, mẫu 09 dùng làm nền, chữ (tên học viên…) đặt đè lên và sửa được */
document.addEventListener('change', async e => {
  const inp = e.target.closest && e.target.closest('[data-sn-nen]'); if (!inp || !inp.files[0]) return;
  if (!coSupa()) { toast('Cần đăng nhập Supabase', 'canh'); return; }
  const f = typeof tcNenAnh === 'function' ? await tcNenAnh(inp.files[0]) : inp.files[0], duoi = (f.name.match(/\.\w+$/) || ['.jpg'])[0].toLowerCase(), path = 'thiep/sinh-nhat-' + Date.now() + duoi;
  toast('Đang tải ảnh nền…');
  const up = await DBX.sb.storage.from('tai-lieu').upload(path, f, { contentType: f.type || 'image/jpeg' }); if (up.error) { baoLoi(up.error); return; }
  const cu = caiDat('thiep_sn', {}) || {}; if (cu.file) DBX.sb.storage.from('tai-lieu').remove([cu.file]).catch(() => { });
  await luuCaiDat('thiep_sn', { nen: DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl, file: path });
  toast('Đã lưu tranh minh hoạ ✓'); const cb = document.querySelector('[data-xp-in=snVe]'); if (cb) cb.dispatchEvent(new Event('change'));
});
document.addEventListener('click', async e => {
  if (!e.target.closest || !e.target.closest('[data-sn-bo-nen]')) return;
  const cu = caiDat('thiep_sn', {}) || {}; await luuCaiDat('thiep_sn', { nen: '', file: cu.file || '' });
  toast('Đã chuyển về tranh bóng bay'); const cb = document.querySelector('[data-xp-in=snVe]'); if (cb) cb.dispatchEvent(new Event('change'));
});

/* đặt mật khẩu mới sau khi bấm link khôi phục trong Gmail */
function moDatMatKhau() {
  if (document.querySelector('[data-dat-mk]')) return;
  DBX.khoiPhuc = false; try { history.replaceState(null, '', location.pathname); } catch (e) { }
  moHop({ tieuDe: '🔑 Đặt mật khẩu mới', noiDung: `<div class="form" data-dat-mk><p class="mo nho" style="margin-top:0">Thầy đặt mật khẩu mới cho web quản lý (ít nhất 8 ký tự). Nhớ lưu vào Chùm chìa khoá iCloud hoặc ghi lại chỗ an toàn.</p>
    <label>Mật khẩu mới<input type="password" name="mk1" autocomplete="new-password" minlength="8"></label><label>Nhập lại<input type="password" name="mk2" autocomplete="new-password"></label></div>`,
    nut: [{ chu: 'Để sau', bam: () => { } }, { chu: 'Lưu mật khẩu', kieu: 'chinh', bam: async n => {
      const f = docForm(n); if ((f.mk1 || '').length < 8) { toast('Mật khẩu cần ít nhất 8 ký tự', 'canh'); return false; }
      if (f.mk1 !== f.mk2) { toast('Hai lần nhập chưa giống nhau', 'canh'); return false; }
      try { await DBX.doiMatKhau(f.mk1); toast('Đã đổi mật khẩu ✓'); } catch (e) { toast('Chưa đổi được: ' + e.message, 'loi'); return false; }
    } }] });
}

/* ===== QR chuyển khoản VietQR: điền sẵn số tiền + nội dung (chuẩn NAPAS, app ngân hàng nào cũng quét được) ===== */
const BIN_NH = { vietinbank: '970415', ctg: '970415', vietcombank: '970436', vcb: '970436', bidv: '970418', agribank: '970405', techcombank: '970407', tcb: '970407', mb: '970422', mbbank: '970422', acb: '970416', vpbank: '970432', tpbank: '970423', sacombank: '970403', vib: '970441', hdbank: '970437', ocb: '970448', shb: '970443', msb: '970426', seabank: '970440', eximbank: '970431', namabank: '970428', lpbank: '970449', bacabank: '970409', vietabank: '970427', pvcombank: '970412', abbank: '970425', kienlongbank: '970452', cake: '546034', timo: '963388' };
const boDau = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function vietQR(so, nd) {
  const l = typeof lhCfg === 'function' ? lhCfg() : { ngan_hang: 'VietinBank', stk: '109870763995' };
  const bin = BIN_NH[boDau(l.ngan_hang).toLowerCase().replace(/[^a-z]/g, '')], stk = String(l.stk || '').replace(/\D/g, '');
  if (!bin || !stk) return '';
  const T = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const info = boDau(nd).replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 25);
  let p = T('00', '01') + T('01', '12') + T('38', T('00', 'A000000727') + T('01', T('00', bin) + T('01', stk)) + T('02', 'QRIBFTTA'))
    + T('53', '704') + T('54', String(Math.round(so))) + T('58', 'VN') + (info ? T('62', T('08', info)) : '') + '6304';
  let c = 0xFFFF; for (const ch of p) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; }
  return p + c.toString(16).toUpperCase().padStart(4, '0');
}
function soTienCK(L, k, st, vc) {
  if (!k || st.ckQR === false) return 0;
  const t = tk(k), sn = hvCuaLop(L.id).length || 1;
  let so;
  if (st.mau === '02') so = Math.max(0, t.conNo) + (st.khoaSau ? (vc ? vc.so : Number(st.hpSau) || 0) : 0);
  else so = vc ? Math.max(0, vc.so - t.daDong) : Math.max(0, t.conNo);
  if (sn > 1 && st.hpKieu === 'rieng') so = Math.round(so / sn / 1000) * 1000;
  return so;
}
const noiDungCK = (L, k) => `${k && k.ma ? k.ma + ' ' : ''}${boDau(typeof tenLopIn === 'function' ? tenLopIn(L) : L.ten)}`; // mã trước để không bị cắt (tối đa 25 ký tự)
function datQRck(w, so, nd, zh) {
  try {
    const d = w.document, img = [...d.querySelectorAll('img.qimg')].find(i => /chuyển khoản/i.test(i.alt || '')); if (!img) return;
    const cap = img.parentElement.querySelector('.qcap');
    if (cap && cap.dataset.goc == null) cap.dataset.goc = cap.textContent;
    if (img.dataset.goc == null) img.dataset.goc = img.getAttribute('src');
    const pl = so > 0 && w.qrcode ? vietQR(so, nd) : '';
    if (!pl) { img.src = img.dataset.goc; d.querySelectorAll('img.qimg').forEach(i => i.removeAttribute('style')); if (cap) cap.textContent = cap.dataset.goc; return; }
    const qr = w.qrcode(0, 'L'); qr.addData(pl); qr.make();
    img.src = qr.createDataURL(10, 3);
    // Mã VietQR dày ô hơn QR thường: in to, nền trắng, không cắt góc để điện thoại quét được
    d.querySelectorAll('img.qimg').forEach(i => { i.style.cssText = 'width:112px;height:112px;object-fit:contain'; });
    img.style.cssText += ';border-radius:6px;background:#fff;padding:3px;box-sizing:border-box;image-rendering:pixelated';
    if (cap) cap.textContent = `${cap.dataset.goc} · ${zh ? tienZh(so) : tien(so)}`;
  } catch (e) { console.warn('QR chuyển khoản', e); }
}
