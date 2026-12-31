/* =========================================================
   (31/12/2026) MỤC TRANG CHỦ · các phần còn lại Thầy tự chỉnh được
   cai_dat 'trang_chu':
     ds_cap_do  { gt: [{ no, title, han, href, trang_thai: 'hien'|'sap'|'an', feat }], hsk: [...] }
     mua        'auto' | 'xuan' | 'ha' | 'thu' | 'dong' | 'tet' | 'nguyen' | 'doan' | 'trung' | 'noel' | 'tat'   (bỏ trống = theo cài đặt cũ)
     tb_cu_tat  true → tắt "thông báo ngắn" kiểu cũ (Bảng của Thầy trên trang chủ)
     dau_trang  { cau_han, gioi_thieu, huong_dan: [3 dòng] }
     menu       { muc: { nhapmon|onluyen|vethay|camnhan|lienhe|loptoi: { chu, an } }, them: [{ chu, link }], nut_dang_ky }
     dang_ky    { tieu_de, mo_ta, qua: [...], nut }
     so_the     số thẻ lời nhắn hiện mỗi lần (máy tính)
   Trang chủ đọc qua trang_chu_cong_khai() (tai-nguyen/js/trang-chu-1.js, trang-chu-2.js).
   ========================================================= */
const TCG = 'https://guangyuhanyu.github.io/';
const TC_CD_GOC = {
  gt: [['Q1', 'Cơ bản', '第一册', 'q1/'], ['Q2', 'Sơ cấp 1', '第二册', 'q2/'], ['Q3', 'Sơ cấp 2', '第三册', 'q3/'], ['Q4', 'Sơ cấp 3', '第四册', 'q4/'], ['Q5', 'Tiền trung cấp', '第五册', 'q5/'], ['Q6', 'Trung cấp', '第六册', 'q6/']],
  hsk: [['人', 'Làm quen nhân vật', '人物介绍', 'nhanvat/', 1], ['1', 'HSK 1', '一级', 'h1/'], ['2', 'HSK 2', '二级', 'h2/'], ['3', 'HSK 3', '三级', 'h3/'], ['4', 'HSK 4', '四级', 'h4/']] };
const TC_CD_TEN = { gt: 'Giao tiếp · 口语速成', hsk: 'HSK 3.0 · 汉语水平考试' };
const TC_MUA = [['auto', '🔄 Tự động'], ['xuan', '🌸 Xuân'], ['ha', '🍃 Hè'], ['thu', '🍁 Thu'], ['dong', '❄️ Đông'], ['tet', '🧧 Tết'], ['nguyen', '🏮 Nguyên Tiêu'], ['doan', '🎋 Đoan Ngọ'], ['trung', '🌕 Trung thu'], ['noel', '🎄 Noel'], ['tat', '⬜ Không hiệu ứng']];
const TC_DT_GOC = { cau_han: '千里之行，始于足下', gioi_thieu: 'Vui từng buổi học, vững từng bước đi. Cùng Guangyu Hanyu gặt hái thành tựu trên con đường chinh phục Hán ngữ, Giao tiếp hay HSK đều trọn vẹn.',
  huong_dan: ['Chạm vào quả chuông để vào Nhập môn', 'Chọn một tờ giấy để mở danh sách giáo trình', 'Chạm vào chiếc bàn thấp để vào Ôn luyện'] };
const TC_MENU_GOC = [['nhapmon', 'Nhập môn'], ['onluyen', 'Ôn luyện'], ['vethay', 'Về Thầy'], ['camnhan', 'Cảm nhận'], ['lienhe', 'Liên hệ'], ['loptoi', 'Lớp của tôi']];
const TC_DK_GOC = { tieu_de: 'Bắt đầu hành trình tiếng Trung', mo_ta: 'Điền form đăng ký để nhận ngay bộ quà 3 tài liệu:', qua: ['100 mẫu câu giao tiếp và văn phòng', 'Giấy luyện viết chữ Hán', 'Lộ trình học theo trình độ'], nut: 'Điền form đăng ký' };
const TC_OLD_API = 'https://script.google.com/macros/s/AKfycbz_ghkerOPE2HxlIJeVkWbv8-FIFU98GcA6TCku_tEXQ6L-5IyVGapeLKVtvJqdywIz/exec';

