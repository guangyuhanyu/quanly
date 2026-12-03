/* =========================================================
   TÌM NGÀY NGHỈ TRONG TUẦN (bản 10.0)
   · Xem lịch cố định của các lớp đang học (lớp linh hoạt: lấy buổi đã xếp 2 tuần tới).
   · Mỗi thứ trong tuần: bao nhiêu lớp, mấy lớp "Giữ nguyên" → nghỉ cả ngày / nửa ngày được không.
   · Gợi ý giờ thay thế (7h–22h, cách buổi khác 15 phút) + tin mời đổi lịch (không ép, không tiện thì giữ nguyên).
   · Chọn được ngày → lớp mới không xếp vào ngày đó nữa (Giờ trống bỏ ngày đó ra).
   ========================================================= */
const NN = { tu: 7 * 60, den: 22 * 60, dem: 15 };
const THU_DAY = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const DOI_LICH = { de: ['Dễ đổi', 'xanh'], hoi: ['Hỏi thử', 'vang'], giu: ['Giữ nguyên', 'do'] };

/* mẫu lịch 1 tuần: [{L, thu, s, e, linhHoat}] */
function mauTuan() {
  const hn = homNay(), out = [], co = new Set();
  S.lop.filter(L => L.dang_hoat_dong !== false).forEach(L => {
    const ll = lichLop(L.id), k = khoaHienTai(L.id), md = (k && k.thoi_luong_phut) || 90;
    const them = (thu, gio, phut, lh) => { if (!gio) return; const s = gio2phut(gio), key = `${L.id}|${thu}|${s}`; if (co.has(key)) return; co.add(key); out.push({ L, thu, s, e: s + (phut || md), linhHoat: lh }); };
    if (ll.kieu === 'co_dinh' && ll.slots.length) ll.slots.forEach(x => them(x.thu, x.gio, x.phut, false));
    else S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai === 'du_kien' && b.ngay >= hn && b.ngay <= congNgay(hn, 14))
      .forEach(b => them(s2d(b.ngay).getDay(), b.gio_bat_dau, b.thoi_luong_phut, true));
  });
  return out;
}
const doiDuoc = x => (x.L.doi_lich || 'hoi') !== 'giu';

/* giờ thay thế cho 1 buổi, tránh ngày nghỉ muốn có */
function choThay(x, mau, boThu) {
  const dai = x.e - x.s, ra = [];
  for (const thu of [1, 2, 3, 4, 5, 6, 0]) {
    if (thu === boThu) continue;
    const ban = mau.filter(y => y.thu === thu && y !== x);
    const trong = s => s >= NN.tu && s + dai <= NN.den && ban.every(y => s + dai + NN.dem <= y.s || s >= y.e + NN.dem);
    const thu1 = [x.s, ...[30, 60, 90, 120, 150, 180, -30, -60, -90, -120].map(d => x.s + d)];
    const s = thu1.find(trong);
    if (s != null) ra.push({ thu, s, lech: Math.abs(s - x.s) });
  }
  return ra.sort((a, b) => a.lech - b.lech || (a.thu || 7) - (b.thu || 7)).slice(0, 3);
}

function phanTichNgayNghi() {
  const mau = mauTuan();
  return [1, 2, 3, 4, 5, 6, 0].map(thu => {
    const ds = mau.filter(x => x.thu === thu).sort((a, b) => a.s - b.s);
    const giu = ds.filter(x => !doiDuoc(x)), phut = ds.reduce((t, x) => t + x.e - x.s, 0);
    const sang = ds.filter(x => x.s < 12 * 60), chieu = ds.filter(x => x.s >= 12 * 60 && x.s < 17 * 60 + 30), toi = ds.filter(x => x.s >= 17 * 60 + 30);
    const ca = !giu.length ? 'ca' : !sang.some(x => !doiDuoc(x)) && !chieu.some(x => !doiDuoc(x)) ? 'sang-chieu' : !toi.some(x => !doiDuoc(x)) && !chieu.some(x => !doiDuoc(x)) ? 'chieu-toi' : !sang.some(x => !doiDuoc(x)) ? 'sang' : !toi.some(x => !doiDuoc(x)) ? 'toi' : '';
    const diem = giu.length * 1000 + ds.filter(x => (x.L.doi_lich || 'hoi') === 'hoi').length * 100 + phut / 10;
    return { thu, ds, giu, phut, ca, diem, thay: ds.map(x => ({ x, ds: doiDuoc(x) ? choThay(x, mau, thu) : [] })) };
  }).sort((a, b) => a.diem - b.diem);
}
const CA_CHU = { ca: 'nghỉ được cả ngày', 'sang-chieu': 'nghỉ được sáng + chiều', 'chieu-toi': 'nghỉ được chiều + tối', sang: 'nghỉ được buổi sáng', toi: 'nghỉ được buổi tối', '': 'khó nghỉ – nhiều lớp giữ nguyên' };

