/* =========================================================
   STORY "CHỮ HÁN MỖI TUẦN · 每周一字" (bản 10.39)
   25 ảnh 1080×1920 (13 chữ Hán + 12 fact) trong thư mục chu-han/, đăng lần lượt mỗi tối Chủ nhật.
   cai_dat 'chu_han_da_dang' = { ds: [id đã đăng], lan: 'YYYY-MM-DD' lần đánh dấu gần nhất }
   Chủ nhật (và thứ Hai nếu tuần này chưa đăng) mục "Cần làm hôm nay" nhắc Thầy.
   ========================================================= */
/* (01/2027) xen kẽ: một tuần chữ Hán, một tuần fact "Bạn có biết?" (id bắt đầu bằng f). Ngày dự kiến tính từ CN 3/1/2027 */
const CHU_HAN = [
  ['01-ta', '她'],
  ['f01-shi', 'Quả hồng', 1], ['02-beng', '甭'], ['f02-yu', 'Cá, dư', 1], ['03-mai', '卖'], ['f03-fu', 'Phúc ngược', 1], ['04-bei', '贝'],
  ['f04-520', '520', 1], ['05-kan', '看'], ['f05-cha', '茶 trà', 1], ['06-jia', '家'], ['f06-ba', 'Số 8', 1], ['07-ming', '明'],
  ['f07-jiayou', '加油', 1], ['08-jiong', '囧'], ['f08-zhong', 'Đồng hồ', 1], ['09-pingpang', '乒乓'], ['f09-kuaizi', '筷子', 1], ['10-aotu', '凹凸'],
  ['f10-mashang', '马上', 1], ['11-chen', '尘'], ['f11-dongxi', '东西', 1], ['12-bi', '笔'], ['f12-duanwu', 'Đoan Ngọ', 1], ['13-wang', '网'],
].map(([id, chu, fact]) => ({ id: 'chu-han-' + id, chu, fact: !!fact }));
const CHU_HAN_V = '11.0';
const chDaDang = () => { const v = caiDat('chu_han_da_dang', null) || {}; return { ds: v.ds || [], lan: v.lan || '' }; };
const chTiep = () => CHU_HAN.find(x => !chDaDang().ds.includes(x.id));
/* Chủ nhật đầu tuần (theo tuần Thứ Hai → Chủ nhật, nhắc từ Chủ nhật tới hết thứ Hai) */
function chCanNhac(hn = homNay()) {
  const t = new Date(hn + 'T00:00:00').getDay();
  if (t !== 0 && t !== 1) return null;
  const cn = t === 0 ? hn : congNgay(hn, -1), x = chTiep();
  if (!x || chDaDang().lan >= cn) return null;
  return { ...x, homNay: t === 0 };
}
async function chDanhDau(id, da) {
  const v = chDaDang(), ds = v.ds.filter(y => y !== id); if (da) ds.push(id);
  await luuCaiDat('chu_han_da_dang', { ds, lan: da ? homNay() : v.lan });
  if (typeof ve === 'function') ve();
}
function moChuHan(idChon) {
  const dau = idChon || (chTiep() || CHU_HAN[0]).id;
  const h = moHop({
    tieuDe: 'Ảnh story mỗi tuần: chữ Hán và Bạn có biết?', rong: true,
    noiDung: `<p class="mo nho">Mỗi tối Chủ nhật đăng 1 ảnh lên story Zalo, xen kẽ chữ Hán và fact theo thứ tự. Đăng xong bấm <b>Đã đăng</b>: ảnh tự hiện lên mục Bạn có biết? ở trang chủ, và tuần sau web nhắc ảnh tiếp theo.</p>
      <div class="ch-khung" style="display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:18px;align-items:start">
        <div class="ch-luoi" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:10px"></div>
        <div><img data-ch-to alt="" style="width:100%;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.15)">
          <button class="nut chinh rong" data-ch-tai style="margin-top:10px">⤓ Tải ảnh</button><button class="nut rong" data-ch-chep style="margin-top:8px">⧉ Chép ảnh (dán vào Zalo)</button>
          <button class="nut rong" data-ch-dd style="margin-top:8px"></button><p class="mo nho" data-ch-tt></p></div>
      </div>`,
    nut: [{ chu: 'Đóng', bam: () => { } }],
  });
  const n = h.nen; let cur = dau;
  const luoi = () => {
    const da = chDaDang().ds, tiep = chTiep();
    n.querySelector('.ch-luoi').innerHTML = CHU_HAN.map((x, i) => `<button type="button" data-ch="${x.id}" style="border:2px solid ${x.id === cur ? '#CF3D2F' : 'transparent'};border-radius:12px;padding:4px;background:#fff;cursor:pointer;text-align:center;font-size:12px;line-height:1.3">
      <img src="chu-han/nho-${x.id}.jpg?v=${CHU_HAN_V}" alt="" style="width:100%;border-radius:8px;display:block;${da.includes(x.id) ? 'opacity:.45' : ''}">${i + 1}. ${esc(x.chu)}${da.includes(x.id) ? ' <b style="color:#3E8E5A">✓</b>' : tiep && tiep.id === x.id ? '<br><b style="color:#CF3D2F">đăng tiếp</b>' : ''}</button>`).join('');
    n.querySelector('[data-ch-dd]').textContent = da.includes(cur) ? '↺ Bỏ đánh dấu đã đăng' : '✓ Đã đăng ảnh này';
  };
  const chon = id => { cur = id; n.querySelector('[data-ch-to]').src = `chu-han/${id}.jpg?v=${CHU_HAN_V}`; n.querySelector('[data-ch-tt]').textContent = ''; luoi(); };
  const layBlob = async png => {
    const b = await (await fetch(`chu-han/${cur}.jpg?v=${CHU_HAN_V}`)).blob(); if (!png) return b;
    const img = await createImageBitmap(b), c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  };
  n.addEventListener('click', async e => {
    const b = e.target.closest('[data-ch]'); if (b) return chon(b.dataset.ch);
    const tt = n.querySelector('[data-ch-tt]');
    if (e.target.closest('[data-ch-tai]')) { taiFile(await layBlob(false), `story-${cur}.jpg`, 'image/jpeg'); tt.textContent = 'Đã tải ảnh ✓'; }
    else if (e.target.closest('[data-ch-chep]')) {
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': layBlob(true) })]); tt.textContent = 'Đã chép ảnh – mở Zalo và dán ✓'; }
      catch (er) { tt.textContent = 'Trình duyệt chưa cho chép ảnh – Thầy bấm Tải ảnh nhé'; }
    } else if (e.target.closest('[data-ch-dd]')) {
      const da = !chDaDang().ds.includes(cur); await chDanhDau(cur, da);
      tt.textContent = da ? 'Đã ghi nhận ✓ Tuần sau web nhắc ảnh tiếp theo' : 'Đã bỏ đánh dấu'; luoi();
    }
  });
  if (innerWidth < 700) n.querySelector('.ch-khung').style.gridTemplateColumns = '1fr';
  chon(dau);
}
HD_THEM.push({ 'chu-han': el => moChuHan(el.dataset.id) });
