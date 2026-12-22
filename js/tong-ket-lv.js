/* ---------- BỘ TỔNG KẾT LEVEL (12/2026) ----------
   Thư viện file PDF tổng hợp từ vựng + ngữ pháp từng cấp, tải lên 1 lần, học xong level thì gửi cho lớp.
   cai_dat 'tong_ket_lv' = [{ id, cap: 'H1'|'C2'|'Q3'…, ten, url, file, ngay }]
   Gửi = thêm vào Kho tài liệu của lớp (hiện ở trang học viên, nhãn "Mới") + soạn sẵn tin Zalo. */
const tkLv = () => caiDat('tong_ket_lv', []) || [];
const tkNhanCap = m => { const c = capTheoMa(m); return c ? c.ngan : (m || 'Khác'); };
function tkDaGui(lopId, it) { return tlCuaLop(lopId).some(t => t.url === it.url); }

function moTongKetLv(lopId) {
  const L = lopTheoId(lopId), ds = tkLv();
  const nhom = {};
  ds.forEach(it => { (nhom[it.cap] = nhom[it.cap] || []).push(it); });
  const thuTu = CAP_DS.map(c => c.ma).filter(m => nhom[m]).concat(Object.keys(nhom).filter(m => !capTheoMa(m)));
  const capLop = L.cap || '';
  if (capLop && thuTu.includes(capLop)) { thuTu.splice(thuTu.indexOf(capLop), 1); thuTu.unshift(capLop); }
  const h = moHop({
    tieuDe: `🎓 Gửi tổng kết level · ${esc(L.ten)}`, rong: true,
    noiDung: `<p class="mo nho">Chọn file rồi bấm <b>Gửi cho lớp</b>: file hiện ngay trong mục "Tài liệu" trên trang học viên (nhãn Mới), kèm tin nhắn soạn sẵn để Thầy dán vào Zalo. File tải lên thư viện 1 lần, dùng cho mọi lớp.</p>
      ${ds.length ? thuTu.map(m => `<div class="tk-nhom"><b>${esc(tkNhanCap(m))}${m === capLop ? ' <small class="mo">· cấp của lớp này</small>' : ''}</b>
        ${nhom[m].map(it => { const da = tkDaGui(lopId, it); return `<label class="tl-dong" style="cursor:pointer"><input type="checkbox" data-tk="${it.id}" ${m === capLop && !da ? 'checked' : ''}><span class="tl-ic">🗂</span>
          <div><b>${esc(it.ten)}</b><small class="mo">${da ? '✓ Đã gửi lớp này' : 'Chưa gửi lớp này'}</small></div>
          <a class="nut nho" href="${esc(it.url)}" target="_blank" rel="noopener">Xem</a><button type="button" class="nut nho" data-tk-xoa="${it.id}" title="Xoá khỏi thư viện">✕</button></label>`; }).join('')}</div>`).join('')
        : '<p class="mo">Thư viện chưa có file nào. Bấm <b>＋ Thêm file</b> để tải các file PDF tổng kết lên.</p>'}`,
    nut: [{ chu: '＋ Thêm file', trai: true, bam: (n, dong) => { dong(); moThemTkLv(lopId); return false; } },
      { chu: 'Đóng', bam: () => { } },
      ...(ds.length ? [{ chu: '📤 Gửi cho lớp', kieu: 'chinh', bam: async (n, dong) => {
        const chon = [...h.nen.querySelectorAll('[data-tk]:checked')].map(x => ds.find(it => it.id === x.dataset.tk)).filter(Boolean);
        if (!chon.length) { toast('Thầy tick chọn file cần gửi nhé'); return false; }
        const kho = khoTL().slice(), hn = homNay();
        chon.forEach(it => { if (!tkDaGui(lopId, it)) kho.push({ id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ten: it.ten, loai: 'tv', url: it.url, ghi: 'Tổng kết ' + tkNhanCap(it.cap), ngay: hn, lop: [lopId], buoi: null }); });
        await luuCaiDat('kho_tl', kho);
        if (typeof henDongBo === 'function') henDongBo(true);
        dong(); moTinTkLv(L, chon); return false;
      } }] : [])],
  });
  h.nen.querySelectorAll('[data-tk-xoa]').forEach(b => b.onclick = async e => {
    e.preventDefault(); e.stopPropagation();
    const it = tkLv().find(x => x.id === b.dataset.tkXoa); if (!it) return;
    if (!(await hoi(`Xoá "${esc(it.ten)}" khỏi thư viện? (Lớp đã nhận vẫn giữ file)`, 'Xoá', 'nguy'))) return;
    await luuCaiDat('tong_ket_lv', tkLv().filter(x => x.id !== it.id));
    if (it.file && coSupa() && !khoTL().some(t => t.url === it.url)) DBX.sb.storage.from('tai-lieu').remove([it.file]).catch(() => { });
    toast('Đã xoá ✓'); h.dong(); moTongKetLv(lopId);
  });
}

