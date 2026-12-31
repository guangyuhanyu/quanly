/* =========================================================
   Quản lý trang chủ guangyuhanyu.github.io
   cai_dat 'trang_chu' = {
     thiep:  [{ id, anh, file, tieu_de, nut_chu, nut_link, tu, den, bat }],   // ảnh/thiệp hiện giữa màn hình khi mở trang
     banner: [{ id, chu, link, tu, den, bat }] }                              // câu thông báo nhỏ trên đầu trang
   Trang chủ đọc qua hàm trang_chu_cong_khai() (chỉ đọc đúng mục này).
   ========================================================= */
const TC_URL = 'https://guangyuhanyu.github.io/';
const TC_LE = [['01-tet-duong-lich', 'Tết Dương lịch', '1/1'], ['02-le-tinh-nhan', 'Lễ Tình nhân', '14/2'], ['03-giao-thua', 'Giao thừa', '30 Tết'], ['04-tet-nguyen-dan', 'Tết Nguyên đán', 'Mùng 1–3 Tết'], ['05-tet-nguyen-tieu', 'Rằm tháng Giêng', '15/1 âm'],
  ['06-quoc-te-phu-nu', 'Quốc tế Phụ nữ', '8/3'], ['07-30-4-1-5', 'Lễ 30/4 – 1/5', '30/4, 1/5'], ['08-quoc-te-thieu-nhi', 'Quốc tế Thiếu nhi', '1/6'], ['09-tet-doan-ngo', 'Tết Đoan Ngọ', '5/5 âm'], ['10-that-tich', 'Thất tịch', '7/7 âm'],
  ['11-quoc-khanh', 'Quốc khánh', '2/9'], ['12-trung-thu', 'Trung thu', '15/8 âm'], ['13-phu-nu-viet-nam', 'Phụ nữ Việt Nam', '20/10'], ['14-nha-giao-viet-nam', 'Nhà giáo Việt Nam', '20/11'], ['15-giang-sinh', 'Giáng sinh', '24–25/12']];
const tcCfg = () => Object.assign({ thiep: [], banner: [] }, caiDat('trang_chu', {}) || {});
async function tcLuu(cfg) { await luuCaiDat('trang_chu', cfg); }
function tcTinhTrang(x) {
  const h = homNay();
  if (x.bat === false) return ['Đang tắt', 'mo'];
  if (x.tu && x.tu > h) return [`Hẹn hiện từ ${ngayNgan(x.tu)}`, 'canh'];
  if (x.den && x.den < h) return ['Đã hết hạn', 'mo'];
  return ['Đang hiện trên trang chủ', 'tot'];
}
function tbTinh(c) { const t = c.thong_bao; if (!t || !t.html) return '<span class="the mo">Chưa có</span>'; const tt = tcTinhTrang(t); return `<span class="the ${tt[1]}">${tt[0]}</span>`; }
const NH_MUA = [['xuan', '🌸 Xuân'], ['ha', '🍃 Hè'], ['thu', '🍁 Thu'], ['dong', '❄️ Đông'], ['tet', '🧧 Tết'], ['nguyen', '🏮 Nguyên Tiêu'], ['doan', '🎋 Đoan Ngọ'], ['trungthu', '🌕 Trung thu'], ['noel', '🎄 Noel']];
/* lễ nằm trong một mùa: chưa chỉnh thì phát nhạc của mùa đó */
const NH_LE = { nguyen: ['xuan', 'Xuân'], doan: ['ha', 'Hè'], trungthu: ['thu', 'Thu'], noel: ['dong', 'Đông'] };
const NH_MD = { tet: [true, .2], xuan: [false, .22], ha: [false, .2], thu: [false, .26], trungthu: [false, .2], dong: [false, .22], nguyen: [true, .2], doan: [true, .2], noel: [true, .2] };
function nhCua(c, k) { const n = (c.nhac || {})[k] || {}, md = NH_MD[k]; return { bat: n.bat != null ? n.bat : md[0], vol: n.vol != null ? n.vol : md[1], url: n.url || '', file: n.file || '', ten: n.ten || '' }; }
async function nhLuu(k, sua) { const c = tcCfg(); c.nhac = Object.assign({}, c.nhac || {}); c.nhac[k] = Object.assign(nhCua(c, k), sua); await tcLuu(c); }
const tcKhoang = x => x.tu || x.den ? `${x.tu ? ngayNgan(x.tu) : '…'} → ${x.den ? ngayNgan(x.den) : 'không hạn'}` : 'Không giới hạn ngày';