/* danh sách cấp độ đang sửa (bản nháp trên máy, chỉ lưu khi bấm Lưu) */
let TC_CD = null, TC_MN = null;
function tcCdHienTai() {
  const c = tcCfg();
  if (c.ds_cap_do) return JSON.parse(JSON.stringify(c.ds_cap_do));
  const cd = c.cap_do || {}, o = {};
  Object.keys(TC_CD_GOC).forEach(k => { o[k] = TC_CD_GOC[k].map(([no, title, han, href, feat]) => ({ no, title, han, href: TCG + href, trang_thai: cd[k + ':' + no] || 'hien', feat: !!feat })); });
  return o;
}
async function tcLuuPhan(k, v) { const c = tcCfg(); if (v === undefined || v === null || v === '') delete c[k]; else c[k] = v; await tcLuu(c); }

/* đọc "thông báo ngắn" kiểu cũ đang lưu ở Apps Script (để Thầy chuyển sang Khung thông báo) */
let TC_CU = { tai: false, xong: false, nd: null, mua: null, loi: '' };
function tcTaiCu() {
  if (TC_CU.tai) return; TC_CU.tai = true;
  fetch(TC_OLD_API + '?mua=1').then(r => r.json()).then(d => { TC_CU.xong = true; TC_CU.nd = d && d.notice && d.notice.text ? d.notice : null; TC_CU.mua = d && d.season; if (document.getElementById('tc-cu-khung')) ve(); })
    .catch(() => { TC_CU.xong = true; TC_CU.loi = 'Không đọc được bảng cũ (mạng hoặc Apps Script).'; if (document.getElementById('tc-cu-khung')) ve(); });
}
const tcCuHtml = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').split('\n').map(l => /^\s*-\s+/.test(l) ? '• ' + l.replace(/^\s*-\s+/, '') : l).join('<br>');

function cdHtml() {
  if (!TC_CD) TC_CD = tcCdHienTai();
  const dong = (k, it, i, n) => `<div class="cd-hang">
      <div class="cd-xep"><button class="nut nho" data-act="cd-xep" data-k="${k}" data-i="${i}" data-h="-1" ${i ? '' : 'disabled'} title="Lên">▲</button><button class="nut nho" data-act="cd-xep" data-k="${k}" data-i="${i}" data-h="1" ${i < n - 1 ? '' : 'disabled'} title="Xuống">▼</button></div>
      <input class="cd-no" data-cd="${k}:${i}:no" value="${esc(it.no)}" placeholder="Q7" title="Chữ trong ô tròn">
      <input data-cd="${k}:${i}:title" value="${esc(it.title)}" placeholder="Tên cấp độ">
      <input class="cd-han" data-cd="${k}:${i}:han" value="${esc(it.han)}" placeholder="第七册">
      <input class="cd-link" data-cd="${k}:${i}:href" value="${esc(it.href)}" placeholder="https://guangyuhanyu.github.io/…">
      <div class="cd-chon">${[['hien', 'Hiện'], ['sap', 'Sắp ra mắt'], ['an', 'Ẩn']].map(([t, chu]) => `<button class="${(it.trang_thai || 'hien') === t ? 'on ' + t : ''}" data-act="cd-tt" data-k="${k}" data-i="${i}" data-v="${t}">${chu}</button>`).join('')}</div>
      <button class="nut nho" data-act="cd-xoa" data-k="${k}" data-i="${i}" title="Xoá khỏi danh sách">✕</button></div>`;
  return `<section class="the-giay" style="margin-bottom:16px" id="cd-khung"><div class="dau-the"><h2>📚 Danh sách giáo trình trên trang chủ</h2></div>
    <p class="mo nho">Hiện ra khi học viên chạm vào 2 tờ giấy <b>Giao tiếp</b> và <b>HSK 3.0</b>. Thầy sửa tên, chữ Hán, link, đổi thứ tự hoặc thêm cấp độ mới (VD HSK 5). <b>Hiện</b>: bấm vào học được · <b>Sắp ra mắt</b>: hiện mờ · <b>Ẩn</b>: không hiện. Sửa xong bấm <b>Lưu danh sách</b>.</p>
    ${Object.keys(TC_CD).map(k => `<h3 style="margin:14px 0 6px;font-size:15px">${TC_CD_TEN[k]}</h3>${TC_CD[k].map((it, i) => dong(k, it, i, TC_CD[k].length)).join('')}
      <button class="nut nho" data-act="cd-them" data-k="${k}" style="margin-top:6px">＋ Thêm cấp độ</button>`).join('')}
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap"><button class="nut nho" data-act="cd-goc">Về danh sách gốc</button><button class="nut nho" data-act="cd-huy">Bỏ thay đổi</button><button class="nut chinh nho" data-act="cd-luu">Lưu danh sách</button></div>
    <style>.cd-hang{display:flex;gap:6px;align-items:center;padding:6px 0;border-top:1px dashed var(--vien,#e3d9bd);flex-wrap:wrap}.cd-hang input{font:inherit;font-size:13.5px;padding:6px 8px;border:1px solid #d6c997;border-radius:8px;background:#fff;min-width:0;flex:1 1 140px}.cd-hang .cd-no{flex:0 0 52px;text-align:center}.cd-hang .cd-han{flex:0 1 100px}.cd-hang .cd-link{flex:2 1 220px}.cd-xep{display:flex;gap:2px}.cd-xep .nut{padding:2px 6px}
    .cd-chon{display:inline-flex;border:1px solid #d6c997;border-radius:999px;overflow:hidden;flex:0 0 auto}.cd-chon button{border:0;background:#fff;padding:6px 10px;font:600 12.5px 'Be Vietnam Pro',sans-serif;color:#5D6F73;cursor:pointer}.cd-chon button+button{border-left:1px solid #e3d9bd}.cd-chon button.on.hien{background:#425961;color:#fff}.cd-chon button.on.sap{background:#C8A33A;color:#fff}.cd-chon button.on.an{background:#8E2C22;color:#fff}</style></section>`;
}