function moThemTkLv(lopId) {
  const L = lopTheoId(lopId);
  moHop({
    tieuDe: 'Thêm file tổng kết level',
    noiDung: `<form class="form">
      <label>Cấp<select name="cap">${CAP_DS.map(c => `<option value="${c.ma}" ${c.ma === L.cap ? 'selected' : ''}>${esc(c.vi)}</option>`).join('')}</select></label>
      <div class="tl-up"><label class="nut nho tl-up-nut">📎 Chọn file PDF<input type="file" name="tk_file" accept="application/pdf,.pdf,image/*" multiple hidden></label><small class="mo tl-up-tt">Chọn được nhiều file một lúc (VD: Từ vựng + Ngữ pháp) · tối đa 50 MB/file</small></div>
      <label>Tên hiển thị <small class="mo">(để trống = dùng tên file; nhiều file thì dùng tên file)</small><input name="ten" placeholder="VD: Tổng hợp từ vựng HSK 1"></label>
    </form>`,
    khiMo: n => { const inp = $('[name=tk_file]', n), tt = $('.tl-up-tt', n); inp.addEventListener('change', () => { const fs = [...inp.files]; tt.textContent = fs.length ? '✓ ' + fs.map(f => f.name).join(', ') + ' · bấm Tải lên' : ''; }); },
    nut: [{ chu: 'Huỷ', bam: () => moTongKetLv(lopId) },
      { chu: 'Tải lên', kieu: 'chinh', bam: async n => {
        const fs = [...$('[name=tk_file]', n).files], f0 = docForm(n), tt = $('.tl-up-tt', n);
        if (!fs.length) { toast('Thầy chọn file PDF trước nhé'); return false; }
        if (fs.some(f => f.size > 52428800)) { toast('Có file lớn hơn 50 MB – Thầy nén nhỏ lại nhé', 'canh'); return false; }
        if (!coSupa()) { toast('Cần đăng nhập Supabase để tải file', 'canh'); return false; }
        const moi = [];
        for (const f of fs) {
          const ten = f.name.replace(/\.[^.]+$/, ''), duoi = (f.name.match(/\.[^.]+$/) || ['.pdf'])[0].toLowerCase();
          const path = `tong-ket/${crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)}/${ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w.-]+/g, '-').slice(0, 60) || 'tong-ket'}${duoi}`;
          tt.textContent = `Đang tải lên ${f.name}…`;
          const { error } = await DBX.sb.storage.from('tai-lieu').upload(path, f, { contentType: f.type || 'application/pdf' });
          if (error) { tt.textContent = /bucket|not found/i.test(error.message || '') ? '⚠ Thầy chạy file 24-tai-lieu-file.sql trong Supabase trước nhé' : '⚠ Chưa tải được ' + f.name + ': ' + (error.message || error); return false; }
          moi.push({ id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), cap: f0.cap, ten: fs.length === 1 && f0.ten ? f0.ten : ten, url: DBX.sb.storage.from('tai-lieu').getPublicUrl(path).data.publicUrl, file: path, ngay: homNay() });
        }
        await luuCaiDat('tong_ket_lv', tkLv().concat(moi));
        toast(`Đã thêm ${moi.length} file vào thư viện ✓`); moTongKetLv(lopId);
      } }],
  });
}

function moTinTkLv(L, chon) {
  const x = typeof ctxTin === 'function' ? ctxTin(L, null) : { G: 'Anh/chị/bạn', g: 'Anh/chị/bạn', gh: 'Anh/chị/bạn', X: 'mình', Xh: 'Mình' };
  const c = congCD()[L.id], cap = tkNhanCap(chon[0].cap);
  const coTrang = c && c.ma && c.bat !== false;
  const tin = `Chào ${x.G} 🌿\nChúc mừng ${x.g} đã hoàn thành ${cap}! ${x.Xh} gửi ${x.g} bộ tài liệu tổng hợp từ vựng và ngữ pháp quan trọng của level này để ôn lại:\n${chon.map(it => `📘 ${it.ten}` + (coTrang ? '' : `\n${it.url}`)).join('\n')}\n` +
    (coTrang ? `\n${x.gh} vào trang theo dõi lớp học, mục "Tài liệu" để xem và tải về nhé:\n🔗 ${congUrl()}?ma=${c.ma}\n` : '') + `— Guangyu Laoshi`;
  const h = moHop({
    tieuDe: '✓ Đã gửi lên trang lớp',
    noiDung: `<p class="mo nho">File đã hiện trong mục "Tài liệu" của lớp ${esc(L.ten)}. Tin nhắn gửi Zalo:</p><textarea rows="10" style="width:100%">${esc(tin)}</textarea>`,
    nut: [{ chu: 'Đóng', bam: () => { } }, { chu: '📋 Chép tin nhắn', kieu: 'chinh', bam: async () => { try { await navigator.clipboard.writeText(h.nen.querySelector('textarea').value); toast('Đã chép, dán vào Zalo là xong ✓'); } catch (e) { h.nen.querySelector('textarea').select(); toast('Thầy bấm giữ để chép nhé'); } return false; } }],
  });
}
