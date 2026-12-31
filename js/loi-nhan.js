/* =========================================================
   (12/2026) MỤC TRANG CHỦ · Lời nhắn học viên + Ẩn/hiện cấp độ học
   · Lời nhắn: phiếu cảm nhận (repo camnhan) gửi vào bảng cam_nhan, luôn ở "Chờ duyệt".
     Thầy bấm Hiện thì mới lên trang chủ. Học viên chọn "Không chia sẻ" thì không hiện được;
     chọn "ẩn tên" thì trang chủ tự giấu tên.
   · Cấp độ: cai_dat 'trang_chu' → cap_do { 'gt:Q6': 'hien' | 'sap' | 'an' }.
   Cần file SQL 31 (31-loi-nhan-cap-do.sql) – đã chạy 31/12/2026.
   ========================================================= */
const LN = { ds: null, loc: 'cho_duyet', loi: '', mo: {} };
const LN_TT = { cho_duyet: ['Chờ duyệt', 'canh'], hien: ['Đang hiện', 'tot'], an: ['Đã ẩn', 'mo'] };
const LN_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQbUBgnReeCWJvAyYK6645eLIxywMQ1kT7deSWRiczDG2ja2GCmRIXCgOZDUqKpu63Fq7KJ6DmWXOEB/pub?gid=1451703679&single=true&output=csv';
const lnRieng = r => /^không/i.test(r.chia_se || '');
const lnAnDanh = r => /ẩn/i.test(r.chia_se || '');
const lnHoa = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
const lnTen = r => ((r.xung_ho ? lnHoa(r.xung_ho) + ' ' : '') + (r.ten || '')).trim() || 'Ẩn danh';
const lnNgay = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh' }); };
const lnTim = id => (LN.ds || []).find(x => String(x.id) === String(id));

async function lnTai() {
  if (typeof DBX === 'undefined' || !DBX || !DBX.sb) { LN.ds = []; LN.loi = 'Cần đăng nhập chế độ lưu trực tuyến.'; return; }
  try {
    const { data, error } = await DBX.sb.from('cam_nhan').select('*').order('tao_luc', { ascending: false }).limit(500);
    if (error) throw error; LN.ds = data || []; LN.loi = '';
  } catch (e) { LN.ds = []; LN.loi = /cam_nhan|relation|schema cache/i.test(e.message || '') ? 'Supabase chưa có bảng lời nhắn (file SQL 31).' : (e.message || 'lỗi'); }
  try { localStorage.setItem('gyq_ln_moi', String(LN.ds.filter(r => r.trang_thai === 'cho_duyet').length)); } catch (e) { }
}
async function lnSua(id, patch) {
  const { error } = await DBX.sb.from('cam_nhan').update(patch).eq('id', id); if (error) throw error;
  const r = lnTim(id); if (r) Object.assign(r, patch);
  try { localStorage.setItem('gyq_ln_moi', String((LN.ds || []).filter(x => x.trang_thai === 'cho_duyet').length)); } catch (e) { }
}

