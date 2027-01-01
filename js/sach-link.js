/* =====================================================================
   sach-link.js · (01/2027) 🔗 Link Drive sách – trong trang Sách & đáp án
   Sách quá lớn không tải lên tủ sách được → Thầy gắn link Google Drive ở đây, rồi bấm ✉ gửi mail cho học viên.
   Lưu ở cai_dat 'sach_drive' = [{ id, ten, nhom, url, ghi }]. Mail dùng lời mẫu 6.1 + chữ ký có logo (tin-mau.js).
   ===================================================================== */
const SL_NHOM = ['Quyển 1', 'Quyển 2', 'Quyển 3', 'Quyển 4', 'Quyển 5', 'Quyển 6', 'HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'Khác'];
const slDs = () => (caiDat('sach_drive', []) || []).slice();
const slLa = u => /^https:\/\/(drive|docs)\.google\.com\/\S+$/i.test(u || '');
function slXep(ds) { const v = n => { const i = SL_NHOM.indexOf(n); return i < 0 ? 99 : i; }; return ds.sort((a, b) => v(a.nhom) - v(b.nhom) || a.ten.localeCompare(b.ten, 'vi', { numeric: true })); }
function khoiSachLink() {
  const ds = slXep(slDs()), nhom = [...new Set(ds.map(s => s.nhom))];
  return `<section class="the-giay sl"><div class="sl-dau"><div><h2>Link Drive sách</h2><p class="mo nho">Dành cho sách quá lớn không tải lên được. Gắn link một lần, rồi gửi mail cho học viên từ đây.</p></div>
    <div class="nhom-nut">${ds.length ? '<button class="nut" data-act="sl-mail">✉ Gửi mail sách</button>' : ''}<button class="nut chinh" data-act="sl-them">＋ Gắn link Drive</button></div></div>
    ${nhom.map(n => `<h3 class="sl-nhom">${esc(n)}</h3>${ds.filter(s => s.nhom === n).map(s => `<div class="sl-dong"><div class="sl-tt"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.ten)}</a>${s.ghi ? `<small>${esc(s.ghi)}</small>` : ''}</div>
      <div class="nhom-nut"><button class="nut nho chinh" data-act="sl-mail" data-id="${esc(s.id)}">✉ Gửi mail</button><button class="nut nho" data-act="sl-chep" data-id="${esc(s.id)}">⧉ Chép link</button><button class="nut nho" data-act="sl-sua" data-id="${esc(s.id)}">✎ Sửa</button></div></div>`).join('')}`).join('')}</section>`;
}
function slForm(s) {
  const moi = !s, x = s || { ten: '', nhom: 'Quyển 1', url: '', ghi: '' }, nh = [...new Set([...SL_NHOM, x.nhom])];
  moHop({
    tieuDe: moi ? '＋ Gắn link Drive sách' : '✎ Sửa link sách',
    noiDung: `<div class="form luoi-form"><label class="ca-dong">Link Google Drive<input name="url" type="url" value="${esc(x.url)}" placeholder="https://drive.google.com/…"></label>
      <label>Tên sách<input name="ten" value="${esc(x.ten)}" placeholder="vd: Giáo trình Quyển 1"></label>
      <label>Nhóm<select name="nhom">${nh.map(n => `<option ${n === x.nhom ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label class="ca-dong">Ghi chú cho Thầy <small class="mo">(không gửi cho học viên)</small><input name="ghi" value="${esc(x.ghi || '')}"></label>
      <p class="mo nho ca-dong">Trên Drive, Thầy mở <b>Chia sẻ</b> rồi chọn “Bất kỳ ai có đường liên kết: Người xem”, hoặc thêm đúng Gmail của học viên, thì học viên mới mở được sách.</p></div>`,
    nut: [...(moi ? [] : [{ chu: 'Xoá link', kieu: 'nguy', trai: true, bam: async () => { if (!confirm(`Xoá link "${x.ten}" khỏi danh sách? File trên Drive vẫn còn.`)) return false; await luuCaiDat('sach_drive', slDs().filter(z => z.id !== x.id)); toast('Đã xoá link'); ve(); } }]),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const r = { id: x.id || 'sl' + Date.now().toString(36), ten: $('[name=ten]', n).value.trim(), nhom: $('[name=nhom]', n).value, url: $('[name=url]', n).value.trim(), ghi: $('[name=ghi]', n).value.trim() };
        if (!slLa(r.url)) { toast('Link phải là link Google Drive (https://drive.google.com/…)', 'canh'); return false; }
        if (!r.ten) { toast('Thầy điền tên sách nhé', 'canh'); return false; }
        const ds = slDs(), i = ds.findIndex(z => z.id === r.id); if (i >= 0) ds[i] = r; else ds.push(r);
        await luuCaiDat('sach_drive', ds); toast('Đã lưu link ✓'); ve();
      } }],
  });
}
/* ---------- gửi mail ---------- */
function slThu(chon, L, h) {
  const T = tinTheoId('6.1'), c = { ...ctxTin(L, h) }, ten = chon.map(s => s.ten).join(', ');
  c.k = { ...(c.k || {}), giao_trinh: /^giáo trình\s/i.test(ten) ? ten.replace(/^giáo trình\s+/i, '') : ten };
  c.drive = chon.length === 1 ? chon[0].url : chon.map(s => `• ${s.ten}: ${s.url}`).join('\n');
  let nd = thanMail(typeof ndThay === 'function' ? ndThay(T.f(c)) : T.f(c));
  const thieu = chon.filter(s => !nd.includes(s.url)); if (thieu.length) nd += '\n\n' + thieu.map(s => `${s.ten}: ${s.url}`).join('\n');   // Thầy đã sửa lời mẫu, không còn chỗ điền link
  return { tde: chon.length ? `Giáo trình ${c.k.giao_trinh} · Guangyu Hanyu` : T.tde(c), nd };
}
function slMail(id) {
  const ds = slXep(slDs()); if (!ds.length) return slForm();
  const lops = S.lop.filter(l => l.dang_hoat_dong !== false).sort((a, b) => a.ten.localeCompare(b.ten)), co = new Set();
  const opt = (h, l) => { co.add(h.id); return `<option value="${h.id}|${l ? l.id : ''}">${esc(h.ten_goi || h.ho_ten)}${h.email ? '' : ' (chưa có Gmail)'}</option>`; };
  const trongLop = lops.map(l => { const hv = hvCuaLop(l.id).filter(Boolean); return hv.length ? `<optgroup label="${esc(l.ten)}">${hv.map(h => opt(h, l)).join('')}</optgroup>` : ''; }).join('');
  const khac = S.hoc_vien.filter(h => !co.has(h.id)).sort((a, b) => (a.ho_ten || '').localeCompare(b.ho_ten || '', 'vi'));
  moHop({
    tieuDe: '✉ Gửi mail sách', rong: true,
    noiDung: `<div class="form luoi-form sl-mail"><div class="ca-dong sl-chon">${ds.map(s => `<label><input type="checkbox" value="${esc(s.id)}" ${s.id === id ? 'checked' : ''}> ${esc(s.ten)} <small class="mo">${esc(s.nhom)}</small></label>`).join('')}</div>
      <label>Học viên<select name="hv"><option value="">— Chọn học viên —</option>${trongLop}${khac.length ? `<optgroup label="Học viên khác">${khac.map(h => opt(h, null)).join('')}</optgroup>` : ''}</select></label>
      <label>Gửi đến<input name="den" type="email" placeholder="Gmail học viên"></label>
      <label class="ca-dong">Tiêu đề<input name="tde"></label>
      <label class="ca-dong">Nội dung<textarea class="o-tin" name="nd" rows="11"></textarea></label>
      <div class="ca-dong sl-ky"><p class="mo nho">Chữ ký tự kèm cuối thư</p>${KY_HTML}</div>
      <p class="mo nho ca-dong">Bấm <b>Mở Gmail</b>, rồi dán (⌘V) vào ô nội dung: thư, link sách và logo vào cùng lúc.</p></div>`,
    nut: [{ chu: 'Huỷ', bam: () => { } }, { chu: '⧉ Chép thư', bam: n => { const ok = chepMail($('[name=nd]', n).value); toast(ok ? 'Đã chép thư kèm logo ✓' : 'Chỉ chép được phần chữ', ok ? '' : 'canh'); return false; } },
      { chu: '✉ Mở Gmail', kieu: 'chinh', bam: n => {
        const den = $('[name=den]', n).value.trim();
        if (!$$('.sl-chon input:checked', n).length) { toast('Thầy chọn ít nhất 1 cuốn sách nhé', 'canh'); return false; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(den)) { toast('Thầy điền Gmail học viên giúp em', 'canh'); return false; }
        moGmail(den, $('[name=tde]', n).value, $('[name=nd]', n).value); return false;
      } }],
    khiMo: nd => {
      const goc = nd.closest('.hop') || nd;
      const soan = () => { const [h, l] = ($('[name=hv]', goc).value || '|').split('|').map(Number), chon = $$('.sl-chon input:checked', goc).map(i => ds.find(s => s.id === i.value)).filter(Boolean);
        const t = slThu(chon, l ? lopTheoId(l) : null, h ? hvTheoId(h) : null); $('[name=tde]', goc).value = t.tde; $('[name=nd]', goc).value = t.nd; };
      goc.addEventListener('change', e => { if (e.target.name === 'hv') { const h = hvTheoId(Number(e.target.value.split('|')[0])); $('[name=den]', goc).value = (h && h.email) || ''; soan(); } else if (e.target.closest('.sl-chon')) soan(); });
      soan();
    },
  });
}
HD_THEM.push({ 'sl-them': () => slForm(), 'sl-sua': el => { const s = slDs().find(x => x.id === el.dataset.id); if (s) slForm(s); }, 'sl-mail': el => slMail(el.dataset.id),
  'sl-chep': el => { const s = slDs().find(x => x.id === el.dataset.id); if (s && chepNgay(s.url)) toast('Đã chép link ✓'); } });
document.head.insertAdjacentHTML('beforeend', `<style>.sl{margin-bottom:18px}.sl-dau{display:flex;flex-wrap:wrap;gap:10px 16px;justify-content:space-between;align-items:flex-start}.sl-dau h2{margin:0;font-size:20px}.sl-dau p{margin:3px 0 0}.sl-nhom{font-size:14px;margin:14px 0 2px;color:var(--ink-soft)}
.sl-dong{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding:9px 0;border-top:1px solid var(--vien)}.sl-tt{flex:1 1 220px;min-width:0}.sl-tt a{font-weight:600;overflow-wrap:anywhere}.sl-tt small{display:block;color:var(--ink-soft)}
.sl-chon{display:flex;flex-direction:column;gap:2px;max-height:170px;overflow:auto;border:1px solid var(--vien);border-radius:12px;padding:8px 12px}.form .sl-chon label{display:flex;flex-direction:row;align-items:center;gap:9px;min-height:34px;margin:0;font-size:15px}.sl-chon input{width:18px;height:18px;flex:none;margin:0}.sl-ky{background:#fff;border:1px solid var(--vien);border-radius:12px;padding:12px 15px}.sl-ky p{margin:0 0 6px}</style>`);
