/* =========================================================
   Thầy tự thêm:
   1) Tin nhắn mẫu riêng  – cai_dat 'tin_mau_rieng' = [{ id, nhom, ten, nd }]
      nd dùng ô tự điền: {goi} {Goi} {xung} {Xung} {lop} {lich} {zoom} {link_lop} {ma_lop} {hoc_phi} {so_buoi} {buoi_toi}
   2) Ảnh mẫu riêng (PNG/JPG có sẵn: bảng giá Canva, thông báo…) – cai_dat 'anh_mau_rieng' = [{ id, ten, url, file }]
   ========================================================= */
const O_TIN = [['goi', 'cách gọi học viên', 'anh Nam'], ['Goi', 'cách gọi – viết hoa đầu', 'Anh Nam'], ['xung', 'Thầy tự xưng', 'mình'], ['Xung', 'tự xưng – viết hoa', 'Mình'],
  ['lop', 'tên lớp', ''], ['lich', 'lịch học', ''], ['zoom', 'link Zoom', ''], ['link_lop', 'link trang lớp', ''], ['ma_lop', 'mã lớp', ''], ['hoc_phi', 'học phí khoá', ''], ['so_buoi', 'số buổi khoá', ''], ['buoi_toi', 'buổi học tới', '']];
const tinRieng = () => (caiDat('tin_mau_rieng', []) || []);
function dienTinRieng(nd, c) {
  const v = { goi: c.G, Goi: c.Gh, xung: c.X, Xung: c.Xh, lop: c.ten_lop, lich: c.lich || '[lịch học]', zoom: c.zoom || '[link Zoom]', link_lop: c.link_lop || '[link lớp]', ma_lop: c.ma_lop || '[mã lớp]',
    hoc_phi: c.hp_moi ? tien(c.hp_moi) : '[học phí]', so_buoi: c.luong_moi || '[số buổi]', buoi_toi: typeof buoiChu === 'function' ? buoiChu(c.toi) : '' };
  return String(nd || '').replace(/\{(\w+)\}/g, (m, k) => k in v ? v[k] : m);
}
function napTinRieng() {
  if (typeof TIN === 'undefined') return;
  const sua = caiDat('tin_mau_sua', {}) || {};
  TIN.forEach(t => { if (t.rieng) return; if (!t.f0) { t.f0 = t.f; t.ten0 = t.ten; } const o = sua[t.id]; if (o && o.nd) { t.f = c => dienTinRieng(o.nd, c); t.ten = o.ten || t.ten0; t.daSua = true; } else { t.f = t.f0; t.ten = t.ten0; t.daSua = false; } });
  for (let i = TIN.length - 1; i >= 0; i--) if (TIN[i].rieng) TIN.splice(i, 1);
  tinRieng().forEach((t, i) => TIN.push({ id: 'R' + (i + 1), rid: t.id, rieng: true, nhom: t.nhom || 'Thầy tự thêm', ten: t.ten, f: c => dienTinRieng(t.nd, c) }));
}
/* dựng bản tin gốc dạng ô tự điền {goi} {xung}… để Thầy sửa */
function tinGocThanhMau(T) {
  const tok = { g: '{goi}', G: '{goi}', HS: '{goi}', hs: '{goi}', gh: '{Goi}', Gh: '{Goi}', HSh: '{Goi}', hsh: '{Goi}', X: '{xung}', Xh: '{Xung}', ten_lop: '{lop}', lich: '{lich}', zoom: '{zoom}', link_lop: '{link_lop}', ma_lop: '{ma_lop}', luong_moi: '{so_buoi}', trinh_do: '{lop}', nhom: false, ph: false };
  const c = new Proxy(tok, { get: (o, k) => k in o ? o[k] : (k === 'hp_moi' ? 0 : ['k', 't', 'toi', 'vua', 'dau', 'L', 'h', 'sdt', 'han', 'bai_giang', 'drive'].includes(k) ? undefined : '') });
  try { return T.f0 ? T.f0(c) : T.f(c); } catch (e) { try { return T.f0(Object.assign(ctxTin(null, null), tok)); } catch (e2) { return ''; } }
}
function moSuaTinGoc(id) {
  const T = TIN.find(x => x.id === id); if (!T) return;
  const sua = caiDat('tin_mau_sua', {}) || {}, o = sua[id];
  moHop({ tieuDe: `Sửa tin ${id} · ${esc(T.ten0 || T.ten)}`, rong: true, noiDung: `
    <label>Tên tin<input name="ten" value="${esc((o && o.ten) || T.ten0 || T.ten)}"></label>
    <label>Nội dung<textarea name="nd" rows="14">${esc((o && o.nd) || tinGocThanhMau(T))}</textarea></label>
    <p class="mo nho" style="margin:4px 0">Bấm để chèn ô tự điền (web tự thay bằng dữ liệu lớp / học viên đang chọn):</p>
    <div class="tm-o-chen">${O_TIN.map(([k, mt]) => `<button type="button" class="nut nho" data-chen="{${k}}" title="${mt}">{${k}} <small class="mo">${mt}</small></button>`).join('')}</div>`,
    khiMo: n => { const ta = $('[name=nd]', n); n.addEventListener('click', e => { const b = e.target.closest('[data-chen]'); if (!b) return; const s0 = ta.selectionStart, en = ta.selectionEnd; ta.value = ta.value.slice(0, s0) + b.dataset.chen + ta.value.slice(en); ta.focus(); ta.selectionStart = ta.selectionEnd = s0 + b.dataset.chen.length; }); },
    nut: [...(o ? [{ chu: '↩ Về tin gốc', trai: true, bam: async () => { if (!(await hoi('Bỏ bản Thầy sửa, quay về tin gốc?', 'Về tin gốc'))) return false; const s2 = { ...(caiDat('tin_mau_sua', {}) || {}) }; delete s2[id]; await luuCaiDat('tin_mau_sua', s2); napTinRieng(); toast('Đã về tin gốc'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => { const f = docForm(n); if (!(f.nd || '').trim()) { toast('Nội dung đang trống', 'canh'); return false; }
        const s2 = { ...(caiDat('tin_mau_sua', {}) || {}) }; s2[id] = { ten: (f.ten || '').trim(), nd: f.nd }; await luuCaiDat('tin_mau_sua', s2); napTinRieng(); toast('Đã lưu tin ✓'); ve(); } }] });
}
function moSuaTinRieng(rid) {
  const ds = tinRieng(), t = ds.find(x => x.id === rid), x = t || {};
  const nhoms = [...new Set([...(typeof TIN !== 'undefined' ? TIN.map(z => z.nhom) : []), 'Thầy tự thêm'])];
  moHop({ tieuDe: t ? 'Sửa tin nhắn mẫu của Thầy' : '＋ Thêm tin nhắn mẫu', rong: true, noiDung: `
    <div class="luoi-form"><label>Tên tin<input name="ten" value="${esc(x.ten || '')}" placeholder="VD: Nhắc mang sách buổi đầu"></label>
    <label>Nằm trong nhóm<input name="nhom" list="tm-nhom-ds" value="${esc(x.nhom || 'Thầy tự thêm')}"><datalist id="tm-nhom-ds">${nhoms.map(n => `<option value="${esc(n)}">`).join('')}</datalist></label></div>
    <label>Nội dung<textarea name="nd" rows="12" placeholder="Dạ chào {goi}, {xung} nhắn {goi}…">${esc(x.nd || '')}</textarea></label>
    <p class="mo nho" style="margin:4px 0">Bấm để chèn ô tự điền (web tự thay bằng dữ liệu của lớp / học viên đang chọn):</p>
    <div class="tm-o-chen">${O_TIN.map(([k, mt]) => `<button type="button" class="nut nho" data-chen="{${k}}" title="${mt}">{${k}} <small class="mo">${mt}</small></button>`).join('')}</div>`,
    khiMo: n => { const ta = $('[name=nd]', n); n.addEventListener('click', e => { const b = e.target.closest('[data-chen]'); if (!b) return; const s = ta.selectionStart, en = ta.selectionEnd; ta.value = ta.value.slice(0, s) + b.dataset.chen + ta.value.slice(en); ta.focus(); ta.selectionStart = ta.selectionEnd = s + b.dataset.chen.length; }); },
    nut: [...(t ? [{ chu: 'Xoá', trai: true, bam: async () => { if (!(await hoi(`Xoá tin "${esc(t.ten)}"?`, 'Xoá', 'nguy'))) return false; await luuCaiDat('tin_mau_rieng', tinRieng().filter(y => y.id !== t.id)); napTinRieng(); TM.chon = null; toast('Đã xoá tin'); ve(); } }] : []),
      { chu: 'Huỷ', bam: () => { } },
      { chu: 'Lưu', kieu: 'chinh', bam: async n => {
        const f = docForm(n); if (!(f.ten || '').trim() || !(f.nd || '').trim()) { toast('Thầy nhập tên và nội dung tin nhé', 'canh'); return false; }
        const moi = { id: t ? t.id : 'tm' + Date.now().toString(36), ten: f.ten.trim(), nhom: (f.nhom || '').trim() || 'Thầy tự thêm', nd: f.nd };
        const ds2 = tinRieng(); await luuCaiDat('tin_mau_rieng', t ? ds2.map(y => y.id === t.id ? moi : y) : [...ds2, moi]);
        napTinRieng(); const m = TIN.find(z => z.rid === moi.id); if (m) TM.chon = m.id; toast(t ? 'Đã lưu tin ✓' : 'Đã thêm tin ✓'); ve();
      } }] });
}

/* ---------- ảnh mẫu của Thầy ---------- */
const anhRieng = () => (caiDat('anh_mau_rieng', []) || []);
function moAnhRieng() {
  const ds = anhRieng();
  const { nen } = moHop({ tieuDe: '🖼 Ảnh mẫu của Thầy', rong: true, noiDung: `
    <p class="mo nho" style="margin-top:0">Ảnh Thầy làm sẵn (bảng giá, thông báo, lịch nghỉ…). Bấm Chép ảnh rồi dán vào Zalo.</p>
    <label class="nut chinh nho" style="display:inline-block;cursor:pointer">＋ Thầy tự thêm ảnh<input type="file" accept="image/*" hidden data-am-tai></label> <span class="mo nho" data-am-tt></span>
    <div class="am-luoi">${ds.length ? ds.map(a => `<figure class="am-the"><img src="${esc(a.url)}" alt="" loading="lazy"><figcaption><b data-am-ten="${a.id}" title="Bấm để đổi tên">${esc(a.ten)}</b>
      <span class="nhom-nut"><button class="nut nho chinh" data-am-chep="${a.id}">⧉ Chép ảnh</button><a class="nut nho" href="${esc(a.url)}" download target="_blank" rel="noopener">Tải</a><button class="nut nho" data-am-xoa="${a.id}">Xoá</button></span></figcaption></figure>`).join('') : '<p class="mo">Chưa có ảnh nào.</p>'}</div>
    <style>.am-luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:12px}.am-the{margin:0;border:1px solid #e3d9bd;border-radius:12px;overflow:hidden;background:#fff}.am-the img{width:100%;height:160px;object-fit:contain;background:#f6f1e3;display:block}.am-the figcaption{padding:8px;display:flex;flex-direction:column;gap:6px}.am-the b{cursor:text}</style>`,
    nut: [{ chu: 'Đóng', bam: () => { } }] });
  const tt = $('[data-am-tt]', nen);
  $('[data-am-tai]', nen).addEventListener('change', async e => {
    const f0 = e.target.files[0]; if (!f0) return;
    if (!coSupa()) { tt.textContent = '⚠ Cần đăng nhập Supabase để tải ảnh'; return; }
    tt.textContent = 'Đang tải lên…';
    try {
      const f = typeof tcNenAnh === 'function' ? await tcNenAnh(f0) : f0, duoi = (f.name.match(/\.\w+$/) || ['.png'])[0].toLowerCase(), path = `anh-mau/${Date.now().toString(36)}${duoi}`;
      const { error } = await DBX.sb.storage.from('tai-lieu').upload(path, f, { contentType: f.type || 'image/png' }); if (error) throw error;
      const url = DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl;
      await luuCaiDat('anh_mau_rieng', [{ id: 'am' + Date.now().toString(36), ten: f0.name.replace(/\.\w+$/, ''), url, file: path }, ...anhRieng()]);
      nen.remove(); moAnhRieng(); toast('Đã thêm ảnh ✓');
    } catch (er) { tt.textContent = '⚠ Chưa tải được: ' + (er.message || er); }
  });
  nen.addEventListener('click', async e => {
    const c = e.target.closest('[data-am-chep]'), x = e.target.closest('[data-am-xoa]'), t = e.target.closest('[data-am-ten]');
    if (c) { const a = anhRieng().find(z => z.id === c.dataset.amChep); if (!a) return;
      try { const blob = await (await fetch(a.url)).blob(), png = blob.type === 'image/png' ? blob : await new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext('2d').drawImage(im, 0, 0); cv.toBlob(res, 'image/png'); }; im.src = URL.createObjectURL(blob); });
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); toast('Đã chép ảnh – dán vào Zalo nhé ✓'); }
      catch (er) { toast('Máy chưa cho chép ảnh, Thầy bấm Tải nhé', 'canh'); } }
    if (x) { if (!(await hoi('Xoá ảnh này?', 'Xoá', 'nguy'))) return; const a = anhRieng().find(z => z.id === x.dataset.amXoa); if (a && a.file && coSupa()) DBX.sb.storage.from('tai-lieu').remove([a.file]).catch(() => { }); await luuCaiDat('anh_mau_rieng', anhRieng().filter(z => z.id !== x.dataset.amXoa)); nen.remove(); moAnhRieng(); }
    if (t) { const a = anhRieng().find(z => z.id === t.dataset.amTen); const ten = prompt('Tên ảnh', a ? a.ten : ''); if (!ten || !a) return; await luuCaiDat('anh_mau_rieng', anhRieng().map(z => z.id === a.id ? { ...z, ten: ten.trim() } : z)); nen.remove(); moAnhRieng(); }
  });
}
HD_THEM.push({
  'tm-them': () => moSuaTinRieng(),
  'tm-sua-rieng': el => moSuaTinRieng(el.dataset.rid),
  'tm-sua-goc': el => moSuaTinGoc(el.dataset.id),
  'anh-rieng': () => moAnhRieng(),
});