const TC_NHOM = [['Đăng bài', [['tin', 'Bảng tin'], ['banner', 'Banner'], ['tb', 'Khung thông báo'], ['thiep', 'Thiệp']]], ['Giao diện', [['mua', 'Mùa và lễ'], ['nhac', 'Nhạc nền']]], ['Nội dung trang', [['gt', 'Giáo trình'], ['dau', 'Đầu trang'], ['menu', 'Menu'], ['dk', 'Khung đăng ký']]], ['Học viên', [['ln', 'Lời nhắn'], ['tk', 'Thống kê']]]];
let TC_NHAN_NAY = '';
function tcNhanNay() { const co = k => TC_NHOM.some(n => n[1].some(x => x[0] === k)); if (!TC_NHAN_NAY) try { TC_NHAN_NAY = localStorage.getItem('gyq_tc_nhan') || ''; } catch (e) { } return co(TC_NHAN_NAY) ? TC_NHAN_NAY : (TC_NHAN_NAY = 'tin'); }
function tcMoNhan(k) { TC_NHAN_NAY = k; try { localStorage.setItem('gyq_tc_nhan', k); } catch (e) { } document.querySelectorAll('[data-tc-nhan]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tcNhan === k)); document.querySelectorAll('[data-tc-phan]').forEach(d => { d.hidden = d.dataset.tcPhan !== k; if (d.hidden) d.querySelectorAll('audio').forEach(a => a.pause()); }); }
document.addEventListener('click', e => { const b = e.target.closest('[data-tc-nhan]'); if (b) tcMoNhan(b.dataset.tcNhan); });

function vTrangChu() {
  setTimeout(() => { if (typeof tkTai === 'function') { if (TKX.ds) tkVe(); else tkTai(); } }, 0);
  const c = tcCfg();
  const the = (x, tt) => `<span class="the ${tt[1]}">${tt[0]}</span>`;
  const dsThiep = c.thiep.length ? c.thiep.map(t => { const tt = tcTinhTrang(t); return `<div class="tc-dong">
      <img src="${esc(t.anh)}" alt="" class="tc-anh" loading="lazy">
      <div class="tc-nd"><b>${esc(t.tieu_de || '(không tiêu đề)')}</b> ${the(t, tt)}<small class="mo">${tcKhoang(t)}${t.nut_link ? ' · nút: ' + esc(t.nut_chu || 'bấm ảnh') : ''}</small></div>
      <div class="tc-nut"><button class="nut nho" data-act="tc-bat" data-loai="thiep" data-id="${t.id}">${t.bat === false ? 'Bật' : 'Tắt'}</button><button class="nut nho" data-act="tc-sua-thiep" data-id="${t.id}">Sửa</button></div></div>`; }).join('') : oTrong('Chưa có thiệp / ảnh thông báo nào.');
  const dsBanner = c.banner.length ? c.banner.map(b => { const tt = tcTinhTrang(b); return `<div class="tc-dong">
      <div class="tc-nd"><b>${esc(b.chu)}</b> ${the(b, [tt[0].replace(' trên trang chủ', ''), tt[1]])}${b.loai === 'nghi' ? ' <span class="the canh">Lịch nghỉ</span>' : b.loai === 'uu_ngay' ? ' <span class="the">Nhắc mỗi ngày</span>' : ''}<small class="mo">${tcKhoang(b)} · hiện ở: ${bnrTen(b)}${b.link ? ' · link: ' + esc(b.link) : ''}</small></div>
      <div class="tc-nut"><button class="nut nho" data-act="tc-bat" data-loai="banner" data-id="${b.id}">${b.bat === false ? 'Bật' : 'Tắt'}</button><button class="nut nho" data-act="tc-sua-banner" data-id="${b.id}">Sửa</button></div></div>`; }).join('') : oTrong('Chưa có câu banner nào.');
  const p = typeof tcThemPhan === 'function' ? tcThemPhan() : {}, cho = typeof LN !== 'undefined' && LN.ds ? LN.ds.filter(r => r.trang_thai === 'cho_duyet').length : 0;
  /* mỗi nhãn một phần; các phần vẫn nằm sẵn trên trang (chỉ ẩn) nên đổi nhãn không mất chữ đang soạn */
  const PHAN = {
    tin: `<section class="the-giay" id="tin-khung" style="margin-bottom:16px"><div class="dau-the"><h2>📰 Bảng tin · Tin tức Hán ngữ</h2><button class="nut nho" data-act="chu-han">字 Chữ Hán mỗi tuần</button>${TC_TIN_SUA ? '<span class="the canh">Đang sửa bài</span>' : ''}</div>
      <p class="mo nho">Hiện ở mục "Bảng tin" trên trang chủ. Tin <b>📌 ghim</b> luôn nằm đầu, các tin còn lại theo thứ tự Thầy xếp bằng nút ▲▼; trang chủ hiện 3 tin, còn lại trong "Xem tất cả tin". Ô "Chữ Hán tuần này" tự lấy ảnh story Thầy đã bấm <b>Đã đăng</b>.</p>
      ${tcSoanTin(c)}
      <h3 style="margin:18px 0 4px;font-size:15px">Bài đã đăng (${(c.tin || []).length})</h3>${tcDsTin(c)}</section>`,
    banner: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>📣 Câu banner nhỏ</h2><button class="nut chinh nho" data-act="tc-sua-banner">＋ Thầy tự thêm</button></div>
      <p class="mo nho">Dải chữ mảnh trên cùng trang chủ, có thể gắn link. Nhiều câu thì tự chạy vòng 6 giây/câu.</p>${dsBanner}</section>`,
    tb: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🪧 Khung thông báo</h2>${tbTinh(c)}</div>
      <p class="mo nho">Khung có viền mây nằm dưới câu giới thiệu ở đầu trang chủ. Bôi đen chữ rồi bấm nút để định dạng.</p>
      ${tbCongCu()}
      ${TB_MOI ? '<p class="mo nho" style="margin:0 0 6px"><b>Đang soạn thông báo mới</b> – bấm Lưu để đưa lên trang chủ (thông báo cũ vẫn còn trong danh sách bên dưới).</p>' : ''}
      <div id="tb-soan" class="tb-soan" contenteditable="true">${TB_MOI ? '' : (c.thong_bao && c.thong_bao.html) || ''}</div>
      <div class="luoi-form" style="margin-top:8px"><label>Hiện từ ngày<input type="date" id="tb-tu" value="${TB_MOI ? '' : (c.thong_bao || {}).tu || ''}"></label><label>Đến hết ngày<input type="date" id="tb-den" value="${TB_MOI ? '' : (c.thong_bao || {}).den || ''}"></label></div>
      <label class="hop-chon-dong"><input type="checkbox" id="tb-bat" ${!TB_MOI && (c.thong_bao || {}).bat === false ? '' : 'checked'}> Bật khung thông báo</label>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap">${TB_MOI ? '<button class="nut nho" data-act="tc-tb-huy-moi">Huỷ</button>' : '<button class="nut nho" data-act="tc-tb-moi">＋ Soạn thông báo mới</button><button class="nut nho" data-act="tc-tb-xoa">Gỡ khỏi trang chủ</button>'}<button class="nut chinh nho" data-act="tc-tb-luu">Lưu thông báo</button></div>
      <h3 style="margin:18px 0 4px;font-size:15px">Thông báo đã lưu (${(c.tb_luu || []).length})</h3>${tbDsLuu(c)}
    </section>${c.tb_cu_tat ? '' : p.cu || ''}`,
    thiep: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🎴 Thiệp / ảnh thông báo</h2><button class="nut chinh nho" data-act="tc-sua-thiep">＋ Thầy tự thêm</button></div>
      <p class="mo nho">Hiện giữa màn hình khi học viên mở trang chủ, mỗi máy 1 lần/ngày. Nhiều thiệp cùng lúc thì hiện thiệp đứng đầu danh sách.</p>${dsThiep}</section>
    <section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🎉 Thiệp chúc lễ tự động</h2></div>
      <p class="mo nho" style="margin-top:0">Đúng ngày lễ, trang chủ tự hiện thiệp (mỗi máy 1 lần/ngày). Thầy tắt dịp không muốn chúc, hoặc thay bằng ảnh thiệp mới.</p>
      <div class="le-luoi">${TC_LE.map(([id, ten, ngay]) => { const x = (c.le || {})[id] || {}; return `<div class="le-the ${x.bat === false ? 'tat' : ''}">
        <img src="${esc(x.anh || TC_URL + 'le/' + id + '.jpg?v=4')}" alt="" loading="lazy">
        <div><b>${ten}</b><small class="mo">${ngay}${x.anh ? ' · ảnh Thầy thay' : ''}</small></div>
        <div class="tc-nut"><button class="nut nho" data-act="le-bat" data-id="${id}">${x.bat === false ? 'Bật' : 'Tắt'}</button><label class="nut nho" style="cursor:pointer">Đổi ảnh<input type="file" accept="image/*" data-le-anh="${id}" hidden></label>${x.anh ? `<button class="nut nho" data-act="le-goc" data-id="${id}">Ảnh gốc</button>` : ''}</div></div>`; }).join('')}</div></section>`,
    mua: p.mua || '',
    nhac: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🎵 Nhạc nền theo mùa</h2></div>
      <p class="mo nho">Nhạc phát rất nhỏ khi học viên chạm vào trang (họ tắt được bằng nút loa). Mỗi mùa, mỗi lễ Thầy bật/tắt, nghe thử, đổi âm lượng hoặc tải bài mp3 của mình lên.</p>
      ${NH_MUA.map(([k, ten]) => { const n = nhCua(c, k), le = NH_LE[k], theo = le && !n.url && ((c.nhac || {})[k] ? n.bat && k !== 'trungthu' : true); return `<div class="tc-dong nh-dong">
        <div class="tc-nd"><b>${ten}</b> <span class="the ${theo || !n.bat ? 'mo' : 'tot'}">${theo ? 'Theo nhạc mùa ' + le[1] : n.bat ? 'Đang bật' : 'Tắt'}</span><small class="mo">${theo ? 'Tải bài riêng cho dịp này thì bấm Đổi bài' : n.url ? 'Nhạc Thầy tải lên' + (n.ten ? ': ' + esc(n.ten) : '') : 'Nhạc có sẵn của web'}</small>
          <audio controls preload="none" src="${esc(n.url || TC_URL + 'nhac/' + (le && k !== 'trungthu' ? le[0] : k) + '.mp3')}" style="width:100%;height:32px;margin-top:4px"></audio>
          <label class="nh-vol">Âm lượng <input type="range" min="0" max="60" step="2" value="${Math.round(n.vol * 100)}" data-nh-vol="${k}"> <span>${Math.round(n.vol * 100)}%</span></label></div>
        <div class="tc-nut" style="flex-direction:column;align-items:stretch"><button class="nut nho ${n.bat ? '' : 'chinh'}" data-act="nh-bat" data-k="${k}">${n.bat ? 'Tắt' : 'Bật'}</button>
          <label class="nut nho" style="cursor:pointer;text-align:center">⬆ Đổi bài<input type="file" accept="audio/*" hidden data-nh-tai="${k}"></label>
          ${n.url ? `<button class="nut nho" data-act="nh-goc" data-k="${k}">Dùng nhạc sẵn</button>` : ''}</div></div>`; }).join('')}
    </section>`,
    gt: typeof cdHtml === 'function' ? cdHtml() : '',
    dau: p.dau || '', menu: p.menu || '', dk: p.dk || '',
    ln: typeof lnHtml === 'function' ? lnHtml() : '',
    tk: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>📊 Thống kê truy cập</h2></div><div id="tk-hop"></div></section>`
  };
  const nay = tcNhanNay();
  return `<header class="dau-trang gon"><div><p class="mat-tren">guangyuhanyu.github.io</p><h1>${ICON['trang-chu'] || '🏠'} Trang chủ</h1></div><a class="nut nho" href="${TC_URL}" target="_blank" rel="noopener">Mở trang chủ ↗</a></header>
    <nav class="tc-nhan the-giay" aria-label="Các phần của trang chủ">${TC_NHOM.map(([ten, ds]) => `<div><small>${ten}</small>${ds.map(([k, t]) => `<button type="button" data-tc-nhan="${k}" aria-pressed="${k === nay}">${t}${k === 'ln' && cho ? ` <span class="dem-nho">${cho}</span>` : ''}</button>`).join('')}</div>`).join('')}</nav>
    ${Object.keys(PHAN).map(k => `<div class="tc-phan" data-tc-phan="${k}"${k === nay ? '' : ' hidden'}>${PHAN[k]}</div>`).join('')}
    <style>.tc-nhan{display:grid;grid-template-columns:repeat(2,max-content);gap:12px 48px;margin:0 0 16px}.tc-nhan div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tc-nhan small{flex:0 0 100%;font:600 12px 'Be Vietnam Pro',sans-serif;color:#5D6F73}.tc-nhan button{min-height:38px;border:1px solid #d6c997;background:#fff;border-radius:99px;padding:0 14px;font:600 13.5px 'Be Vietnam Pro',sans-serif;color:#425961;cursor:pointer}.tc-nhan button[aria-pressed=true]{background:#425961;border-color:#425961;color:#fff}.tc-phan[hidden]{display:none!important}@media(max-width:760px){.tc-nhan{grid-template-columns:1fr;gap:8px;padding:12px}.tc-nhan button{padding:0 11px;font-size:13px}}</style>${p.css || ''}
    <style>.tc-dong{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px dashed var(--vien,#e3d9bd)}.tc-anh{width:64px;height:64px;object-fit:cover;border-radius:10px;flex:0 0 auto;background:#eee}.tc-nd{flex:1;min-width:0}.tc-nd small{display:block;margin-top:2px}.tc-nut{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.dau-the{display:flex;justify-content:space-between;align-items:center;gap:8px}.dau-the h2{margin:0}.nh-vol{display:flex;align-items:center;gap:8px;font-size:13px;margin-top:4px}.nh-vol input{flex:1}.tb-cong{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 6px}.tb-cong select{font:inherit;font-size:13px;padding:4px 6px;border-radius:8px}.tb-mau{display:inline-flex;gap:4px;align-items:center}.tb-mau button{width:20px;height:20px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #c9bf9f;cursor:pointer;padding:0}.tb-mau input{width:28px;height:24px;border:0;padding:0;background:none}.tb-emoji{display:flex;flex-wrap:wrap;gap:2px;margin-bottom:6px}.tb-emoji button{border:0;background:none;font-size:20px;cursor:pointer;padding:2px 4px;border-radius:6px}.tb-emoji button:hover{background:#f3ead2}.tb-soan{min-height:120px;padding:14px 16px;border:1px solid #d6c997;border-radius:12px;background:#fff;font:15px/1.7 'Be Vietnam Pro',sans-serif;color:#0D0E05;outline:none}.tb-soan:focus{box-shadow:0 0 0 2px rgba(200,163,58,.35)}.tb-soan:empty::before{content:'Gõ thông báo ở đây… VD: Lớp nghỉ Tết từ 14/2 đến 22/2 🧧';color:#a8a08a}.tin-mau-chon{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.tin-mau-chon input{display:none}.tin-mau-chon span{display:inline-grid;place-items:center;min-width:30px;height:30px;border-radius:8px;border:2px solid transparent;font-size:12px;padding:0 6px;background:#f1ece0;cursor:pointer;color:#5D6F73}.tin-mau-chon input:checked+span{border-color:#0D0E05;box-shadow:0 0 0 2px #fff inset}.tin-cham{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:1px}.tin-soan{min-height:260px!important;max-height:60vh;overflow:auto}.tb-soan img{max-width:100%;border-radius:10px;display:block;margin:6px 0}.tin-soan-khung{background:rgba(255,255,255,.45);border:1px solid var(--vien,#e3d9bd);border-radius:12px;padding:12px}</style>`;
}

let TB_MOI = false;
const tbChu = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
function tbDsLuu(c) {
  const ds = (c.tb_luu || []).slice().sort((a, b) => String(b.luu_luc || '').localeCompare(String(a.luu_luc || '')));
  if (!ds.length) return '<p class="mo nho" style="margin:6px 0 0">Chưa có. Mỗi lần Thầy bấm Lưu, thông báo sẽ được lưu vào đây.</p>';
  const dang = (c.thong_bao || {}).id;
  return ds.map(t => `<div class="tc-dong"><div class="tc-nd"><b>${esc(tbChu(t.html).slice(0, 90) || '(ảnh)')}${tbChu(t.html).length > 90 ? '…' : ''}</b> ${t.id === dang && (c.thong_bao || {}).html ? '<span class="the tot">Đang dùng</span>' : ''}<small class="mo">Lưu ${t.luu_luc ? ngayVN(t.luu_luc.slice(0, 10)) : ''}${t.tu || t.den ? ' · hiện ' + (t.tu ? ngayVN(t.tu) : '…') + ' – ' + (t.den ? ngayVN(t.den) : '…') : ''}</small></div>
    <div class="tc-nut">${t.id === dang && (c.thong_bao || {}).html ? '' : `<button class="nut nho" data-act="tc-tb-dung" data-id="${t.id}">Dùng lại</button>`}<button class="nut nho" data-act="tc-tb-xoa-luu" data-id="${t.id}">Xoá</button></div></div>`).join('');
}
function tbCongCu() { return `      <div class="tb-cong">
        <button type="button" class="nut nho" data-tb="bold" title="In đậm"><b>B</b></button><button type="button" class="nut nho" data-tb="italic" title="In nghiêng"><i>I</i></button><button type="button" class="nut nho" data-tb="underline" title="Gạch chân"><u>U</u></button><button type="button" class="nut nho" data-tb="strikeThrough" title="Gạch ngang"><s>S</s></button>
        <select data-tb-font title="Font chữ"><option value="">Font</option><option value="Be Vietnam Pro">Be Vietnam Pro</option><option value="Lora">Lora (tiêu đề)</option><option value="Noto Serif SC">Noto Serif SC (chữ Hán)</option><option value="Ma Shan Zheng">Thư pháp 毛笔</option></select>
        <select data-tb-co title="Cỡ chữ"><option value="">Cỡ</option><option value="2">Nhỏ</option><option value="3">Vừa</option><option value="4">Lớn</option><option value="5">Rất lớn</option></select>
        <span class="tb-mau">${['#0D0E05', '#5E1F0B', '#C8372A', '#8E2C22', '#C8A33A', '#425961', '#49717E', '#2F7A3A', '#B85C78'].map(m => `<button type="button" data-tb-mau="${m}" style="background:${m}" title="${m}"></button>`).join('')}<input type="color" data-tb-mau-tu value="#C8372A" title="Màu khác"></span>
        <button type="button" class="nut nho" data-tb="insertUnorderedList" title="Gạch đầu dòng">• Dòng</button>
        <button type="button" class="nut nho" data-tb-link title="Gắn link">🔗 Link</button><label class="nut nho" title="Chèn ảnh" style="cursor:pointer">🖼 Ảnh<input type="file" accept="image/*" hidden data-tb-anh></label>
        <button type="button" class="nut nho" data-tb="removeFormat" title="Bỏ định dạng">⌫ Bỏ định dạng</button>
      </div>
      <div class="tb-emoji">${['🎉', '🧧', '🏮', '🌸', '🍁', '❄️', '🎄', '🌕', '📚', '✍️', '📢', '⏰', '📅', '✅', '❗', '❤️', '🙏', '😊', '👉', '⭐', '🔥', '🎁', '☀️', '🍀'].map(e => `<button type="button" data-tb-emoji="${e}">${e}</button>`).join('')}</div>`; }
const TC_MAU = [['#425961', 'Xám xanh'], ['#7F2015', 'Đỏ son'], ['#2B3F5C', 'Lam chàm'], ['#2E5B4F', 'Ngọc bích'], ['#5B3D2A', 'Nâu trà'], ['#4A3956', 'Tím mực'], ['#4D5636', 'Xanh rêu'], ['#8A6A12', 'Vàng đồng']];
const TC_NHAN = ['Tin HSK', 'Lịch thi', 'Kinh nghiệm thi', 'Mẹo học', 'Ngữ pháp', 'Từ vựng', 'Chữ Hán', 'Văn hoá', 'Du học', 'Tuyển sinh'];
const tcTin = c => (c.tin || []).slice().sort((a, b) => (b.ghim ? 1 : 0) - (a.ghim ? 1 : 0)); // thứ tự = thứ tự Thầy xếp (tin ghim luôn ở trên)
function tcDsTin(c) {
  const ds = tcTin(c);
  if (!ds.length) return '<p class="mo nho" style="margin:6px 0 0">Chưa có tin nào.</p>';
  return ds.map((t, i) => `<div class="tc-dong">
      <div class="tc-xep"><button class="nut nho" data-act="tc-tin-xep" data-id="${t.id}" data-h="-1" title="Đưa lên trên"${i && !!ds[i - 1].ghim === !!t.ghim ? '' : ' disabled'}>▲</button><button class="nut nho" data-act="tc-tin-xep" data-id="${t.id}" data-h="1" title="Đưa xuống dưới"${i < ds.length - 1 && !!ds[i + 1].ghim === !!t.ghim ? '' : ' disabled'}>▼</button></div>
      <div class="tc-nd"><b>${t.ghim ? '📌 ' : ''}${esc(t.tieu_de)}</b> <span class="the ${t.bat === false ? 'mo' : 'tot'}">${t.bat === false ? 'Đang ẩn' : 'Đang hiện'}</span><small class="mo">${t.ngay ? ngayVN(t.ngay) : ''}${t.nhan ? ' · ' + esc(t.nhan) : ''}${t.link ? ' · link: ' + esc(t.link) : ''}</small></div>
      <div class="tc-nut"><button class="nut nho" data-act="tc-tin-link" data-id="${t.id}" title="Chép link mở thẳng bài này (dán vào Zalo, banner…)">🔗 Link</button><button class="nut nho" data-act="tc-ghim" data-id="${t.id}">${t.ghim ? 'Bỏ ghim' : '📌 Ghim'}</button><button class="nut nho" data-act="tc-bat" data-loai="tin" data-id="${t.id}">${t.bat === false ? 'Hiện' : 'Ẩn'}</button><button class="nut nho" data-act="tc-tin-sua" data-id="${t.id}">Sửa</button><button class="nut nho" data-act="tc-tin-xoa" data-id="${t.id}">Xoá</button></div></div>`).join('');
}
let TC_TIN_SUA = null;
function tcSoanTin(c) {
  const x = (TC_TIN_SUA && (c.tin || []).find(y => y.id === TC_TIN_SUA)) || { ngay: homNay(), bat: true };
  return `<div class="tin-soan-khung">
      <div class="luoi-form">
        <label class="ca-dong">Tiêu đề<input id="tin-tieu-de" maxlength="120" value="${esc(x.tieu_de || '')}" placeholder="VD: Lịch thi HSK tháng 3/2027 tại TP.HCM"></label>
        <label>Nhãn<input id="tin-nhan" list="tc-nhan-ds" maxlength="20" value="${esc(x.nhan || '')}" placeholder="Bấm chọn bên dưới hoặc tự gõ"><datalist id="tc-nhan-ds">${TC_NHAN.map(n => `<option value="${n}">`).join('')}</datalist></label>
        <label>Ngày đăng<input type="date" id="tin-ngay" value="${x.ngay || homNay()}"></label>
        <div class="ca-dong tc-nhan-chip">${TC_NHAN.map(n => `<button type="button" class="chip${x.nhan === n ? ' on' : ''}" data-act="tc-nhan-chon" data-v="${n}">${n}</button>`).join('')}</div>
        <label class="ca-dong">Tóm tắt 1 dòng <small class="mo">(hiện dưới tiêu đề ở trang chủ)</small><input id="tin-tom-tat" maxlength="160" value="${esc(x.tom_tat || '')}"></label>
      </div>
      <p class="mo nho" style="margin:10px 0 4px">Nội dung bài (học viên bấm vào tin sẽ đọc). Bôi đen chữ rồi bấm nút để định dạng.</p>
      <button type="button" class="nut nho" data-act="at-mo" style="margin:2px 0 4px">🎨 Tạo ảnh minh hoạ từ bài này</button>
      ${tbCongCu()}
      <div id="tin-soan" class="tb-soan tin-soan" contenteditable="true">${x.noi_dung_html || esc(x.noi_dung || '').replace(/\n/g, '<br>')}</div>
      <div class="luoi-form" style="margin-top:8px">
        <label class="ca-dong">Hoặc link bài viết ngoài <small class="mo">(có link thì bấm tin sẽ mở link thay vì nội dung)</small><input id="tin-link" value="${esc(x.link || '')}" placeholder="https://…"></label>
      </div>
      <label class="hop-chon-dong"><input type="checkbox" id="tin-ghim" ${x.ghim ? 'checked' : ''}> 📌 Ghim lên đầu</label>
      <label class="hop-chon-dong"><input type="checkbox" id="tin-bat" ${x.bat === false ? '' : 'checked'}> Hiện trên trang chủ</label>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px">${TC_TIN_SUA ? '<button class="nut nho" data-act="tc-tin-huy">Huỷ sửa</button>' : '<button class="nut nho" data-act="tc-tin-trang">Xoá trắng khung</button>'}<button class="nut chinh nho" data-act="tc-tin-luu">${TC_TIN_SUA ? 'Lưu bài' : 'Đăng tin'}</button></div>
    </div>`;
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

/* câu banner hiện ở đâu, loại gì (câu cũ chưa có 'noi' = chỉ trang chủ) */
const BNR_NOI = [['tc', 'Trang chủ'], ['lop', 'Lớp của tôi'], ['quyen', 'Trang các quyển (Q1–Q6, H1–H4)']];
const bnrNoi = b => b.noi || { tc: 1 };
const bnrTen = b => BNR_NOI.filter(n => bnrNoi(b)[n[0]]).map(n => n[0] === 'quyen' ? 'Trang các quyển' : n[1]).join(', ') || 'chưa chọn nơi nào';
/* lịch nghỉ: chọn ngày nghỉ thì tự điền ngày hiện (trước 7 ngày → hết ngày nghỉ) */
function bnrNgayNghi(o) { const h = o.closest('.hop'), q = n => h.querySelector(`[name=${n}]`), a = q('nghi_tu').value, z = q('nghi_den').value; if (a) { const d = new Date(a + 'T12:00:00'); d.setDate(d.getDate() - 7); q('tu').value = d.toISOString().slice(0, 10); } if (z || a) q('den').value = z || a; }
function moSuaBanner(id) {
  const c = tcCfg(), b = c.banner.find(x => x.id === id), x = b || {};
  moHop({ tieuDe: b ? 'Sửa câu banner' : '＋ Thêm câu banner', noiDung: `<style>.bnr-form>label,.bnr-form .luoi-form label{display:block;margin:0 0 10px;font-weight:600;font-size:13.5px}.bnr-form input:not([type=checkbox]),.bnr-form select{display:block;box-sizing:border-box;width:100%;max-width:100%;min-width:0;min-height:42px;margin-top:5px;padding:8px 12px;border:1px solid var(--vien);border-radius:10px;background:#fff;font:400 15px/1.4 inherit;font-family:inherit;color:inherit}.bnr-form input[type=date]{-webkit-appearance:none;appearance:none}.bnr-form label.hop-chon-dong{display:flex;align-items:center;gap:10px;min-height:36px;margin:0;font-weight:500}.bnr-form [type=checkbox]{flex:none;width:18px;height:18px;margin:0}.bnr-form fieldset small{display:block;margin-top:6px;line-height:1.5}</style><div class="bnr-form">
    <label>Câu thông báo<input name="chu" maxlength="140" value="${esc(x.chu || '')}" placeholder="VD: Lớp nghỉ Tết từ 14/2 đến 22/2 · Chúc mọi người năm mới an khang!"></label>
    <label>Link khi bấm <small class="mo">(không bắt buộc)</small><input name="link" value="${esc(x.link || '')}" placeholder="https://…"></label>
    ${(c.tin || []).length ? `<label>Hoặc bấm vào thì mở một bài trong Bảng tin<select onchange="if(this.value)this.closest('.hop').querySelector('[name=link]').value=this.value"><option value="">— chọn bài —</option>${(c.tin || []).map(t => `<option value="${TC_URL}#tin=${esc(t.id)}" ${x.link === TC_URL + '#tin=' + t.id ? 'selected' : ''}>${esc(t.tieu_de)}</option>`).join('')}</select></label>` : ''}
    <label>Loại tin<select name="loai" onchange="this.closest('.hop').querySelector('.bn-nghi').style.display=this.value==='nghi'?'':'none'"><option value="uu" ${x.loai !== 'nghi' && x.loai !== 'uu_ngay' ? 'selected' : ''}>Tin chung (tắt là thôi)</option><option value="uu_ngay" ${x.loai === 'uu_ngay' ? 'selected' : ''}>Tin chung (mỗi ngày nhắc lại)</option><option value="nghi" ${x.loai === 'nghi' ? 'selected' : ''}>Lịch nghỉ (màu đỏ, mỗi ngày nhắc lại, được ưu tiên)</option></select></label>
    <div class="bn-nghi luoi-form" style="${x.loai === 'nghi' ? '' : 'display:none'}"><label>Nghỉ từ ngày<input type="date" name="nghi_tu" value="${x.nghi_tu || ''}" onchange="bnrNgayNghi(this)"></label><label>Đến hết ngày<input type="date" name="nghi_den" value="${x.nghi_den || ''}" onchange="bnrNgayNghi(this)"></label></div>
    <fieldset class="bn-noi" style="margin:10px 0"><legend>Hiện ở đâu</legend>${BNR_NOI.map(n => `<label class="hop-chon-dong"><input type="checkbox" name="noi_${n[0]}" ${bnrNoi(x)[n[0]] ? 'checked' : ''}> ${n[1]}</label>`).join('')}<small class="mo">Ở các quyển, tin chỉ nằm đầu trang mục lục, không hiện trong bài, không hiện khi chiếu toàn màn hình và trên máy của Thầy.</small></fieldset>
    ${tcO(x, 'câu này')}</div>`,
    nut: [...(b ? [{ chu: 'Xoá', trai: true, bam: async () => { if (!(await hoi('Xoá câu banner này?', 'Xoá', 'nguy'))) return false; const c2 = tcCfg(); c2.banner = c2.banner.filter(y => y.id !== b.id); await tcLuu(c2); toast('Đã xoá'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const f = docForm(n); if (!(f.chu || '').trim()) { toast('Thầy nhập câu thông báo nhé', 'canh'); return false; }
        if (f.tu && f.den && f.den < f.tu) { toast('Ngày kết thúc đang trước ngày bắt đầu', 'canh'); return false; }
        let link = (f.link || '').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
        const moi = { id: b ? b.id : 'bn' + Date.now().toString(36), chu: f.chu.trim(), link, tu: f.tu || '', den: f.den || '', bat: !!f.bat, loai: f.loai || 'uu', noi: { tc: f.noi_tc ? 1 : 0, lop: f.noi_lop ? 1 : 0, quyen: f.noi_quyen ? 1 : 0 } };
        if (moi.loai === 'nghi') { moi.nghi_tu = f.nghi_tu || ''; moi.nghi_den = f.nghi_den || ''; }
        if (!moi.noi.tc && !moi.noi.lop && !moi.noi.quyen) { toast('Thầy chọn ít nhất một nơi hiện nhé', 'canh'); return false; }
        const c2 = tcCfg(); c2.banner = b ? c2.banner.map(y => y.id === b.id ? moi : y) : [...c2.banner, moi];
        await tcLuu(c2); toast(b ? 'Đã lưu ✓' : 'Đã thêm câu banner ✓'); ve();
      } }] });
}

/* bộ công cụ soạn khung thông báo */
let TB_VUNG = null;
let TB_O = null;
document.addEventListener('selectionchange', () => { const sel = getSelection(); if (!sel.rangeCount) return; const n = sel.anchorNode, o = n && (n.nodeType === 1 ? n : n.parentElement); const ed = o && o.closest && o.closest('.tb-soan'); if (ed) { TB_O = ed; TB_VUNG = sel.getRangeAt(0).cloneRange(); } });
function tbLam(fn, nut) { const kh = nut && nut.closest('section'), o = (kh && kh.querySelector('.tb-soan')) || TB_O || document.getElementById('tb-soan'); if (!o) return; if (TB_O !== o) TB_VUNG = null; TB_O = o; o.focus(); if (TB_VUNG) { const sel = getSelection(); sel.removeAllRanges(); sel.addRange(TB_VUNG); } try { document.execCommand('styleWithCSS', false, true); } catch (e) { } fn(); }
document.addEventListener('mousedown', e => { if (e.target.closest('.tb-cong button,.tb-emoji button')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tb],[data-tb-mau],[data-tb-emoji],[data-tb-link]'); if (!b || !b.closest('.tb-cong,.tb-emoji')) return;
  if (b.dataset.tb) tbLam(() => document.execCommand(b.dataset.tb, false, null), b);
  else if (b.dataset.tbMau) tbLam(() => document.execCommand('foreColor', false, b.dataset.tbMau), b);
  else if (b.dataset.tbEmoji) tbLam(() => document.execCommand('insertText', false, b.dataset.tbEmoji), b);
  else if (b.dataset.tbLink != null) { const sel = TB_VUNG && String(TB_VUNG); if (!sel || !sel.trim()) { toast('Thầy bôi đen chữ cần gắn link trước nhé', 'canh'); return; } let u = prompt('Dán link (VD: https://zalo.me/0358840411)'); if (!u) return; u = u.trim(); if (!/^(https?:|mailto:|tel:)/i.test(u)) u = 'https://' + u; tbLam(() => document.execCommand('createLink', false, u), b); }
});
document.addEventListener('change', async e => {
  const a = e.target.closest('[data-tb-anh]'); if (!a || !a.files[0]) return;
  const file = a.files[0]; a.value = '';
  if (!coSupa()) { toast('Cần đăng nhập Supabase để tải ảnh', 'canh'); return; }
  toast('Đang tải ảnh lên…');
  try {
    const f = await tcNenAnh(file), path = `tin/${Date.now().toString(36)}.${(f.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg')}`;
    const { error } = await DBX.sb.storage.from('tai-lieu').upload(path, f, { contentType: f.type || 'image/jpeg' }); if (error) throw error;
    const url = DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl;
    tbLam(() => document.execCommand('insertHTML', false, `<img src="${url}" alt=""><br>`), a);
    toast('Đã chèn ảnh ✓');
  } catch (er) { toast('Chưa tải được ảnh: ' + (er.message || er), 'canh'); }
});
document.addEventListener('change', e => {
  const f = e.target.closest('[data-tb-font]'), c = e.target.closest('[data-tb-co]'), m = e.target.closest('[data-tb-mau-tu]');
  if (f && f.value === 'Ma Shan Zheng' && !document.getElementById('f-msz')) { const lk = document.createElement('link'); lk.id = 'f-msz'; lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap'; document.head.appendChild(lk); }
  if (f && f.value) { tbLam(() => document.execCommand('fontName', false, f.value), f); f.value = ''; }
  if (c && c.value) { tbLam(() => document.execCommand('fontSize', false, c.value), c); c.value = ''; }
  if (m) tbLam(() => document.execCommand('foreColor', false, m.value), m);
});
HD_THEM.push({
  'tc-tb-luu': async () => {
    const o = document.getElementById('tb-soan'), tu = document.getElementById('tb-tu').value, den = document.getElementById('tb-den').value;
    if (tu && den && den < tu) { toast('Ngày kết thúc đang trước ngày bắt đầu', 'canh'); return; }
    const html = o.innerHTML.replace(/<div><br><\/div>$/,'').trim(), c = tcCfg();
    const nd = o.textContent.trim() || /<img/i.test(html) ? html : '';
    const id = !TB_MOI && c.thong_bao && c.thong_bao.id ? c.thong_bao.id : 'tb' + Date.now().toString(36);
    c.thong_bao = { id, html: nd, tu, den, bat: document.getElementById('tb-bat').checked };
    if (nd) { const muc = { id, html: nd, tu, den, luu_luc: new Date().toISOString() }; const ds = (c.tb_luu || []).filter(x => x.id !== id); c.tb_luu = [muc, ...ds].slice(0, 40); }
    TB_MOI = false; await tcLuu(c); toast('Đã lưu khung thông báo ✓'); ve();
  },
  'tc-tb-xoa': async () => { if (!(await hoi('Gỡ thông báo khỏi trang chủ? (Bản đã lưu vẫn còn trong danh sách)', 'Gỡ'))) return; const c = tcCfg(); c.thong_bao = null; await tcLuu(c); toast('Đã gỡ thông báo khỏi trang chủ'); ve(); },
  'tc-tb-moi': () => { TB_MOI = true; ve(); },
  'tc-tb-huy-moi': () => { TB_MOI = false; ve(); },
  'tc-tb-dung': async el => { const c = tcCfg(), t = (c.tb_luu || []).find(x => x.id === el.dataset.id); if (!t) return; if (!(await hoi('Đưa thông báo này lên trang chủ thay cho thông báo hiện tại?', 'Đưa lên'))) return; c.thong_bao = { id: t.id, html: t.html, tu: t.tu || '', den: t.den || '', bat: true }; TB_MOI = false; await tcLuu(c); toast('Đã đưa thông báo lên trang chủ ✓ – sửa ngày hiện nếu cần'); ve(); },
  'tc-tb-xoa-luu': async el => { const c = tcCfg(), t = (c.tb_luu || []).find(x => x.id === el.dataset.id); if (!t) return; const dang = (c.thong_bao || {}).id === t.id && (c.thong_bao || {}).html; if (!(await hoi(dang ? 'Thông báo này đang hiện trên trang chủ. Xoá khỏi danh sách và gỡ khỏi trang chủ?' : 'Xoá thông báo này khỏi danh sách đã lưu?', 'Xoá', 'nguy'))) return; c.tb_luu = c.tb_luu.filter(x => x.id !== t.id); if (dang) c.thong_bao = null; await tcLuu(c); toast('Đã xoá'); ve(); },
});
document.addEventListener('change', async e => {
  const v = e.target.closest('[data-nh-vol]'), f = e.target.closest('[data-nh-tai]');
  if (v) { await nhLuu(v.dataset.nhVol, { vol: Number(v.value) / 100 }); toast('Đã lưu âm lượng ✓'); }
  if (f && f.files[0]) {
    const file = f.files[0], k = f.dataset.nhTai;
    if (file.size > 8 * 1048576) { toast('File lớn hơn 8 MB – Thầy chọn bài ngắn hơn nhé', 'canh'); return; }
    if (!coSupa()) { toast('Cần đăng nhập Supabase để tải nhạc', 'canh'); return; }
    toast('Đang tải nhạc lên…');
    try {
      const path = `nhac/${k}-${Date.now().toString(36)}.mp3`;
      const { error } = await DBX.sb.storage.from('tai-lieu').upload(path, file, { contentType: file.type || 'audio/mpeg' }); if (error) throw error;
      const cu = nhCua(tcCfg(), k); if (cu.file) DBX.sb.storage.from('tai-lieu').remove([cu.file]).catch(() => { });
      await nhLuu(k, { url: DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl, file: path, ten: file.name.replace(/\.\w+$/, ''), bat: true });
      toast('Đã đổi nhạc ✓'); ve();
    } catch (er) { toast('Chưa tải được: ' + (er.message || er), 'canh'); }
  }
});
HD_THEM.push({
  'tc-sua-thiep': el => moSuaThiep(el.dataset.id),
  'nh-bat': async el => { const k = el.dataset.k, n = nhCua(tcCfg(), k); await nhLuu(k, { bat: !n.bat }); toast(!n.bat ? 'Đã bật nhạc ✓' : 'Đã tắt nhạc'); ve(); },
  'nh-goc': async el => { const k = el.dataset.k, n = nhCua(tcCfg(), k); if (n.file && coSupa()) DBX.sb.storage.from('tai-lieu').remove([n.file]).catch(() => { }); await nhLuu(k, { url: '', file: '', ten: '' }); toast('Đã dùng lại nhạc sẵn ✓'); ve(); },
  'tc-sua-banner': el => moSuaBanner(el.dataset.id),
  'tc-tin-link': async el => { const u = TC_URL + '#tin=' + el.dataset.id; try { await navigator.clipboard.writeText(u); toast('Đã chép link bài ✓ Dán vào Zalo hoặc banner'); } catch (e) { prompt('Link mở thẳng bài:', u); } },
  'tc-tin-sua': el => { TC_TIN_SUA = el.dataset.id; TC_NHAN_NAY = 'tin'; ve(); setTimeout(() => { const k = document.getElementById('tin-khung'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); },
  'tc-nhan-chon': el => { const i = document.getElementById('tin-nhan'); if (!i) return; i.value = i.value === el.dataset.v ? '' : el.dataset.v; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.v === i.value)); },
  'tc-tin-xep': async el => { const c = tcCfg(), ds = tcTin(c), i = ds.findIndex(y => y.id === el.dataset.id), j = i + Number(el.dataset.h); if (i < 0 || j < 0 || j >= ds.length || !!ds[i].ghim !== !!ds[j].ghim) return; [ds[i], ds[j]] = [ds[j], ds[i]]; c.tin = ds; await tcLuu(c); ve(); },
  'tc-tin-huy': () => { TC_TIN_SUA = null; ve(); },
  'tc-tin-trang': async () => { if (!(await hoi('Xoá trắng khung soạn tin?', 'Xoá trắng'))) return; ['tin-tieu-de', 'tin-nhan', 'tin-tom-tat', 'tin-link'].forEach(i => { const o = document.getElementById(i); if (o) o.value = ''; }); const o = document.getElementById('tin-soan'); if (o) o.innerHTML = ''; },
  'tc-tin-xoa': async el => { const c = tcCfg(), t = (c.tin || []).find(y => y.id === el.dataset.id); if (!t) return; if (!(await hoi(`Xoá bài "${esc(t.tieu_de)}" khỏi trang chủ?`, 'Xoá', 'nguy'))) return; c.tin = c.tin.filter(y => y.id !== t.id); if (TC_TIN_SUA === t.id) TC_TIN_SUA = null; await tcLuu(c); toast('Đã xoá bài'); ve(); },
  'tc-tin-luu': async () => {
    const g = i => (document.getElementById(i) || {}).value || '', o = document.getElementById('tin-soan');
    const tieu = g('tin-tieu-de').trim(); if (!tieu) { toast('Thầy nhập tiêu đề nhé', 'canh'); return; }
    const html = o.innerHTML.replace(/(<div><br><\/div>)+$/, '').trim(), chu = o.innerText.trim();
    let link = g('tin-link').trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    if (!chu && !/<img/i.test(html) && !link && !g('tin-tom-tat').trim()) { toast('Thầy viết nội dung, tóm tắt hoặc gắn link nhé', 'canh'); return; }
    const c = tcCfg(), cu = TC_TIN_SUA && (c.tin || []).find(y => y.id === TC_TIN_SUA);
    const moi = { id: cu ? cu.id : 'tin' + Date.now().toString(36), tieu_de: tieu, nhan: g('tin-nhan').trim(), ngay: g('tin-ngay') || homNay(), tom_tat: g('tin-tom-tat').trim(),
      noi_dung_html: chu || /<img/i.test(html) ? html : '', noi_dung: chu, link, mau: (cu && cu.mau) || '', ghim: document.getElementById('tin-ghim').checked, bat: document.getElementById('tin-bat').checked };
    c.tin = cu ? c.tin.map(y => y.id === cu.id ? moi : y) : [moi, ...(c.tin || [])];
    await tcLuu(c); toast(cu ? 'Đã lưu bài ✓' : 'Đã đăng tin lên trang chủ ✓'); TC_TIN_SUA = null; ve();
  },
  'tc-ghim': async el => { const c = tcCfg(), x = (c.tin || []).find(y => y.id === el.dataset.id); if (!x) return; x.ghim = !x.ghim; await tcLuu(c); toast(x.ghim ? 'Đã ghim tin lên đầu 📌' : 'Đã bỏ ghim'); ve(); },
  'le-bat': async el => { const c = tcCfg(); c.le = c.le || {}; const x = c.le[el.dataset.id] = c.le[el.dataset.id] || {}; x.bat = x.bat === false; await tcLuu(c); toast(x.bat ? 'Đã bật thiệp ✓' : 'Đã tắt thiệp ✓'); ve(); },
  'le-goc': async el => { const c = tcCfg(); const x = (c.le || {})[el.dataset.id]; if (!x) return; if (x.file && coSupa()) DBX.sb.storage.from('tai-lieu').remove([x.file]).catch(() => { }); delete x.anh; delete x.file; await tcLuu(c); toast('Đã dùng lại ảnh gốc ✓'); ve(); },
  'tc-bat': async el => { const c = tcCfg(), ds = c[el.dataset.loai] || [], x = ds.find(y => y.id === el.dataset.id); if (!x) return; x.bat = x.bat === false; await tcLuu(c); toast(x.bat ? 'Đã bật ✓' : 'Đã tắt'); ve(); },
});

/* đổi ảnh thiệp lễ tự động */
document.addEventListener('change', async e => {
  const i = e.target.closest && e.target.closest('[data-le-anh]'); if (!i || !i.files[0]) return;
  if (!coSupa()) { toast('Cần đăng nhập Supabase', 'canh'); return; }
  toast('Đang tải ảnh thiệp…');
  const f = await tcNenAnh(i.files[0]), duoi = (f.name.match(/\.\w+$/) || ['.jpg'])[0].toLowerCase(), path = `trang-chu/le-${i.dataset.leAnh}-${Date.now().toString(36)}${duoi}`;
  const { error } = await DBX.sb.storage.from('tai-lieu').upload(path, f, { contentType: f.type || 'image/jpeg' }); if (error) { baoLoi(error); return; }
  const c = tcCfg(); c.le = c.le || {}; const x = c.le[i.dataset.leAnh] = c.le[i.dataset.leAnh] || {};
  if (x.file) DBX.sb.storage.from('tai-lieu').remove([x.file]).catch(() => { });
  x.anh = DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl; x.file = path; await tcLuu(c); toast('Đã thay ảnh thiệp ✓'); ve();
});