function tinMoiDoiLich(x, cho, thu) {
  const c = ctxTin(x.L, null), X = c.X || 'mình', Xh = c.Xh || 'Mình';
  const moi = cho.map(z => `• ${THU_DAY[z.thu]} ${p2g(z.s)}`).join('\n');
  return `Chào ${c.G} 🌿\n${Xh} đang sắp xếp lại lịch dạy để có 1 ngày nghỉ trong tuần. Không biết buổi học ${THU_DAY[thu]} ${p2g(x.s)} của ${c.nhom ? c.g : c.g} có thể chuyển sang một trong các giờ sau được không ạ:\n${moi}\n\nNếu không tiện thì ${c.g} cứ giữ lịch cũ nhé, ${X} vẫn dạy bình thường. Cảm ơn ${c.g} nhiều!\n${KY}`;
}

function moTimNgayNghi() {
  const kq = phanTichNgayNghi(), muon = (ktCD().nghi || []);
  const the1 = (d, i) => `<details class="nn-ngay" ${i === 0 ? 'open' : ''}><summary><b>${THU_DAY[d.thu]}</b> · ${d.ds.length} lớp · ${gioChu(d.phut)} · <span class="${d.ca === 'ca' ? 'xanh-chu' : d.ca ? '' : 'mo'}">${CA_CHU[d.ca]}</span>${muon.includes(d.thu) ? ' ' + the('đang để dành nghỉ', 'xanh') : ''}</summary>
    ${d.ds.length ? `<table class="bang gon"><tbody>${d.thay.map(({ x, ds }) => `<tr><td class="nowrap">${p2g(x.s)}–${p2g(x.e)}</td><td>${typeof chamMau === "function" ? chamMau(x.L) : ''}${esc(typeof tenLopIn === 'function' ? tenLopIn(x.L) : x.L.ten)}${x.linhHoat ? ' <small class="mo">(linh hoạt)</small>' : ''}</td>
      <td>${the(DOI_LICH[x.L.doi_lich || 'hoi'][0], DOI_LICH[x.L.doi_lich || 'hoi'][1])}</td>
      <td class="nho">${doiDuoc(x) ? (ds.length ? 'đổi sang: ' + ds.map(c => `<b>${THU_NGAN[c.thu]} ${p2g(c.s)}</b>`).join(' / ') : '<span class="mo">chưa có giờ trống phù hợp</span>') : '<span class="mo">giữ nguyên</span>'}</td>
      <td class="phai">${doiDuoc(x) && ds.length ? `<button class="nut nho" data-nn-tin="${x.L.id}|${x.s}" data-thu="${d.thu}">✉ Tin mời</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="mo nho">Ngày này đang trống lịch 🎉</p>'}
    <div class="nhom-nut trai"><button class="nut nho ${muon.includes(d.thu) ? '' : 'chinh'}" data-nn-chon="${d.thu}">${muon.includes(d.thu) ? 'Bỏ để dành' : '★ Để dành ' + THU_DAY[d.thu] + ' làm ngày nghỉ'}</button></div></details>`;
  moHop({ tieuDe: '🗓 Tìm ngày nghỉ trong tuần', rong: true,
    noiDung: `<p class="mo nho">Ngày dễ nghỉ nhất xếp trên cùng (ít lớp "Giữ nguyên", ít giờ dạy). Đặt "Đổi lịch được không?" cho từng lớp trong <b>Sửa lớp</b> để em gợi ý chuẩn hơn. Làm dần: lớp mới không xếp vào ngày để dành, lớp dễ đổi thì gửi tin mời – không tiện thì giữ nguyên.</p>
      <div class="nn-ds">${kq.map(the1).join('')}</div>`,
    khiMo: (n, dong) => {
      n.querySelectorAll('[data-nn-chon]').forEach(b => b.onclick = async () => {
        const t = Number(b.dataset.nnChon), cd = ktCD(), ds = (cd.nghi || []).includes(t) ? cd.nghi.filter(x => x !== t) : [...(cd.nghi || []), t];
        await luuCaiDat('khung_trong', { ...cd, nghi: ds }); dong(); toast(ds.includes(t) ? `Đã để dành ${THU_DAY[t]} – Giờ trống sẽ không gợi ý ngày này ✓` : 'Đã bỏ ✓'); moTimNgayNghi(); ve();
      });
      n.querySelectorAll('[data-nn-tin]').forEach(b => b.onclick = () => {
        const [lid, s] = b.dataset.nnTin.split('|').map(Number), thu = Number(b.dataset.thu);
        const d = kq.find(y => y.thu === thu), it = d.thay.find(z => z.x.L.id === lid && z.x.s === s);
        const tin = tinMoiDoiLich(it.x, it.ds, thu);
        moHop({ tieuDe: '✉ Tin mời đổi lịch', rong: true, noiDung: `<textarea class="o-tin" rows="12">${esc(tin)}</textarea>`, nut: [{ chu: 'Đóng', bam: () => {} }, { chu: 'Copy tin', kieu: 'chinh', bam: m => { navigator.clipboard.writeText(m.querySelector('textarea').value); toast('Đã copy ✓'); } }] });
      });
    },
    nut: [{ chu: 'Đóng', bam: () => {} }] });
}
HD_THEM.push({ 'tim-ngay-nghi': () => moTimNgayNghi() });