/* ---------- ưu đãi riêng cho học viên (giới thiệu bạn, quà…) – bảng voucher, bai = null → hiện trên "Lớp của tôi" ---------- */
async function moUuDaiHV(hvId) {
  const h = (S.hoc_vien || []).find(x => x.id === hvId); if (!h) return;
  if (!coSupa()) { toast('Cần đăng nhập Supabase', 'canh'); return; }
  const { data, error } = await DBX.sb.from('voucher').select('*').eq('hoc_vien_id', hvId).is('bai', null).order('ngay', { ascending: false });
  if (error) { baoLoi(error); return; }
  const hn = homNay(), hh = new Date(); hh.setMonth(hh.getMonth() + 6); const han = d2s(hh);
  const ds = data || [], tt = v => v.da_dung ? '<span class="the mo">Đã dùng</span>' : v.het_han && v.het_han < hn ? '<span class="the mo">Hết hạn</span>' : '<span class="the tot">Còn dùng</span>';
  moHop({ tieuDe: `🎁 Ưu đãi của ${esc(h.ten_goi || h.ho_ten)}`, noiDung: `
    <div class="form"><p class="mo nho" style="margin-top:0">Ưu đãi hiện trên trang "Lớp của tôi" của học viên, kèm lời chúc mừng lần đầu mở trang.</p>
    <p class="nho" style="margin:0 0 8px;padding:8px 10px;background:#FBF3E6;border-radius:8px">${esc(udCach(hvId).chu)}</p>
    ${ds.length ? `<div>${ds.map(v => `<div class="tc-dong" style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px dashed #e3d9bd"><b style="min-width:42px">${Number(v.phan_tram)}%</b><span style="flex:1">${esc(v.sach || '')}<small class="mo" style="display:block">Tặng ${ngayNgan(v.ngay)}${v.het_han ? ' · hạn ' + ngayNgan(v.het_han) : ' · dùng cho khoá tiếp theo'} · ${maPhieuUD(v.id)}</small></span>${tt(v)}${v.da_dung ? '' : `<button class="nut nho" data-ud-xoa="${v.id}">Xoá</button>`}</div>`).join('')}</div>` : '<p class="mo">Chưa có ưu đãi riêng.</p>'}
    <h4 style="margin:14px 0 6px">＋ Thầy tặng thêm</h4>
    ${typeof udTangTay === 'function' && udTangTay().length ? `<label>Theo chương trình<select name="ct" data-ud-ct><option value="">— Tự nhập —</option>${udTangTay().map(x => `<option value="${esc(x.id)}" data-pt="${x.pt ?? ''}" data-ten="${esc(x.ten)}" data-han="${x.han || 'khoa'}" data-thang="${x.han_thang || ''}">${esc(x.icon || '')} ${esc(x.ten)} · ${x.pt}%</option>`).join('')}</select></label>` : ''}
    <div class="luoi-form"><label>Giảm (%)<input name="pt" type="number" min="1" max="50" value="5"></label><label>Hạn dùng <small class="mo">(để trống = khoá học tiếp theo)</small><input name="han" type="date" value=""></label></div>
    <label>Lý do (học viên sẽ thấy)<input name="ly_do" value="Giới thiệu bạn mới đăng ký thành công" list="ud-ly-do"><datalist id="ud-ly-do"><option value="Giới thiệu bạn mới đăng ký thành công"><option value="Học viên chăm chỉ"><option value="Quà tri ân học viên lâu năm"><option value="Quà sinh nhật"></datalist></label></div>
    <div class="luoi-form"><label>Kiểu phiếu PNG<select name="kieu"><option value="kem">Kem cổ phong</option><option value="xam">Xám xanh</option><option value="dao">Hồng đào</option></select></label><label class="hop-chon-dong" style="align-self:end"><input type="checkbox" name="png" checked> Tặng xong mở ảnh phiếu để sửa và tải</label></div>`,
    khiMo: n => n.addEventListener('click', async e => { const b = e.target.closest('[data-ud-xoa]'); if (!b) return; if (!(await hoi('Xoá ưu đãi này?', 'Xoá', 'nguy'))) return; const r = await DBX.sb.from('voucher').delete().eq('id', Number(b.dataset.udXoa)); if (r.error) { baoLoi(r.error); return; } n.remove(); await vcTai(); ve(); moUuDaiHV(hvId); }),
    nut: [{ chu: 'Đóng', bam: () => { } }, { chu: '🎁 Tặng ưu đãi', kieu: 'chinh', bam: async n => {
      const f = docForm(n), pt = Number(f.pt); if (!(pt > 0)) { toast('Thầy nhập % giảm nhé', 'canh'); return false; }
      const r = await DBX.sb.from('voucher').insert({ hoc_vien_id: hvId, khoa: 'ud:' + hvId + ':' + Date.now().toString(36), sach: (f.ly_do || '').trim() || 'Ưu đãi từ Thầy', bai: null, phan_tram: pt, ngay: hn, het_han: f.han || null });
      if (r.error) { baoLoi(r.error); return false; }
      toast(`Đã tặng ${pt}% cho ${h.ten_goi || h.ho_ten} ✓`); await vcTai(); ve();
      if (f.png) { const L = udCach(hvId).L; if (L) setTimeout(() => moXuatPNG(L.id, '10', { hv: hvId, vcKieu: f.kieu || 'kem' }), 60); } else setTimeout(() => moUuDaiHV(hvId), 50);
    } }] });
}
HD_THEM.push({ 'ud-hv': (el, e) => { if (e) e.stopPropagation(); moUuDaiHV(Number(el.dataset.id)); } });

