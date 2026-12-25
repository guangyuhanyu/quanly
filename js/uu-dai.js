window.HD_THEM = window.HD_THEM || [];
/* =========================================================
   🎁 ƯU ĐÃI (bản 10.83) – Thầy tự tạo, bật/tắt, đặt ngày chạy cho mọi chương trình ưu đãi.
   cai_dat 'uu_dai' = { tran, ds: [{ id, loai, icon, ten, mo_ta, pt, han, han_thang, tu, den, bat, ...thông số riêng }] }
   loai: hoc_lai · sinh_nhat · gioi_thieu · hoc_tap · tet (có sẵn) · rieng (Thầy tự thêm)
   - "Lớp của tôi" đọc qua hàm uu_dai_cong_khai(): chỉ hiện chương trình đang bật và trong khoảng ngày.
   - Sinh nhật: máy chủ đọc % và số tháng (xem_sinh_nhat). Voucher học tập: web quản lý bốc thăm theo thông số ở đây.
   - {pt} trong mô tả được thay bằng mức giảm.
   ========================================================= */
const UD_MAC = () => ({
  tran: 15,
  ds: [
    { id: 'hoc_lai', loai: 'hoc_lai', icon: '🔁', ten: 'Học lại', pt: 5, han: 'khoa', tu: '', den: '', bat: true,
      mo_ta: 'Tạm dừng hoặc học hết khoá, sau đó đăng ký học lại được giảm {pt}% học phí khoá đầu tiên học lại.' },
    { id: 'sinh_nhat', loai: 'sinh_nhat', icon: '🎂', ten: 'Sinh nhật', pt: 5, han: 'thang', han_thang: 3, tu: '2027-01-01', den: '', bat: true,
      mo_ta: 'Giảm {pt}% học phí khoá tiếp theo, dùng trong {thang} tháng từ ngày sinh nhật. Nhớ điền ngày sinh ở mục Hồ sơ để nhận thiệp nhé.' },
    { id: 'gioi_thieu', loai: 'gioi_thieu', icon: '🤝', ten: 'Giới thiệu bạn bè', pt: 5, han: 'khoa', tu: '2027-01-01', den: '', bat: true,
      mo_ta: 'Bạn được giới thiệu đăng ký học thành công thì cả hai đều được giảm {pt}% học phí: anh/chị/bạn giảm khoá tiếp theo, bạn mới giảm khoá đầu tiên. Ưu đãi không giới hạn ngày. Nhớ dặn bạn báo tên người giới thiệu khi đăng ký nhé.' },
    { id: 'hoc_tap', loai: 'hoc_tap', icon: '📝', ten: 'Voucher học tập', tu: '2027-01-01', den: '', bat: true,
      dat: 70, ti_le: 20, hiem: 20, tran_vc: 10, han_thang: 6,
      mo_ta: 'Mỗi lần làm bài đạt từ {dat}%, kể cả làm lại để ôn luyện, đều có cơ hội nhận quà bất ngờ 1–2%. Cộng dồn tối đa {tran_vc}%, dùng trong {thang} tháng.' },
    { id: 'tet', loai: 'tet', icon: '🧧', ten: 'Túi gấm Tết', tu: '2027-01-30', den: '2027-03-07', bat: true, han: 'thang', han_thang: 3,
      mo_ta: '(Đến hết tháng Giêng) Mỗi số Zalo mở 1 túi: giảm 5%, 8%, 10%, tặng thêm 1 buổi hoặc lì xì; 1 túi ẩn giảm 20%. Kèm mã tặng người thân giảm 5% khoá đầu.', link: 'https://guangyuhanyu.github.io/lixi/', link_chu: 'Mở túi gấm' },
  ],
});
const UD_LOAI = { hoc_lai: 'Có sẵn · Thầy nhập khi gia hạn', sinh_nhat: 'Tự động · theo ngày sinh', gioi_thieu: 'Thầy tặng bằng nút 🎁', hoc_tap: 'Tự động · bốc thăm bài nộp', tet: 'Tự động · trang túi gấm', rieng: 'Thầy tự thêm' };
function udCfg() {
  const c = caiDat('uu_dai', null); const m = UD_MAC();
  if (!c || !Array.isArray(c.ds)) return m;
  /* giữ chương trình có sẵn nếu cấu hình cũ chưa có */
  m.ds.forEach(x => { if (!c.ds.some(y => y.loai === x.loai)) c.ds.push(x); });
  return { tran: c.tran || 15, ds: c.ds };
}
const udChay = (x, ngay = homNay()) => x && x.bat !== false && (!x.tu || x.tu <= ngay) && (!x.den || x.den >= ngay);
const udMoTa = x => String(x.mo_ta || '').replace(/\{pt\}/g, x.pt ?? '').replace(/\{thang\}/g, x.han_thang ?? '').replace(/\{dat\}/g, x.dat ?? 70).replace(/\{tran_vc\}/g, x.tran_vc ?? 10);
/* áp cấu hình vào phần voucher học tập + sinh nhật của web quản lý */
function udApDung() {
  const c = udCfg(), ht = c.ds.find(x => x.loai === 'hoc_tap'), sn = c.ds.find(x => x.loai === 'sinh_nhat');
  VC_TRAN_TONG = Number(c.tran) || 15;
  if (ht) { VC_BAT = ht.bat !== false && (!ht.tu || ht.tu <= homNay()); VC_TU = ht.tu || '2000-01-01'; VC_DEN = ht.den || '';
    VC_DAT = (Number(ht.dat) || 70) / 100; VC_TI_LE = 1 / Math.max(2, Number(ht.ti_le) || 20); VC_HIEM = (Number(ht.hiem) || 20) / 100;
    VC_TRAN = Number(ht.tran_vc) || 10; VC_THANG = Number(ht.han_thang) || 6; }
  if (sn) { SN_BAT = udChay(sn); SN_PT = Number(sn.pt) || 5; SN_THANG = Number(sn.han_thang) || 3; }
}