/* ---------- khung Lời nhắn trong mục Trang chủ ---------- */
function lnHtml() {
  if (LN.ds === null) { lnTai().then(() => { if (document.getElementById('ln-khung')) ve(); }); return `<section class="the-giay" id="ln-khung" style="margin-bottom:16px"><div class="dau-the"><h2>💌 Lời nhắn từ học viên</h2></div><p class="mo">Đang tải lời nhắn…</p></section>`; }
  const c = tcCfg(), dungWeb = c.cam_nhan_nguon === 'web';
  const dem = t => LN.ds.filter(r => r.trang_thai === t).length;
  const ds = LN.ds.filter(r => LN.loc === 'tat' || r.trang_thai === LN.loc);
  const the = r => {
    const tt = LN_TT[r.trang_thai] || LN_TT.cho_duyet, d = r.du_lieu || {}, mo = LN.mo[r.id];
    const cs = lnRieng(r) ? '<span class="the mo">🔒 Học viên chỉ gửi riêng</span>' : lnAnDanh(r) ? '<span class="the">Ẩn tên khi hiện</span>' : r.chia_se ? '<span class="the">Cho hiện kèm tên</span>' : '';
    const chiTiet = mo && r.nguon === 'web' ? `<div class="ln-ct">${[['Mức hài lòng', d.haiLong], ['Thích nhất', d.thich], ['Kỹ năng tiến bộ', d.kyNang], ['Góp ý', [d.gopY, d.gopYThem].filter(Boolean).join(' · ')], ['Học tiếp', d.hocTiep], ['Gửi lúc', d.thoiGian]].filter(x => x[1]).map(x => `<p><b>${x[0]}:</b> ${esc(x[1])}</p>`).join('') || '<p class="mo">Không có thêm thông tin.</p>'}</div>` : '';
    return `<div class="ln-the ${r.trang_thai}">
      <div class="ln-dau"><b>${esc(lnTen(r))}</b>${r.lop ? ` <span class="mo">· ${esc(r.lop)}</span>` : ''} <span class="the ${tt[1]}">${tt[0]}</span> ${cs}<small class="mo">${r.nguon === 'sheet' ? 'Từ Google Sheet cũ' : lnNgay(r.tao_luc)}</small></div>
      <blockquote class="ln-nd">${r.noi_dung ? esc(r.noi_dung) : '<span class="mo">(không viết cảm nhận, chỉ chấm phiếu)</span>'}</blockquote>${chiTiet}
      <div class="tc-nut">
        ${r.trang_thai !== 'hien' ? `<button class="nut chinh nho" data-act="ln-tt" data-id="${r.id}" data-tt="hien" ${lnRieng(r) || !r.noi_dung ? 'disabled title="Học viên chọn chỉ gửi riêng / không có nội dung"' : ''}>✓ Hiện lên trang chủ</button>` : ''}
        ${r.trang_thai !== 'an' ? `<button class="nut nho" data-act="ln-tt" data-id="${r.id}" data-tt="an">${r.trang_thai === 'hien' ? 'Ẩn khỏi trang chủ' : 'Không hiện'}</button>` : ''}
        ${r.trang_thai === 'an' ? `<button class="nut nho" data-act="ln-tt" data-id="${r.id}" data-tt="cho_duyet">↩ Về chờ duyệt</button>` : ''}
        <button class="nut nho" data-act="ln-sua" data-id="${r.id}">✏️ Sửa chữ</button>
        ${r.nguon === 'web' ? `<button class="nut nho" data-act="ln-mo" data-id="${r.id}">${mo ? 'Thu gọn' : 'Xem cả phiếu'}</button>` : ''}
        <button class="nut nho" data-act="ln-xoa" data-id="${r.id}">Xoá</button></div></div>`;
  };
  return `<section class="the-giay" id="ln-khung" style="margin-bottom:16px"><div class="dau-the"><h2>💌 Lời nhắn từ học viên ${dem('cho_duyet') ? `<span class="dem-nho">${dem('cho_duyet')}</span>` : ''}</h2><button class="nut nho" data-act="ln-tai">⟳ Tải lại</button></div>
    <p class="mo nho">Phiếu cảm nhận học viên gửi sẽ về đây ở mục <b>Chờ duyệt</b>, chưa hiện ra ngoài. Thầy bấm <b>Hiện lên trang chủ</b> thì lời nhắn mới được treo ở mục "Lời nhắn từ học viên". Bạn nào chọn ẩn tên thì trang chủ tự giấu tên; bạn chọn chỉ gửi riêng thì không hiện được.</p>
    ${LN.loi ? `<p class="bao-loi">⚠ ${esc(LN.loi)}</p>` : ''}
    ${dungWeb ? '' : `<div class="ln-chuyen"><p style="margin:0 0 6px"><b>Trang chủ đang lấy lời nhắn từ Google Sheet</b> (tab "Trang chủ" Thầy chọn tay trước đây).</p>
      <p class="mo nho" style="margin:0 0 8px">Bấm nút dưới để chép các lời nhắn cũ đang hiện vào đây rồi chuyển trang chủ sang dùng danh sách này. Sau đó Thầy bật/tắt từng lời nhắn ngay tại đây, không cần mở Google Sheet nữa.</p>
      <button class="nut chinh nho" data-act="ln-nhap">⇣ Chép lời nhắn cũ & chuyển sang quản lý tại đây</button></div>`}
    <nav class="phan-doan">${[['cho_duyet', `Chờ duyệt (${dem('cho_duyet')})`], ['hien', `Đang hiện (${dem('hien')})`], ['an', `Đã ẩn (${dem('an')})`], ['tat', `Tất cả (${LN.ds.length})`]].map(([v, t]) => `<button class="${LN.loc === v ? 'on' : ''}" data-act="ln-loc" data-v="${v}">${t}</button>`).join('')}</nav>
    ${ds.length ? ds.map(the).join('') : oTrong(LN.loc === 'cho_duyet' ? 'Không có lời nhắn nào chờ duyệt.' : 'Chưa có lời nhắn ở mục này.')}
    <style>.ln-the{padding:12px 0;border-top:1px dashed var(--vien,#e3d9bd)}.ln-the.an{opacity:.65}.ln-dau{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ln-dau small{flex-basis:100%}.ln-nd{margin:8px 0;padding:10px 14px;border-left:3px solid #C8A33A;background:rgba(255,255,255,.55);border-radius:0 10px 10px 0;font:15px/1.65 'Be Vietnam Pro',sans-serif;white-space:pre-wrap}.ln-ct{font-size:13px;margin:0 0 8px;padding:8px 12px;background:rgba(66,89,97,.06);border-radius:10px}.ln-ct p{margin:2px 0}.ln-chuyen{padding:12px 14px;border:1px solid #d6c997;border-radius:12px;background:#fbf6e6;margin:8px 0 12px}.ln-the .tc-nut{justify-content:flex-start}</style>
  </section>`;
}