/* trả về từng phần để mục Trang chủ xếp vào các nhãn */
function tcThemPhan() {
  const c = tcCfg(), dt = c.dau_trang || {}, mn = TC_MN || c.menu || {}, dk = c.dang_ky || {};
  if (!c.tb_cu_tat) tcTaiCu();
  const o = (id, v, ph, nhieu) => nhieu ? `<textarea id="${id}" rows="3" placeholder="${esc(ph)}">${esc(v || '')}</textarea>` : `<input id="${id}" value="${esc(v || '')}" placeholder="${esc(ph)}">`;
  return {
    mua: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🍂 Giao diện theo mùa và lễ</h2></div>
    <p class="mo nho">Để <b>Tự động</b> thì tới ngày nào trang chủ tự đổi sang giao diện mùa hoặc lễ đó. Chọn hẳn một cái thì trang chủ giữ nguyên cái đó cho tới khi Thầy đổi lại. Bấm là lưu ngay.</p>
    <div class="tc-mua">${TC_MUA.map(([v, t]) => `<button class="${c.mua === v ? 'on' : ''}" data-act="tc-mua" data-v="${v}">${t}</button>`).join('')}</div>
    <p class="mo nho" style="margin:6px 0 0">${c.mua ? `Đang dùng: <b>${(TC_MUA.find(x => x[0] === c.mua) || [, c.mua])[1]}</b> · <a href="#" data-act="tc-mua" data-v="">dùng lại cài đặt cũ</a>` : `Chưa chọn ở đây – trang chủ đang theo cài đặt cũ${TC_CU.mua ? ` (<b>${(TC_MUA.find(x => x[0] === TC_CU.mua) || [, TC_CU.mua])[1]}</b>)` : ''}.`}</p>
    <h3 style="margin:18px 0 2px;font-size:15px">9 giao diện đang có</h3>
    <p class="mo nho" style="margin:0 0 4px">Bấm <b>Chỉnh</b> để kéo, phóng, xoay, ẩn, đổi lớp hoặc thay hình trang trí. Bản máy tính và bản điện thoại lưu riêng.</p>
    ${GDC_MUA.map(([k, ten, luc]) => { const n = gdcCo(c.bo_cuc, k); return `<div class="tc-dong"><div class="tc-nd"><b>${ten}</b>${n ? ` <span class="the tot">Thầy đã chỉnh ${n} món</span>` : ''}<small class="mo">Tự hiện: ${luc}</small></div><div class="tc-nut"><a class="nut nho" href="${TCG}?mua=${k}" target="_blank" rel="noopener">Xem thử</a><button class="nut chinh nho" data-act="gd-mo" data-v="${k}">Chỉnh</button></div></div>`; }).join('')}</section>`,
    cu: `<section class="the-giay" style="margin-bottom:16px" id="tc-cu-khung"><div class="dau-the"><h2>🗒 Thông báo ngắn kiểu cũ</h2>${c.tb_cu_tat ? '<span class="the tot">Đã gom vào Khung thông báo</span>' : ''}</div>
    ${c.tb_cu_tat ? `<p class="mo nho" style="margin:0">Trang chủ không còn hiện thông báo ngắn kiểu cũ. Thầy dùng <b>🪧 Khung thông báo</b> cho mọi thông báo. <a href="#" data-act="tc-cu-bat">Bật lại kiểu cũ</a></p>`
      : `<p class="mo nho">Trước đây Thầy đăng thông báo ngắn qua "Bảng của Thầy" ẩn trên trang chủ – trùng việc với <b>🪧 Khung thông báo</b>. Em gom về một chỗ cho khỏi nhầm.</p>
      ${TC_CU.loi ? `<p class="bao-loi">⚠ ${esc(TC_CU.loi)} Thầy vẫn có thể tắt hẳn kiểu cũ.</p><button class="nut nho" data-act="tc-cu-tat">Tắt hẳn kiểu cũ</button>` : !TC_CU.xong ? '<p class="mo nho">Đang đọc bảng cũ…</p>' : ''}
      ${TC_CU.nd ? `<div class="ln-nd" style="margin:6px 0">${tcCuHtml(TC_CU.nd.text)}${TC_CU.nd.until ? `<br><small class="mo">Hiện đến hết ${esc(TC_CU.nd.until)}</small>` : ''}</div>
        <div class="tc-nut" style="justify-content:flex-start"><button class="nut chinh nho" data-act="tc-cu-chuyen">⇢ Chuyển sang Khung thông báo & tắt kiểu cũ</button><button class="nut nho" data-act="tc-cu-tat">Tắt kiểu cũ (không chuyển)</button></div>`
      : TC_CU.xong && !TC_CU.loi ? `<p class="mo nho">Bảng cũ hiện không có thông báo nào.</p><button class="nut chinh nho" data-act="tc-cu-tat">Tắt hẳn kiểu cũ</button>` : ''}`}
  </section>`,
    dau: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🏞 Đầu trang</h2></div>
    <p class="mo nho">Câu chữ Hán, câu giới thiệu và 3 dòng hướng dẫn ở đầu trang chủ. Để trống ô nào thì ô đó giữ chữ gốc (chữ mờ trong ô).</p>
    <div class="luoi-form"><label class="ca-dong">Câu chữ Hán${o('tc-dt-han', dt.cau_han, TC_DT_GOC.cau_han)}</label>
      <label class="ca-dong">Câu giới thiệu${o('tc-dt-gt', dt.gioi_thieu, TC_DT_GOC.gioi_thieu, 1)}</label>
      ${[0, 1, 2].map(i => `<label class="ca-dong">Hướng dẫn ${i + 1}${o('tc-dt-hd' + i, (dt.huong_dan || [])[i], TC_DT_GOC.huong_dan[i])}</label>`).join('')}</div>
    <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="nut chinh nho" data-act="tc-dt-luu">Lưu đầu trang</button></div></section>`,
    menu: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🧭 Menu trên cùng</h2></div>
    <p class="mo nho">Đổi chữ hoặc ẩn từng mục; thêm link riêng (VD trang lì xì, trang Tết). Để trống thì giữ chữ gốc.</p>
    ${TC_MENU_GOC.map(([k, goc]) => { const x = (mn.muc || {})[k] || {}; return `<div class="cd-hang"><input data-mn="${k}" value="${esc(x.chu || '')}" placeholder="${goc}"><label class="hop-chon-dong" style="margin:0"><input type="checkbox" data-mn-an="${k}" ${x.an ? 'checked' : ''}> Ẩn</label></div>`; }).join('')}
    <h3 style="margin:12px 0 4px;font-size:14px">Link thêm</h3><div id="tc-mn-them">${(mn.them || []).map((x, i) => `<div class="cd-hang"><input data-mt-chu="${i}" value="${esc(x.chu)}" placeholder="Chữ hiện"><input class="cd-link" data-mt-link="${i}" value="${esc(x.link)}" placeholder="https://…"><button class="nut nho" data-act="tc-mt-xoa" data-i="${i}">✕</button></div>`).join('')}</div>
    <button class="nut nho" data-act="tc-mt-them" style="margin-top:6px">＋ Thêm link</button>
    <div class="luoi-form" style="margin-top:10px"><label>Chữ trên nút đỏ góc phải${o('tc-mn-nut', mn.nut_dang_ky, 'Đăng ký học')}</label></div>
    <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="nut chinh nho" data-act="tc-mn-luu">Lưu menu</button></div></section>`,
    dk: `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>🎁 Khung Đăng ký cuối trang</h2></div>
    <p class="mo nho">Tiêu đề, câu mời và danh sách quà tặng. Để trống thì giữ chữ gốc.</p>
    <div class="luoi-form"><label class="ca-dong">Tiêu đề${o('tc-dk-td', dk.tieu_de, TC_DK_GOC.tieu_de)}</label><label class="ca-dong">Câu mời${o('tc-dk-mt', dk.mo_ta, TC_DK_GOC.mo_ta)}</label>
      <label class="ca-dong">Quà tặng <small class="mo">(mỗi dòng 1 món)</small><textarea id="tc-dk-qua" rows="4" placeholder="${esc(TC_DK_GOC.qua.join('\n'))}">${esc((dk.qua || []).join('\n'))}</textarea></label>
      <label>Chữ trên nút${o('tc-dk-nut', dk.nut, TC_DK_GOC.nut)}</label></div>
    <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="nut chinh nho" data-act="tc-dk-luu">Lưu khung đăng ký</button></div></section>`,
    css: `<style>.tc-mua{display:flex;flex-wrap:wrap;gap:6px}.tc-mua button{border:1px solid #d6c997;background:#fff;border-radius:999px;padding:7px 12px;font:600 13px 'Be Vietnam Pro',sans-serif;color:#425961;cursor:pointer}.tc-mua button.on{background:#425961;color:#fff;border-color:#425961}</style>`
  };
}

/* gom giá trị đang gõ trong bảng cấp độ vào bản nháp trước khi vẽ lại */
function cdGom() { document.querySelectorAll('[data-cd]').forEach(el => { const [k, i, f] = el.dataset.cd.split(':'); if (TC_CD && TC_CD[k] && TC_CD[k][i]) TC_CD[k][i][f] = el.value.trim(); }); }
const tcV = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };

HD_THEM.push({
  'cd-tt': el => { cdGom(); TC_CD[el.dataset.k][+el.dataset.i].trang_thai = el.dataset.v; ve(); },
  'cd-xep': el => { cdGom(); const a = TC_CD[el.dataset.k], i = +el.dataset.i, j = i + +el.dataset.h; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; ve(); },
  'cd-them': el => { cdGom(); TC_CD[el.dataset.k].push({ no: '', title: '', han: '', href: TCG, trang_thai: 'sap' }); ve(); },
  'cd-xoa': async el => { cdGom(); const it = TC_CD[el.dataset.k][+el.dataset.i]; if (!(await hoi(`Xoá <b>${esc(it.title || it.no || 'mục này')}</b> khỏi danh sách? (Chỉ muốn tạm giấu thì chọn "Ẩn".)`, 'Xoá', 'nguy'))) return; TC_CD[el.dataset.k].splice(+el.dataset.i, 1); ve(); },
  'cd-huy': () => { TC_CD = null; ve(); },
  'cd-goc': async () => { if (!(await hoi('Đưa danh sách giáo trình về như ban đầu (Q1–Q6, HSK 1–4)? Bấm Lưu danh sách thì mới áp dụng.', 'Về gốc'))) return; TC_CD = {}; Object.keys(TC_CD_GOC).forEach(k => { TC_CD[k] = TC_CD_GOC[k].map(([no, title, han, href, feat]) => ({ no, title, han, href: TCG + href, trang_thai: 'hien', feat: !!feat })); }); ve(); },
  'cd-luu': async () => {
    cdGom(); const ds = {}; for (const k of Object.keys(TC_CD)) ds[k] = TC_CD[k].filter(it => it.title || it.no);
    const thieu = [].concat(...Object.values(ds)).find(it => it.trang_thai === 'hien' && !/^https?:\/\//.test(it.href || ''));
    if (thieu) { toast(`"${thieu.title || thieu.no}" đang Hiện nhưng chưa có link – Thầy điền link hoặc chọn Sắp ra mắt`, 'loi'); return; }
    try { const c = tcCfg(); c.ds_cap_do = ds; delete c.cap_do; await tcLuu(c); TC_CD = null; toast('Đã lưu ✓ Trang chủ cập nhật ngay'); ve(); } catch (e) { baoLoi(e); }
  },
  'tc-mua': async (el, ev) => { if (ev) ev.preventDefault(); try { await tcLuuPhan('mua', el.dataset.v); toast(el.dataset.v ? 'Đã lưu mùa ✓' : 'Đã về cài đặt cũ'); ve(); } catch (e) { baoLoi(e); } },
  'tc-cu-tat': async () => { try { await tcLuuPhan('tb_cu_tat', true); toast('Đã tắt thông báo ngắn kiểu cũ'); ve(); } catch (e) { baoLoi(e); } },
  'tc-cu-bat': async (el, ev) => { if (ev) ev.preventDefault(); try { await tcLuuPhan('tb_cu_tat', null); toast('Đã bật lại kiểu cũ'); ve(); } catch (e) { baoLoi(e); } },
  'tc-cu-chuyen': async () => {
    const nd = TC_CU.nd; if (!nd) return; const c = tcCfg();
    if (c.thong_bao && c.thong_bao.html && c.thong_bao.bat !== false && !(await hoi('Khung thông báo đang có nội dung. Thay bằng thông báo cũ này? (Nội dung đang có vẫn nằm trong "Thông báo đã lưu".)', 'Thay'))) return;
    const id = 'tb' + Date.now().toString(36), tb = { id, html: tcCuHtml(nd.text), tu: '', den: /^\d{4}-\d{2}-\d{2}$/.test(nd.until || '') ? nd.until : '', bat: true, luu_luc: new Date().toISOString() };
    c.thong_bao = tb; c.tb_luu = [tb].concat(c.tb_luu || []); c.tb_cu_tat = true;
    try { await tcLuu(c); toast('Đã chuyển sang Khung thông báo ✓'); ve(); } catch (e) { baoLoi(e); }
  },
  'tc-dt-luu': async () => {
    const v = { cau_han: tcV('tc-dt-han'), gioi_thieu: tcV('tc-dt-gt'), huong_dan: [0, 1, 2].map(i => tcV('tc-dt-hd' + i)) };
    const co = v.cau_han || v.gioi_thieu || v.huong_dan.some(Boolean);
    try { await tcLuuPhan('dau_trang', co ? v : null); toast('Đã lưu đầu trang ✓'); ve(); } catch (e) { baoLoi(e); }
  },
  'tc-mt-them': () => { tcMnGom(); TC_MN.them.push({ chu: '', link: '' }); ve(); },
  'tc-mt-xoa': el => { tcMnGom(); TC_MN.them.splice(+el.dataset.i, 1); ve(); },
  'tc-mn-luu': async () => {
    const m = tcMnGom(); m.them = (m.them || []).filter(x => x.chu && x.link);
    try { await tcLuuPhan('menu', m); TC_MN = null; toast('Đã lưu menu ✓'); ve(); } catch (e) { baoLoi(e); }
  },
  'tc-dk-luu': async () => {
    const v = { tieu_de: tcV('tc-dk-td'), mo_ta: tcV('tc-dk-mt'), qua: tcV('tc-dk-qua').split('\n').map(x => x.trim()).filter(Boolean), nut: tcV('tc-dk-nut') };
    if (!v.qua.length) delete v.qua; const co = Object.values(v).some(x => x && (x.length || x === true));
    try { await tcLuuPhan('dang_ky', co ? v : null); toast('Đã lưu khung đăng ký ✓'); ve(); } catch (e) { baoLoi(e); }
  },
  'ln-sothe': async () => { const n = Math.max(3, Math.min(12, parseInt(tcV('ln-sothe'), 10) || 6)); try { await tcLuuPhan('so_the', n === 6 ? null : n); toast('Đã lưu ✓'); ve(); } catch (e) { baoLoi(e); } },
});
/* menu: gom ô đang gõ (chưa lưu lên mạng – chỉ cập nhật bản trên máy để vẽ lại) */
function tcMnGom() {
  const goc = TC_MN || tcCfg().menu || {}, m = { muc: Object.assign({}, goc.muc || {}), them: (goc.them || []).map(x => Object.assign({}, x)), nut_dang_ky: goc.nut_dang_ky };
  document.querySelectorAll('[data-mn]').forEach(el => { const k = el.dataset.mn, an = document.querySelector(`[data-mn-an="${k}"]`); const x = { chu: el.value.trim(), an: !!(an && an.checked) }; if (x.chu || x.an) m.muc[k] = x; else delete m.muc[k]; });
  m.them = (m.them || []).map((x, i) => ({ chu: (document.querySelector(`[data-mt-chu="${i}"]`) || { value: x.chu }).value.trim(), link: (document.querySelector(`[data-mt-link="${i}"]`) || { value: x.link }).value.trim() }));
  const nut = tcV('tc-mn-nut'); if (nut) m.nut_dang_ky = nut; else delete m.nut_dang_ky;
  TC_MN = m; return JSON.parse(JSON.stringify(m));
}
