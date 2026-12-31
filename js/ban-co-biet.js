/* =========================================================
   BẠN CÓ BIẾT? (01/2027) – Thầy tự soạn câu chuyện ngắn (văn hoá, ngôn ngữ, thành ngữ…), web đặt vào khung cá chép.
   cai_dat 'trang_chu'.biet = [{ id, nhan, tieu_de, noi_dung, vien, han, pinyin, anh, mau, bai_html, ngay, ghim, bat }]
   Mẫu thẻ dùng chung với trang chủ: /tai-nguyen/js/the-biet.js
   ========================================================= */
const BIET_NHAN = ['Chữ Hán', 'Ngôn ngữ', 'Thành ngữ', 'Văn hoá', 'Lịch sử', 'Ẩm thực', 'Lễ tết', 'Đời sống'];
const BIET_MAU = [['lam', 'Lam', '#5C86BD'], ['hong', 'Hồng', '#C9708C'], ['do', 'Đỏ', '#C8664F'], ['cam', 'Cam', '#C9844A'], ['vang', 'Vàng', '#C9A53F'], ['la', 'Lá', '#6E9C72'], ['ngoc', 'Ngọc', '#4E9A8D'], ['tim', 'Tím', '#8D72BF']];
const BIET_DAI = 260;
let BIET_SUA = null;
const bietAnhO = u => `${u ? `<img src="${esc(u)}" alt="Ảnh đã chọn">` : ''}<label class="nut nho" style="cursor:pointer">🖼 ${u ? 'Đổi ảnh' : 'Chọn ảnh'}<input type="file" accept="image/*" hidden data-biet-anh></label>${u ? '<button type="button" class="nut nho" data-biet-bo-anh>Bỏ ảnh</button>' : ''}`;
function bietDatAnh(u) { document.getElementById('biet-anh').value = u; document.getElementById('biet-anh-o').innerHTML = bietAnhO(u); }
function bietHtml(c) {
  const ds = c.biet || [], x = (BIET_SUA && ds.find(y => y.id === BIET_SUA)) || { ngay: homNay(), bat: true, mau: BIET_MAU[ds.length % 8][0] }, hn = homNay();
  setTimeout(bietXem, 0);
  return `<section class="the-giay" id="biet-khung" style="margin-bottom:16px"><div class="dau-the"><h2>💡 Bạn có biết?</h2><button class="nut nho" data-act="chu-han">🖼 Ảnh story mỗi tuần</button></div>
    <p class="mo nho">Thầy viết câu chuyện ngắn, web tự đặt vào khung cá chép. Trên trang chủ, chuyện <b>ghim</b> đứng đầu, rồi tới chuyện mới trong 7 ngày, sau đó là ảnh story mỗi tuần (chữ Hán, fact) Thầy đã bấm <b>Đã đăng</b>.</p>
    <div class="biet-luoi"><div class="biet-o">
      <label>Tiêu đề<input id="biet-td" maxlength="60" value="${esc(x.tieu_de || '')}" placeholder="VD: Vì sao người Trung Quốc kiêng tặng đồng hồ?"></label>
      <label><span>Câu chuyện <small class="mo" id="biet-dem"></small></span><textarea id="biet-nd" rows="6" maxlength="${BIET_DAI}" placeholder="Viết 2–4 câu ngắn">${esc(x.noi_dung || '')}</textarea></label>
      <label>Nhãn<input id="biet-nhan" maxlength="24" value="${esc(x.nhan || '')}" placeholder="Bấm chọn bên dưới hoặc tự gõ"></label>
      <div class="tc-nhan-chip">${BIET_NHAN.map(n => `<button type="button" class="chip${x.nhan === n ? ' on' : ''}" data-biet-nhan="${n}">${n}</button>`).join('')}</div>
      <label>Dòng nhỏ trong viền <small class="mo">(không bắt buộc)</small><input id="biet-vien" maxlength="22" value="${esc(x.vien || '')}" placeholder="VD: 送钟 = 送终"></label>
      <div class="luoi-form"><label>Chữ Hán lớn <small class="mo">(bấm vào mới hiện)</small><input id="biet-han" maxlength="4" value="${esc(x.han || '')}" placeholder="VD: 钟"></label><label>Pinyin<input id="biet-py" maxlength="30" value="${esc(x.pinyin || '')}" placeholder="VD: zhōng"></label></div>
      <div><b class="biet-nho">Hoặc dùng ảnh thay chữ Hán lớn</b> <small class="mo">(bấm vào mới hiện)</small><input type="hidden" id="biet-anh" value="${esc(x.anh || '')}"><div class="biet-anh" id="biet-anh-o">${bietAnhO(x.anh)}</div></div>
      <div><b class="biet-nho">Màu</b><div class="biet-mau">${BIET_MAU.map(m => `<button type="button" data-biet-mau="${m[0]}" aria-pressed="${m[0] === x.mau}" title="${m[1]}" aria-label="${m[1]}" style="background:${m[2]}"></button>`).join('')}</div></div>
      <div class="luoi-form"><label>Hiện từ ngày<input type="date" id="biet-ngay" value="${x.ngay || hn}"></label></div>
    </div><div class="biet-xem"><b class="biet-nho">Xem trước</b><div id="biet-the"></div><p class="mo nho" id="biet-loi" style="margin:6px 0 0"></p></div></div>
    <details class="biet-dai" ${x.bai_html ? 'open' : ''}><summary>Bài đọc thêm <small class="mo">(không bắt buộc, hiện khi học viên bấm vào thẻ)</small></summary>${tbCongCu()}<div id="biet-soan" class="tb-soan" data-moi="Viết phần kể kỹ hơn, chèn ảnh nếu có…" contenteditable="true">${x.bai_html || ''}</div></details>
    <label class="hop-chon-dong"><input type="checkbox" id="biet-ghim" ${x.ghim ? 'checked' : ''}> 📌 Ghim lên đầu</label>
    <label class="hop-chon-dong"><input type="checkbox" id="biet-bat" ${x.bat === false ? '' : 'checked'}> Hiện trên trang chủ</label>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap">${BIET_SUA ? '<button class="nut nho" data-act="biet-huy">Huỷ sửa</button>' : ''}<button class="nut chinh nho" data-act="biet-luu">${BIET_SUA ? 'Lưu' : 'Đăng'}</button></div>
    <h3 style="margin:18px 0 4px;font-size:15px">Chuyện đã soạn (${ds.length})</h3>
    ${ds.length ? ds.map(t => `<div class="tc-dong"><div class="tc-nd"><b>${t.ghim ? '📌 ' : ''}${esc(t.tieu_de)}</b> <span class="the ${t.bat === false ? 'mo' : t.ngay > hn ? 'canh' : 'tot'}">${t.bat === false ? 'Đang ẩn' : t.ngay > hn ? 'Hẹn ' + ngayNgan(t.ngay) : 'Đang hiện'}</span><small class="mo">${[t.nhan && esc(t.nhan), t.ngay && ngayVN(t.ngay), t.anh ? 'có ảnh' : t.han && 'chữ ' + esc(t.han), t.bai_html && 'có bài đọc thêm'].filter(Boolean).join(' · ')}</small></div>
      <div class="tc-nut"><button class="nut nho" data-act="biet-bat" data-id="${t.id}">${t.bat === false ? 'Hiện' : 'Ẩn'}</button><button class="nut nho" data-act="biet-sua" data-id="${t.id}">Sửa</button><button class="nut nho" data-act="biet-xoa" data-id="${t.id}">Xoá</button></div></div>`).join('') : '<p class="mo nho" style="margin:6px 0 0">Chưa có chuyện nào.</p>'}
    <style>.biet-luoi{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,380px);gap:22px;align-items:start}.biet-o{display:grid;gap:12px}.biet-o>label{display:grid;gap:4px;font-size:13px;font-weight:600}.biet-o input:not([type=checkbox]),.biet-o textarea{box-sizing:border-box;width:100%;min-width:0;font:400 15px/1.5 'Be Vietnam Pro',sans-serif;padding:8px 10px;border:1px solid #d6c997;border-radius:10px;background:#fff}.biet-nho{font-size:13px}.biet-anh{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:6px}.biet-anh img{width:84px;height:84px;object-fit:cover;border-radius:10px}.biet-mau{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}.biet-mau button{width:36px;height:36px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #d6c997;cursor:pointer;padding:0}.biet-mau button[aria-pressed=true]{box-shadow:0 0 0 3px #425961}#biet-the{margin-top:4px;border-radius:12px;overflow:hidden}.biet-dai{margin:12px 0 8px}.biet-dai summary{cursor:pointer;font-weight:600;min-height:36px;display:flex;align-items:center;gap:6px}#biet-soan:empty::before{content:attr(data-moi)}@media(max-width:860px){.biet-luoi{grid-template-columns:minmax(0,1fr)}.biet-o input:not([type=checkbox]),.biet-o textarea{font-size:16px}}</style></section>`;
}
const bietDoc = () => { const g = i => ((document.getElementById('biet-' + i) || {}).value || '').trim(), m = document.querySelector('[data-biet-mau][aria-pressed=true]'); return { nhan: g('nhan'), tieu_de: g('td'), noi_dung: g('nd'), vien: g('vien'), han: g('han'), pinyin: g('py'), anh: g('anh'), mau: m ? m.dataset.bietMau : 'lam', ngay: g('ngay') || homNay() }; };
function bietXem() {
  const o = document.getElementById('biet-the'); if (!o) return;
  if (!window.gyTheBiet) { if (!bietXem.nap) { bietXem.nap = 1; const s = document.createElement('script'); s.src = '/tai-nguyen/js/the-biet.js?v=2'; s.onload = bietXem; s.onerror = () => { bietXem.nap = 0; }; document.head.appendChild(s); } return; }
  const f = bietDoc(), dem = document.getElementById('biet-dem'); if (dem) dem.textContent = `${f.noi_dung.length}/${BIET_DAI} chữ`;
  o.innerHTML = gyTheBiet.the({ ...f, tieu_de: f.tieu_de || 'Tiêu đề', noi_dung: f.noi_dung || 'Câu chuyện sẽ hiện ở đây.' });
  if (o.offsetWidth) document.getElementById('biet-loi').textContent = gyTheBiet.vua(o) ? '' : 'Câu chuyện hơi dài, chữ sẽ bị cắt. Thầy rút bớt hoặc chuyển phần còn lại xuống Bài đọc thêm.';
}
document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.biet-o')) bietXem(); });
document.addEventListener('click', e => {
  const n = e.target.closest('[data-biet-nhan]'), m = e.target.closest('[data-biet-mau]'); if (e.target.closest('[data-tc-nhan=biet]')) setTimeout(bietXem, 0);
  if (n) { const i = document.getElementById('biet-nhan'); i.value = i.value === n.dataset.bietNhan ? '' : n.dataset.bietNhan; n.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.bietNhan === i.value)); bietXem(); }
  if (e.target.closest('[data-biet-bo-anh]')) bietDatAnh('');
  if (m) { m.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === m)); bietXem(); }
});
document.addEventListener('change', async e => {
  const i = e.target.closest && e.target.closest('[data-biet-anh]'); if (!i || !i.files[0]) return; const file = i.files[0]; i.value = '';
  if (!coSupa()) { toast('Cần đăng nhập Supabase để tải ảnh', 'canh'); return; } toast('Đang tải ảnh lên…');
  try {
    const f = await tcNenAnh(file), p = `trang-chu/biet-${Date.now().toString(36)}.${(f.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg')}`, { error } = await DBX.sb.storage.from('tai-lieu').upload(p, f, { contentType: f.type || 'image/jpeg' }); if (error) throw error;
    if (document.getElementById('biet-anh')) bietDatAnh(DBX.sb.storage.from('tai-lieu').getPublicUrl(p).data.publicUrl); toast('Đã thêm ảnh ✓ Thầy bấm Đăng hoặc Lưu nhé');
  } catch (er) { toast('Chưa tải được ảnh: ' + (er.message || er), 'canh'); }
});
HD_THEM.push({
  'biet-sua': el => { BIET_SUA = el.dataset.id; ve(); setTimeout(() => { const k = document.getElementById('biet-khung'); if (k) k.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); },
  'biet-huy': () => { BIET_SUA = null; ve(); },
  'biet-bat': async el => { const c = tcCfg(), x = (c.biet || []).find(y => y.id === el.dataset.id); if (!x) return; x.bat = x.bat === false; await tcLuu(c); toast(x.bat ? 'Đã hiện ✓' : 'Đã ẩn'); ve(); },
  'biet-xoa': async el => { const c = tcCfg(), x = (c.biet || []).find(y => y.id === el.dataset.id); if (!x || !(await hoi(`Xoá chuyện "${esc(x.tieu_de)}"?`, 'Xoá', 'nguy'))) return; c.biet = c.biet.filter(y => y.id !== x.id); if (BIET_SUA === x.id) BIET_SUA = null; await tcLuu(c); toast('Đã xoá'); ve(); },
  'biet-luu': async () => {
    const f = bietDoc(); if (!f.tieu_de || !f.noi_dung) { toast('Thầy điền tiêu đề và câu chuyện nhé', 'canh'); return; }
    const o = document.getElementById('biet-soan'), html = o.innerHTML.trim(), co = o.innerText.trim() || /<img/i.test(html), c = tcCfg(), cu = BIET_SUA && (c.biet || []).find(y => y.id === BIET_SUA);
    const moi = { id: cu ? cu.id : 'bcb' + Date.now().toString(36), ...f, bai_html: co ? html : '', ghim: document.getElementById('biet-ghim').checked, bat: document.getElementById('biet-bat').checked };
    c.biet = cu ? c.biet.map(y => y.id === cu.id ? moi : y) : [moi, ...(c.biet || [])]; await tcLuu(c); BIET_SUA = null; toast(cu ? 'Đã lưu ✓' : 'Đã đăng lên trang chủ ✓'); ve();
  },
});
