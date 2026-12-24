/* =========================================================
   Quản lý trang chủ guangyuhanyu.github.io
   cai_dat 'trang_chu' = {
     thiep:  [{ id, anh, file, tieu_de, nut_chu, nut_link, tu, den, bat }],   // ảnh/thiệp hiện giữa màn hình khi mở trang
     banner: [{ id, chu, link, tu, den, bat }] }                              // câu thông báo nhỏ trên đầu trang
   Trang chủ đọc qua hàm trang_chu_cong_khai() (chỉ đọc đúng mục này).
   ========================================================= */
const TC_URL = 'https://guangyuhanyu.github.io/';
const tcCfg = () => Object.assign({ thiep: [], banner: [] }, caiDat('trang_chu', {}) || {});
async function tcLuu(cfg) { await luuCaiDat('trang_chu', cfg); }
function tcTinhTrang(x) {
  const h = homNay();
  if (x.bat === false) return ['Đang tắt', 'mo'];
  if (x.tu && x.tu > h) return [`Hẹn hiện từ ${ngayNgan(x.tu)}`, 'canh'];
  if (x.den && x.den < h) return ['Đã hết hạn', 'mo'];
  return ['Đang hiện trên trang chủ', 'tot'];
}
const tcKhoang = x => x.tu || x.den ? `${x.tu ? ngayNgan(x.tu) : '…'} → ${x.den ? ngayNgan(x.den) : 'không hạn'}` : 'Không giới hạn ngày';

function vTrangChu() {
  const c = tcCfg();
  const the = (x, tt) => `<span class="the ${tt[1]}">${tt[0]}</span>`;
  const dsThiep = c.thiep.length ? c.thiep.map(t => { const tt = tcTinhTrang(t); return `<div class="tc-dong">
      <img src="${esc(t.anh)}" alt="" class="tc-anh" loading="lazy">
      <div class="tc-nd"><b>${esc(t.tieu_de || '(không tiêu đề)')}</b> ${the(t, tt)}<small class="mo">${tcKhoang(t)}${t.nut_link ? ' · nút: ' + esc(t.nut_chu || 'bấm ảnh') : ''}</small></div>
      <div class="tc-nut"><button class="nut nho" data-act="tc-bat" data-loai="thiep" data-id="${t.id}">${t.bat === false ? 'Bật' : 'Tắt'}</button><button class="nut nho" data-act="tc-sua-thiep" data-id="${t.id}">Sửa</button></div></div>`; }).join('') : oTrong('Chưa có thiệp / ảnh thông báo nào.');
  const dsBanner = c.banner.length ? c.banner.map(b => { const tt = tcTinhTrang(b); return `<div class="tc-dong">
      <div class="tc-nd"><b>${esc(b.chu)}</b> ${the(b, tt)}<small class="mo">${tcKhoang(b)}${b.link ? ' · link: ' + esc(b.link) : ''}</small></div>
      <div class="tc-nut"><button class="nut nho" data-act="tc-bat" data-loai="banner" data-id="${b.id}">${b.bat === false ? 'Bật' : 'Tắt'}</button><button class="nut nho" data-act="tc-sua-banner" data-id="${b.id}">Sửa</button></div></div>`; }).join('') : oTrong('Chưa có câu banner nào.');
  return `<header class="dau-trang gon"><div><p class="mat-tren">guangyuhanyu.github.io</p><h1>${ICON['trang-chu'] || '🏠'} Trang chủ</h1></div></header>
    <p class="mo">Thầy tự thêm thiệp chúc mừng, ảnh thông báo và câu banner cho <a href="${TC_URL}" target="_blank" rel="noopener">guangyuhanyu.github.io</a>. Mục đang bật và trong khoảng ngày sẽ hiện cho mọi người, lưu xong là có ngay (không cần đăng lại web).</p>
    <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🎴 Thiệp / ảnh thông báo</h2><button class="nut chinh nho" data-act="tc-sua-thiep">＋ Thầy tự thêm</button></div>
      <p class="mo nho">Hiện giữa màn hình khi học viên mở trang chủ, mỗi máy 1 lần/ngày. Nhiều thiệp cùng lúc thì hiện thiệp đứng đầu danh sách.</p>${dsThiep}</section>
    <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>📣 Câu banner nhỏ</h2><button class="nut chinh nho" data-act="tc-sua-banner">＋ Thầy tự thêm</button></div>
      <p class="mo nho">Dải chữ mảnh trên cùng trang chủ, có thể gắn link. Nhiều câu thì tự chạy vòng 6 giây/câu.</p>${dsBanner}</section>
    <style>.tc-dong{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px dashed var(--vien,#e3d9bd)}.tc-anh{width:64px;height:64px;object-fit:cover;border-radius:10px;flex:0 0 auto;background:#eee}.tc-nd{flex:1;min-width:0}.tc-nd small{display:block;margin-top:2px}.tc-nut{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.dau-the{display:flex;justify-content:space-between;align-items:center;gap:8px}.dau-the h2{margin:0}</style>`;
}

