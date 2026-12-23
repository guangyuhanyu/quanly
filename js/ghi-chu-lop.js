/* Ghi chú theo lớp (có ngày) – lưu trong cai_dat 'ghi_chu_lop' = { lopId: [{ id, ngay, nd, xong }] } */
const gclDs = lopId => ((caiDat('ghi_chu_lop', {}) || {})[lopId] || []);
async function gclLuu(lopId, ds) { const all = Object.assign({}, caiDat('ghi_chu_lop', {}) || {}); all[lopId] = ds; await luuCaiDat('ghi_chu_lop', all); }
function gclThe(L) {
  const ds = gclDs(L.id).slice().sort((a, b) => (a.xong ? 1 : 0) - (b.xong ? 1 : 0) || (a.ngay < b.ngay ? 1 : -1));
  return `<section class="the-giay gcl">
    <div class="dau-muc"><h2>📝 Ghi chú lớp</h2></div>
    <div class="gcl-moi"><textarea id="gcl-nd-${L.id}" rows="2" placeholder="VD: Anh Cường giới thiệu bạn ___ (23/12) → tặng voucher khoá sau"></textarea>
    <button class="nut chinh" data-act="gcl-them" data-lop="${L.id}">＋ Ghi</button></div>
    ${ds.length ? `<ul class="gcl-ds">${ds.map(x => `<li class="${x.xong ? 'xong' : ''}"><label><input type="checkbox" data-act-change="gcl-xong" data-lop="${L.id}" data-id="${x.id}" ${x.xong ? 'checked' : ''}><span class="gcl-ngay">${ngayVN(x.ngay)}</span> <span>${esc(x.nd).replace(/\n/g, '<br>')}</span></label><button class="nut nho" data-act="gcl-xoa" data-lop="${L.id}" data-id="${x.id}" title="Xoá ghi chú">×</button></li>`).join('')}</ul>` : '<p class="mo nho">Chưa có ghi chú. Tick ô vuông khi đã xử lý xong (VD: đã tặng voucher).</p>'}
  </section>`;
}
/* Ghi chú chưa xong – hiện nhắc khi gia hạn */
function gclNhac(lopId) { const ds = gclDs(lopId).filter(x => !x.xong); return ds.length ? `<div class="ca-dong canh-bao gcl-nhac"><b>📝 Ghi chú của lớp:</b>${ds.map(x => `<div>• ${esc(x.nd)} <small class="mo">(${ngayVN(x.ngay)})</small></div>`).join('')}</div>` : ''; }
HD_THEM.push({
  'gcl-them': async el => {
    const id = Number(el.dataset.lop), o = document.getElementById('gcl-nd-' + id), nd = (o.value || '').trim();
    if (!nd) { toast('Thầy gõ nội dung ghi chú trước', 'canh'); return; }
    const ds = gclDs(id).slice(); ds.push({ id: Date.now().toString(36), ngay: homNay(), nd, xong: false });
    await gclLuu(id, ds); toast('Đã ghi ✓'); ve();
  },
  'gcl-xoa': async el => {
    const id = Number(el.dataset.lop);
    if (el.dataset.hoi !== '1') { el.dataset.hoi = '1'; el.textContent = 'Xoá?'; setTimeout(() => { el.dataset.hoi = ''; el.textContent = '×'; }, 3000); return; }
    await gclLuu(id, gclDs(id).filter(x => x.id !== el.dataset.id)); ve();
  },
});
document.addEventListener('change', async e => {
  const el = e.target.closest && e.target.closest('[data-act-change="gcl-xong"]'); if (!el) return;
  const id = Number(el.dataset.lop); await gclLuu(id, gclDs(id).map(x => x.id === el.dataset.id ? Object.assign({}, x, { xong: el.checked }) : x)); ve();
});
(function () { const s = document.createElement('style'); s.textContent = `
.gcl-moi{display:flex;gap:8px;align-items:flex-start}.gcl-moi textarea{flex:1;font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--vien,#d6c997);resize:vertical}
.gcl-ds{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.gcl-ds li{display:flex;gap:8px;align-items:flex-start;justify-content:space-between;padding:7px 10px;border-radius:8px;background:rgba(200,163,58,.08)}
.gcl-ds li label{display:flex;gap:8px;align-items:flex-start;cursor:pointer;flex:1}
.gcl-ds li.xong{opacity:.55}.gcl-ds li.xong span:last-child{text-decoration:line-through}
.gcl-ngay{font-weight:600;color:var(--xam,#425961);white-space:nowrap}
.gcl-nhac div{margin-top:3px}`; document.head.appendChild(s); })();