/* ---------- trang 🎁 Ưu đãi ---------- */
function vUuDai() {
  setTimeout(() => { if (typeof vcTai === 'function' && VC.all === null) vcTai().then(() => { if (location.hash === '#/uu-dai') ve(); }); }, 0);
  const c = udCfg(), hn = homNay();
  const tt = x => x.bat === false ? ['Đã tắt', 'mo'] : x.tu && x.tu > hn ? ['Bắt đầu ' + ngayVN(x.tu), 'canh'] : x.den && x.den < hn ? ['Đã kết thúc', 'mo'] : ['Đang chạy', 'tot'];
  const dem = x => { const all = VC.all || []; if (x.loai === 'hoc_tap') { const d = all.filter(v => v.bai); return d.length ? ` · đã phát ${d.length} voucher (${d.filter(v => !v.da_dung).length} chưa dùng)` : ''; }
    if (x.loai === 'rieng' || x.loai === 'gioi_thieu') { const d = all.filter(v => !v.bai && (v.ct === x.id || (v.sach || '').toLowerCase() === (x.ten || '').toLowerCase())); return d.length ? ` · đã tặng ${d.length}` : ''; } return ''; };
  const the = x => { const t = tt(x); return `<div class="ud-dong">
      <div class="ud-ic">${esc(x.icon || '🎁')}</div>
      <div class="ud-nd"><b>${esc(x.ten)}</b> <span class="the ${t[1]}">${t[0]}</span>${x.pt ? ` <span class="the">−${x.pt}%</span>` : ''}
        <small class="mo">${esc(UD_LOAI[x.loai] || '')}${x.tu || x.den ? ' · ' + (x.tu ? 'từ ' + ngayVN(x.tu) : '') + (x.den ? ' đến ' + ngayVN(x.den) : '') : ''}${dem(x)}</small>
        <p class="nho" style="margin:4px 0 0">${esc(udMoTa(x))}</p></div>
      <div class="ud-nut"><button class="nut nho" data-act="ud-bat" data-id="${esc(x.id)}">${x.bat === false ? 'Bật' : 'Tắt'}</button><button class="nut nho" data-act="ud-sua" data-id="${esc(x.id)}">Sửa</button></div></div>`; };
  return `<header class="dau-trang gon"><div><p class="mat-tren">Chương trình khuyến mãi · voucher</p><h1>${ICON['uu-dai'] || '🎁'} Ưu đãi</h1></div></header>
    <p class="mo">Chương trình <b>đang chạy</b> tự hiện trong bảng "Cách nhận ưu đãi" trên trang Lớp của tôi. Tắt hoặc hết ngày thì ẩn đi; voucher đã phát vẫn dùng được đến hạn.</p>
    <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>Các chương trình</h2><button class="nut chinh nho" data-act="ud-sua" data-id="">＋ Thầy tự thêm</button></div>
      ${c.ds.map(the).join('')}</section>
    <section class="the-giay"><div class="dau-the"><h2>Quy tắc chung</h2></div>
      <label>Tổng mọi voucher cộng dồn tối đa (%)<input type="number" min="5" max="50" value="${c.tran}" data-ud-tran style="max-width:120px"></label>
      <p class="mo nho">Lớp kèm 1-1: trừ thẳng vào học phí khoá sau. Lớp nhóm: Thầy hoàn lại riêng cho bạn có voucher, học phí cả lớp đóng như bình thường.</p></section>`;
}
async function udLuu(c) { await luuCaiDat('uu_dai', c); udApDung(); }
function udSua(id) {
  const c = udCfg(), x0 = c.ds.find(x => x.id === id), x = x0 || { id: 'ud' + Date.now().toString(36), loai: 'rieng', icon: '🎁', ten: '', pt: 5, han: 'khoa', han_thang: 3, tu: homNay(), den: '', bat: true, mo_ta: 'Giảm {pt}% học phí khoá tiếp theo.' };
  const ht = x.loai === 'hoc_tap';
  moHop({ tieuDe: x0 ? `Sửa: ${esc(x.ten)}` : '＋ Chương trình ưu đãi mới', noiDung: `<div class="form">
    <div class="luoi-form"><label>Biểu tượng<input name="icon" value="${esc(x.icon || '🎁')}" maxlength="4" style="max-width:80px"></label><label>Tên chương trình<input name="ten" value="${esc(x.ten || '')}" placeholder="VD: Ưu đãi hè 2027"></label></div>
    ${ht ? `<div class="luoi-form"><label>Điểm tối thiểu (%)<input name="dat" type="number" value="${x.dat ?? 70}"></label><label>Cơ hội trúng: 1 trên<input name="ti_le" type="number" min="2" value="${x.ti_le ?? 20}"></label></div>
      <div class="luoi-form"><label>Tỉ lệ trúng 2% (trong số lần trúng, %)<input name="hiem" type="number" value="${x.hiem ?? 20}"></label><label>Cộng dồn tối đa (%)<input name="tran_vc" type="number" value="${x.tran_vc ?? 10}"></label></div>
      <label>Hạn dùng mỗi voucher (tháng)<input name="han_thang" type="number" value="${x.han_thang ?? 6}" style="max-width:120px"></label>`
    : x.loai === 'tet' ? '' : `<div class="luoi-form"><label>Mức giảm (%)<input name="pt" type="number" min="0" max="50" step="0.5" value="${x.pt ?? 5}"></label>
      <label>Hạn dùng<select name="han"><option value="khoa" ${x.han !== 'thang' ? 'selected' : ''}>Khoá học tiếp theo (không hạn ngày)</option><option value="thang" ${x.han === 'thang' ? 'selected' : ''}>Số tháng kể từ ngày nhận</option></select></label>
      <label>Số tháng<input name="han_thang" type="number" min="1" value="${x.han_thang ?? 3}" style="max-width:90px"></label></div>`}
    <div class="luoi-form"><label>Chạy từ ngày<input name="tu" type="date" value="${x.tu || ''}"></label><label>Đến ngày <small class="mo">(trống = không giới hạn)</small><input name="den" type="date" value="${x.den || ''}"></label></div>
    <label>Mô tả cho học viên <small class="mo">({pt} = mức giảm${ht ? ', {dat} {tran_vc} {thang}' : ', {thang} = số tháng'})</small><textarea name="mo_ta" rows="4">${esc(x.mo_ta || '')}</textarea></label>
    <label class="hop-chon-dong" style="flex-direction:row;align-items:center"><input type="checkbox" name="bat" ${x.bat !== false ? 'checked' : ''}> Đang bật</label>
    ${x.loai === 'rieng' || x.loai === 'gioi_thieu' ? '<p class="mo nho">Tặng cho từng học viên bằng nút 🎁 Ưu đãi cạnh tên học viên, hoặc nút 🎟 Thêm voucher ở trang lớp: chọn chương trình này là tự điền % và hạn.</p>' : ''}
    ${ht ? '<p class="mo nho">Tắt hoặc đặt "Đến ngày" là dừng bốc thăm. Voucher đã phát vẫn dùng được đến hạn; muốn thu hồi thì bấm "Huỷ voucher học tập chưa dùng".</p>' : ''}</div>`,
    nut: [...(x0 && x.loai === 'rieng' ? [{ chu: 'Xoá', trai: true, bam: async () => { if (!(await hoi(`Xoá chương trình "${esc(x.ten)}"? Voucher đã tặng vẫn giữ nguyên.`, 'Xoá', 'nguy'))) return false; c.ds = c.ds.filter(y => y.id !== x.id); await udLuu(c); toast('Đã xoá ✓'); ve(); } }] : []),
      ...(ht ? [{ chu: 'Huỷ voucher học tập chưa dùng', trai: true, bam: async () => { const n = (VC.all || []).filter(v => v.bai && !v.da_dung).length; if (!n) { toast('Không có voucher học tập nào chưa dùng'); return false; }
        if (!(await hoi(`Huỷ ${n} voucher học tập chưa dùng của học viên? Việc này không hoàn tác được.`, 'Huỷ voucher', 'nguy'))) return false;
        const r = await DBX.sb.from('voucher').delete().not('bai', 'is', null).eq('da_dung', false); if (r.error) { baoLoi(r.error); return false; } await vcTai(); toast(`Đã huỷ ${n} voucher`); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } }, { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const f = docForm(n); if (!(f.ten || '').trim()) { toast('Thầy đặt tên chương trình nhé', 'canh'); return false; }
        if (f.tu && f.den && f.den < f.tu) { toast('"Đến ngày" phải sau "Từ ngày"', 'canh'); return false; }
        const moi = { ...x, icon: f.icon || '🎁', ten: f.ten.trim(), tu: f.tu || '', den: f.den || '', bat: !!f.bat, mo_ta: f.mo_ta || '' };
        ['pt', 'han_thang', 'dat', 'ti_le', 'hiem', 'tran_vc'].forEach(k => { if (f[k] !== undefined && f[k] !== '') moi[k] = Number(f[k]); });
        if (f.han) moi.han = f.han;
        const i = c.ds.findIndex(y => y.id === x.id); if (i >= 0) c.ds[i] = moi; else c.ds.push(moi);
        await udLuu(c); toast('Đã lưu ✓ – Lớp của tôi cập nhật ngay'); ve(); } }] });
}
HD_THEM.push({
  'ud-sua': el => udSua(el.dataset.id),
  'ud-bat': async el => { const c = udCfg(), x = c.ds.find(y => y.id === el.dataset.id); if (!x) return;
    if (x.bat !== false && !(await hoi(`Tắt chương trình "${esc(x.ten)}"? Học viên sẽ không thấy chương trình này nữa${x.loai === 'hoc_tap' ? ' và web dừng bốc thăm voucher mới' : ''}. Voucher đã phát vẫn dùng được đến hạn.`, 'Tắt', 'nguy'))) return;
    x.bat = x.bat === false; await udLuu(c); toast(x.bat ? 'Đã bật ✓' : 'Đã tắt ✓'); ve(); },
});
document.addEventListener('change', async e => { const t = e.target; if (!t.matches || !t.matches('[data-ud-tran]')) return; const c = udCfg(); c.tran = Math.max(5, Math.min(50, Number(t.value) || 15)); await udLuu(c); toast('Đã lưu ✓'); });
/* danh sách chương trình tặng tay (cho hộp 🎁 tặng ưu đãi) */
const udTangTay = () => udCfg().ds.filter(x => (x.loai === 'rieng' || x.loai === 'gioi_thieu' || x.loai === 'hoc_lai') && udChay(x));