/* nén ảnh lớn trước khi tải lên (cạnh dài tối đa 1600px) */
function tcNenAnh(f) {
  return new Promise(res => {
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 900000) return res(f);
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      cv.toBlob(b => res(b && b.size < f.size ? new File([b], f.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : f), 'image/jpeg', 0.88);
    }; img.onerror = () => res(f); img.src = URL.createObjectURL(f);
  });
}
function tcO(x, ten) { return `<div class="luoi-form"><label>Hiện từ ngày<input type="date" name="tu" value="${x.tu || ''}"></label><label>Đến hết ngày<input type="date" name="den" value="${x.den || ''}"></label></div>
  <label class="hop-chon-dong"><input type="checkbox" name="bat" ${x.bat === false ? '' : 'checked'}> Bật ${ten}</label><p class="mo nho" style="margin:2px 0 0">Để trống ngày = hiện ngay và không tự tắt.</p>`; }

function moSuaThiep(id) {
  const c = tcCfg(), t = c.thiep.find(x => x.id === id), x = t || {};
  moHop({ tieuDe: t ? 'Sửa thiệp / ảnh thông báo' : '＋ Thêm thiệp / ảnh thông báo', noiDung: `
    <label>Ảnh <small class="mo">(JPG/PNG, ảnh dọc hoặc vuông đẹp nhất)</small><input type="file" name="_anh" accept="image/*"></label>
    <div class="tc-xem" style="margin:4px 0 10px">${x.anh ? `<img src="${esc(x.anh)}" style="max-width:100%;max-height:260px;border-radius:10px">` : ''}</div><p class="mo nho tc-tt" style="margin:0 0 6px"></p>
    <label>Dòng chữ dưới ảnh <small class="mo">(không bắt buộc)</small><input name="tieu_de" value="${esc(x.tieu_de || '')}" placeholder="VD: Chúc mừng Giáng sinh 🎄"></label>
    <div class="luoi-form"><label>Chữ trên nút <small class="mo">(không bắt buộc)</small><input name="nut_chu" value="${esc(x.nut_chu || '')}" placeholder="VD: Đăng ký ngay"></label>
    <label>Link khi bấm <small class="mo">(không bắt buộc)</small><input name="nut_link" value="${esc(x.nut_link || '')}" placeholder="https://…"></label></div>
    <p class="mo nho" style="margin:0 0 8px">Có link mà để trống chữ nút → bấm vào ảnh là mở link.</p>
    ${tcO(x, 'thiệp này')}`,
    khiMo: n => {
      const inp = $('[name=_anh]', n), tt = $('.tc-tt', n);
      inp.addEventListener('change', async () => {
        const f0 = inp.files[0]; if (!f0) return;
        if (!coSupa()) { tt.textContent = '⚠ Cần đăng nhập Supabase để tải ảnh'; return; }
        tt.textContent = 'Đang tải ảnh lên…';
        try {
          const f = await tcNenAnh(f0), duoi = (f.name.match(/\.\w+$/) || ['.jpg'])[0].toLowerCase();
          const path = `trang-chu/${Date.now().toString(36)}${duoi}`;
          const { error } = await DBX.sb.storage.from('tai-lieu').upload(path, f, { contentType: f.type || 'image/jpeg' });
          if (error) throw error;
          n.dataset.anh = DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl; n.dataset.file = path;
          $('.tc-xem', n).innerHTML = `<img src="${n.dataset.anh}" style="max-width:100%;max-height:260px;border-radius:10px">`;
          tt.textContent = `✓ Đã tải ảnh (${(f.size / 1048576).toFixed(1).replace('.', ',')} MB) – bấm Lưu`;
        } catch (e) { tt.textContent = '⚠ Chưa tải được ảnh: ' + (e.message || e); }
      });
    },
    nut: [...(t ? [{ chu: 'Xoá', trai: true, bam: async () => { if (!(await hoi('Xoá thiệp này khỏi trang chủ?', 'Xoá', 'nguy'))) return false; if (t.file && coSupa()) DBX.sb.storage.from('tai-lieu').remove([t.file]).catch(() => { }); const c2 = tcCfg(); c2.thiep = c2.thiep.filter(y => y.id !== t.id); await tcLuu(c2); toast('Đã xoá thiệp'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const f = docForm(n), anh = n.dataset.anh || x.anh;
        if (!anh) { toast('Thầy chọn ảnh trước nhé', 'canh'); return false; }
        if (f.tu && f.den && f.den < f.tu) { toast('Ngày kết thúc đang trước ngày bắt đầu', 'canh'); return false; }
        let link = (f.nut_link || '').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
        const moi = { id: t ? t.id : 'th' + Date.now().toString(36), anh, file: n.dataset.file || x.file || '', tieu_de: (f.tieu_de || '').trim(), nut_chu: (f.nut_chu || '').trim(), nut_link: link, tu: f.tu || '', den: f.den || '', bat: !!f.bat };
        if (t && t.file && n.dataset.file && t.file !== n.dataset.file && coSupa()) DBX.sb.storage.from('tai-lieu').remove([t.file]).catch(() => { });
        const c2 = tcCfg(); c2.thiep = t ? c2.thiep.map(y => y.id === t.id ? moi : y) : [moi, ...c2.thiep];
        await tcLuu(c2); toast(t ? 'Đã lưu thiệp ✓' : 'Đã thêm thiệp ✓'); ve();
      } }] });
}

function moSuaBanner(id) {
  const c = tcCfg(), b = c.banner.find(x => x.id === id), x = b || {};
  moHop({ tieuDe: b ? 'Sửa câu banner' : '＋ Thêm câu banner', noiDung: `
    <label>Câu thông báo<input name="chu" maxlength="140" value="${esc(x.chu || '')}" placeholder="VD: Lớp nghỉ Tết từ 14/2 đến 22/2 · Chúc mọi người năm mới an khang!"></label>
    <label>Link khi bấm <small class="mo">(không bắt buộc)</small><input name="link" value="${esc(x.link || '')}" placeholder="https://…"></label>
    ${tcO(x, 'câu này')}`,
    nut: [...(b ? [{ chu: 'Xoá', trai: true, bam: async () => { if (!(await hoi('Xoá câu banner này?', 'Xoá', 'nguy'))) return false; const c2 = tcCfg(); c2.banner = c2.banner.filter(y => y.id !== b.id); await tcLuu(c2); toast('Đã xoá'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const f = docForm(n); if (!(f.chu || '').trim()) { toast('Thầy nhập câu thông báo nhé', 'canh'); return false; }
        if (f.tu && f.den && f.den < f.tu) { toast('Ngày kết thúc đang trước ngày bắt đầu', 'canh'); return false; }
        let link = (f.link || '').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
        const moi = { id: b ? b.id : 'bn' + Date.now().toString(36), chu: f.chu.trim(), link, tu: f.tu || '', den: f.den || '', bat: !!f.bat };
        const c2 = tcCfg(); c2.banner = b ? c2.banner.map(y => y.id === b.id ? moi : y) : [...c2.banner, moi];
        await tcLuu(c2); toast(b ? 'Đã lưu ✓' : 'Đã thêm câu banner ✓'); ve();
      } }] });
}

HD_THEM.push({
  'tc-sua-thiep': el => moSuaThiep(el.dataset.id),
  'tc-sua-banner': el => moSuaBanner(el.dataset.id),
  'tc-bat': async el => { const c = tcCfg(), ds = c[el.dataset.loai] || [], x = ds.find(y => y.id === el.dataset.id); if (!x) return; x.bat = x.bat === false; await tcLuu(c); toast(x.bat ? 'Đã bật ✓' : 'Đã tắt'); ve(); },
});