/* nút "🎟 Thêm voucher" ở mỗi lớp: chọn học viên → mở hộp tặng ưu đãi (tặng xong mở PNG phiếu ưu đãi để sửa) */
function moThemVoucherLop(lopId) {
  const hvs = hvCuaLop(lopId); if (!hvs.length) { toast('Lớp chưa có học viên', 'canh'); return; }
  if (hvs.length === 1) return moUuDaiHV(hvs[0].id);
  moHop({ tieuDe: '🎟 Thêm voucher – chọn học viên', noiDung: `<p class="mo nho" style="margin-top:0">Lớp nhóm: voucher là của riêng từng bạn, Thầy hoàn lại riêng cho bạn đó khi lớp đóng khoá sau.</p>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${hvs.map(h => `<button class="nut" data-chon-hv="${h.id}">${esc(h.ten_goi || h.ho_ten)}${udTong(h.id) ? ' · −' + udTong(h.id) + '%' : ''}</button>`).join('')}</div>`,
    khiMo: n => n.addEventListener('click', e => { const b = e.target.closest('[data-chon-hv]'); if (!b) return; n.remove(); moUuDaiHV(Number(b.dataset.chonHv)); }),
    nut: [{ chu: 'Đóng', bam: () => { } }] });
}
HD_THEM.push({ 'them-vc-lop': el => moThemVoucherLop(Number(el.dataset.lop)) });

/* chọn chương trình → tự điền %, lý do, hạn */
document.addEventListener('change', e => {
  const sl = e.target.closest && e.target.closest('[data-ud-ct]'); if (!sl) return;
  const o = sl.selectedOptions[0], f = sl.closest('.hop'); if (!o || !o.value || !f) return;
  const q = n => f.querySelector(`[name=${n}]`);
  if (q('pt')) q('pt').value = o.dataset.pt; if (q('ly_do')) q('ly_do').value = o.dataset.ten;
  if (q('han')) { if (o.dataset.han === 'thang' && o.dataset.thang) { const d = new Date(); d.setMonth(d.getMonth() + Number(o.dataset.thang)); q('han').value = d2s(d); } else q('han').value = ''; }
});