/* chép lời nhắn cũ từ Google Sheet (tab "Trang chủ" đã xuất bản CSV) – cùng cách đọc cột như trang chủ */
function lnCSV(t) { const R = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c == '"') { if (t[i + 1] == '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c == '"') q = true; else if (c == ',') { r.push(f); f = ''; } else if (c == '\n' || c == '\r') { if (c == '\r' && t[i + 1] == '\n') i++; r.push(f); R.push(r); r = []; f = ''; } else f += c; } if (f || r.length) { r.push(f); R.push(r); } return R; }
async function lnNhapSheet() {
  const res = await fetch(LN_CSV, { cache: 'no-store' }); if (!res.ok) throw new Error('Google Sheet trả về lỗi ' + res.status);
  const N = x => String(x || '').normalize('NFC').trim();
  const rows = lnCSV(await res.text()).map(r => r.map(N)).filter(r => r.some(x => x)); if (rows.length < 2) return 0;
  const h = rows[0].map(x => x.toLowerCase());
  const col = (inc, exc = []) => h.findIndex(x => inc.some(k => x.includes(k)) && !exc.some(k => x.includes(k)));
  const EX = ['hiển thị', 'cho phép', 'đồng ý', 'công khai', 'ẩn danh'];
  const iT = col(['tên', 'ten', 'name'], EX), iX = col(['xưng']), iL = col(['lớp', 'lop', 'khóa', 'khoá', 'class', 'trình độ']), iN = col(['cảm nhận', 'cam nhan', 'nội dung', 'noi dung', 'feedback', 'chia sẻ', 'nhận xét'], EX);
  let iC = col(['cho phép', 'đồng ý', 'công khai', 'ẩn danh', 'chế độ']); if (iC < 0) iC = col(['hiển thị']);
  const co = new Set((LN.ds || []).map(r => r.khoa_trung).filter(Boolean));
  const moi = [];
  rows.slice(1).forEach((r, i) => {
    const nd = iN >= 0 ? r[iN] || '' : ''; if (!nd) return;
    const cc = iC >= 0 ? (r[iC] || '').toLowerCase() : '';
    const rieng = /riêng|không hiển thị|không công khai|không đồng ý|không cho phép|^false$/.test(cc), anDanh = /ẩn danh|ẩn tên/.test(cc);
    const ten = iT >= 0 ? r[iT] || '' : '', k = 'sheet:' + (ten + '|' + nd).slice(0, 300);
    if (co.has(k)) return; co.add(k);
    moi.push({ ten, xung_ho: iX >= 0 ? r[iX] || '' : '', lop: iL >= 0 ? r[iL] || '' : '', noi_dung: nd, chia_se: rieng ? 'Không chia sẻ' : anDanh ? 'Được, ẩn danh' : 'Được, kèm tên', trang_thai: rieng ? 'an' : 'hien', nguon: 'sheet', khoa_trung: k, thu_tu: -1 - i });
  });
  for (let i = 0; i < moi.length; i += 200) { const { error } = await DBX.sb.from('cam_nhan').insert(moi.slice(i, i + 200)); if (error) throw error; }
  return moi.length;
}

/* ---------- khung Ẩn/hiện cấp độ ---------- */
const CD_DS = [
  ['gt', 'Giao tiếp · 口语速成', [['Q1', 'Quyển 1 · Cơ bản'], ['Q2', 'Quyển 2 · Sơ cấp 1'], ['Q3', 'Quyển 3 · Sơ cấp 2'], ['Q4', 'Quyển 4 · Sơ cấp 3'], ['Q5', 'Quyển 5 · Tiền trung cấp'], ['Q6', 'Quyển 6 · Trung cấp']]],
  ['hsk', 'HSK 3.0 · 汉语水平考试', [['人', 'Làm quen nhân vật'], ['1', 'HSK 1'], ['2', 'HSK 2'], ['3', 'HSK 3'], ['4', 'HSK 4']]]];
const CD_TT = [['hien', 'Hiện', 'Học viên bấm vào được'], ['sap', 'Sắp ra mắt', 'Hiện mờ, chưa bấm được'], ['an', 'Ẩn', 'Không hiện trên trang chủ']];
function cdHtml() {
  const cd = tcCfg().cap_do || {};
  return `<section class="the-giay" style="margin-bottom:16px"><div class="dau-the"><h2>📚 Các cấp độ trên trang chủ</h2></div>
    <p class="mo nho">Danh sách hiện ra khi học viên chạm vào 2 tờ giấy <b>Giao tiếp</b> và <b>HSK 3.0</b> ở đầu trang chủ. <b>Hiện</b>: bấm vào học được · <b>Sắp ra mắt</b>: hiện mờ, chưa bấm được · <b>Ẩn</b>: không hiện. Bấm là lưu ngay.</p>
    ${CD_DS.map(([k, ten, ds]) => `<h3 style="margin:14px 0 4px;font-size:15px">${ten}</h3>${ds.map(([no, nhan]) => { const v = cd[k + ':' + no] || 'hien'; return `<div class="tc-dong cd-dong"><div class="tc-nd"><b>${esc(nhan)}</b></div>
      <div class="cd-chon">${CD_TT.map(([t, chu, goi]) => `<button class="${v === t ? 'on ' + t : ''}" title="${goi}" data-act="cd-dat" data-k="${k}:${no}" data-v="${t}">${chu}</button>`).join('')}</div></div>`; }).join('')}`).join('')}
    <style>.cd-chon{display:inline-flex;border:1px solid #d6c997;border-radius:999px;overflow:hidden;flex:0 0 auto}.cd-chon button{border:0;background:#fff;padding:6px 12px;font:600 13px 'Be Vietnam Pro',sans-serif;color:#5D6F73;cursor:pointer}.cd-chon button+button{border-left:1px solid #e3d9bd}.cd-chon button.on.hien{background:#425961;color:#fff}.cd-chon button.on.sap{background:#C8A33A;color:#fff}.cd-chon button.on.an{background:#8E2C22;color:#fff}.cd-dong{padding:6px 0}</style></section>`;
}

HD_THEM.push({
  'ln-loc': el => { LN.loc = el.dataset.v; ve(); },
  'ln-tai': () => { LN.ds = null; ve(); },
  'ln-mo': el => { LN.mo[el.dataset.id] = !LN.mo[el.dataset.id]; ve(); },
  'ln-tt': async el => {
    const r = lnTim(el.dataset.id); if (!r) return;
    try { await lnSua(r.id, { trang_thai: el.dataset.tt }); toast(el.dataset.tt === 'hien' ? 'Đã treo lên trang chủ ✓' : el.dataset.tt === 'an' ? 'Đã ẩn khỏi trang chủ' : 'Đã đưa về chờ duyệt'); ve(); } catch (e) { baoLoi(e); }
  },
  'ln-sua': el => {
    const r = lnTim(el.dataset.id); if (!r) return;
    moHop({ tieuDe: '✏️ Sửa lời nhắn', rong: true, noiDung: `<p class="mo nho" style="margin:0 0 8px">Thầy sửa lỗi chính tả hoặc rút gọn cho đẹp, giữ đúng ý học viên. Trang chủ hiện đúng chữ ở đây.</p>
      <div class="luoi-form"><label>Tên<input id="ln-s-ten" value="${esc(r.ten)}"></label><label>Xưng hô<input id="ln-s-xh" value="${esc(r.xung_ho)}" placeholder="anh / chị / bạn"></label><label class="ca-dong">Lớp / khoá<input id="ln-s-lop" value="${esc(r.lop)}"></label>
      <label class="ca-dong">Lời nhắn<textarea id="ln-s-nd" rows="6">${esc(r.noi_dung)}</textarea></label></div>`,
      nut: [{ chu: 'Thôi' }, { chu: 'Lưu', kieu: 'chinh', bam: async nen => {
        const v = id => nen.querySelector(id).value.trim();
        await lnSua(r.id, { ten: v('#ln-s-ten'), xung_ho: v('#ln-s-xh'), lop: v('#ln-s-lop'), noi_dung: v('#ln-s-nd') }); toast('Đã lưu ✓'); ve();
      } }] });
  },
  'ln-xoa': async el => {
    const r = lnTim(el.dataset.id); if (!r) return;
    if (!(await hoi(`Xoá hẳn lời nhắn của <b>${esc(lnTen(r))}</b>? Nếu chỉ muốn không hiện nữa, Thầy bấm "Ẩn" thay vì xoá.`, 'Xoá', 'nguy'))) return;
    try { const { error } = await DBX.sb.from('cam_nhan').delete().eq('id', r.id); if (error) throw error; LN.ds = LN.ds.filter(x => x.id !== r.id); ve(); } catch (e) { baoLoi(e); }
  },
  'ln-nhap': async el => {
    if (!(await hoi('Chép các lời nhắn trong Google Sheet (tab "Trang chủ") vào đây, rồi chuyển trang chủ sang dùng danh sách trong web quản lý?<br><small class="mo">Lời nhắn đang hiện vẫn hiện như cũ. Google Sheet giữ nguyên, không bị xoá.</small>', 'Chép & chuyển'))) return;
    try { el.disabled = true; const n = await lnNhapSheet(); const c = tcCfg(); c.cam_nhan_nguon = 'web'; await tcLuu(c); LN.ds = null; LN.loc = 'hien'; toast(`Đã chép ${n} lời nhắn ✓ Trang chủ giờ lấy lời nhắn từ đây`); ve(); }
    catch (e) { el.disabled = false; baoLoi(e); }
  },
  'cd-dat': async el => {
    const c = tcCfg(); c.cap_do = Object.assign({}, c.cap_do || {}); c.cap_do[el.dataset.k] = el.dataset.v;
    try { await tcLuu(c); toast('Đã lưu ✓ Trang chủ cập nhật ngay'); ve(); } catch (e) { baoLoi(e); }
  },
});
