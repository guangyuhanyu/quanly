/* =========================================================
   ẢNH NỀN iPHONE · 8 TỪ HSK 7–9 MỖI NGÀY (bản 10.0)
   · Lấy từ bộ flashcard HSK 7–9 của Thầy (thứ tự trong bộ thẻ).
   · Mỗi ngày 8 từ: từ hôm trước chưa thuộc giữ lại, thêm từ mới cho đủ 8.
   · Tick từ đã thuộc → bấm "Đặt làm ảnh nền" → bảng chia sẻ → phím tắt "Ảnh nền GY" tự đặt màn hình khoá.
   Lưu ở cai_dat 'nen79' = { thuoc: [no], ngay: { 'YYYY-MM-DD': [no × 8] } } → Mac và iPhone dùng chung.
   ========================================================= */
const N79_SO = 8;
const n79 = () => ({ thuoc: [], ngay: {}, ...(caiDat('nen79', {}) || {}) });
async function n79Tu() { if (typeof lfTaiTu === 'function') return lfTaiTu(); return []; }
function n79HomNay(ws, st) {
  const hn = homNay();
  if (st.ngay[hn]) return st.ngay[hn];
  const thuoc = new Set(st.thuoc), truoc = Object.keys(st.ngay).filter(d => d < hn).sort().pop();
  const giu = (truoc ? st.ngay[truoc] : []).filter(n => !thuoc.has(n));
  const daCo = new Set(Object.values(st.ngay).flat());
  const moi = ws.filter(w => !thuoc.has(w.no) && !giu.includes(w.no) && !daCo.has(w.no)).slice(0, N79_SO - giu.length).map(w => w.no);
  return [...giu, ...moi].slice(0, N79_SO);
}
async function n79Luu(st) {
  const hn = homNay(), giu = Object.keys(st.ngay).sort().slice(-40);   // chỉ giữ 40 ngày gần nhất
  st.ngay = Object.fromEntries(giu.map(d => [d, st.ngay[d]])); await luuCaiDat('nen79', st); void hn;
}

function vNen79() {
  setTimeout(async () => {
    const o = document.getElementById('n79-than'); if (!o) return;
    const ws = await n79Tu(); if (!ws.length) { o.innerHTML = oTrong('Chưa đọc được bộ flashcard HSK 7–9.'); return; }
    const st = n79(), ds = n79HomNay(ws, st);
    if (!st.ngay[homNay()]) { st.ngay[homNay()] = ds; n79Luu(st); }
    const thuoc = new Set(st.thuoc), map = Object.fromEntries(ws.map(w => [w.no, w]));
    o.innerHTML = `<div class="n79-ds">${ds.map(no => { const w = map[no]; return w ? `<label class="n79-tu ${thuoc.has(no) ? 'xong' : ''}"><input type="checkbox" data-n79="${no}" ${thuoc.has(no) ? 'checked' : ''}><b>${esc(w.w)}</b><span>${esc(w.py)}</span><small>${esc(w.vi)}</small></label>` : ''; }).join('')}</div>
      <p class="mo nho">Đã thuộc tổng cộng <b>${st.thuoc.length}</b>/${ws.length} từ. Từ chưa tick sẽ ở lại ngày mai, từ tick rồi được thay bằng từ mới.</p>`;
    o.querySelectorAll('[data-n79]').forEach(c => c.onchange = async () => {
      const s2 = n79(), no = c.dataset.n79; s2.thuoc = s2.thuoc.filter(x => x !== no); if (c.checked) s2.thuoc.push(no);
      await n79Luu(s2); c.closest('.n79-tu').classList.toggle('xong', c.checked);
    });
  }, 0);
  return `
  <header class="dau-trang gon"><div><p class="mat-tren">Tự học HSK 7–9 · 壁纸</p><h1>Ảnh nền từ vựng</h1></div>
    <div class="nhom-nut"><button class="nut chinh" data-act="n79-anh">📱 Đặt làm ảnh nền</button></div></header>
  <section class="the-giay"><div class="dau-muc"><h2>8 từ hôm nay · ${ngayVN(homNay())}</h2></div><div id="n79-than"><p class="mo">Đang tải…</p></div></section>
  <section class="the-giay"><details><summary><b>Cài phím tắt "Ảnh nền GY" (làm 1 lần trên iPhone)</b></summary>
    <ol class="n79-hd">
      <li>Mở app <b>Phím tắt</b> → ＋ tạo phím tắt mới, đặt tên <b>Ảnh nền GY</b>.</li>
      <li>Bấm ⓘ → bật <b>Hiển thị trong Bảng chia sẻ</b>, loại nhận: <b>Hình ảnh</b>.</li>
      <li>Thêm tác vụ <b>Đặt hình nền</b> (Set Wallpaper) → chọn <b>Màn hình khoá</b>, nguồn ảnh: <b>Đầu vào phím tắt</b>. Tắt "Hiển thị bản xem trước" nếu muốn đặt ngay.</li>
      <li>Muốn tự nhắc mỗi sáng: tab <b>Tự động hoá</b> → Thời gian trong ngày (vd 6:30) → tác vụ <b>Mở URL</b>: <code>https://guangyuhanyu.github.io/quanly/#/nen-79</code>. Web mở sẵn trang này, Thầy chỉ cần bấm "Đặt làm ảnh nền" → chọn <b>Ảnh nền GY</b>.</li>
    </ol>
    <p class="mo nho">iOS không cho web tự đổi ảnh nền nếu Thầy không bấm, nên cần 1 chạm mỗi ngày.</p></details></section>`;
}

async function n79Anh() {
  const ws = await n79Tu(), st = n79(), ds = n79HomNay(ws, st), map = Object.fromEntries(ws.map(w => [w.no, w])), thuoc = new Set(st.thuoc);
  const tu = ds.map(no => map[no]).filter(Boolean);
  const W = 1179, H = 2556, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  try { await document.fonts.load('700 80px "Noto Serif SC"'); await document.fonts.load('500 40px "Be Vietnam Pro"'); } catch (e) { }
  const nen = g.createLinearGradient(0, 0, W, H); nen.addColorStop(0, '#4a5f6e'); nen.addColorStop(1, '#1f2c36'); g.fillStyle = nen; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(232,214,170,.28)'; g.lineWidth = 2; g.strokeRect(54, 54, W - 108, H - 108);
  g.textAlign = 'center'; g.fillStyle = 'rgba(232,214,170,.9)'; g.font = '500 34px "Be Vietnam Pro", sans-serif';
  g.fillText(`HSK 7–9 · ${ngayVN(homNay())}`, W / 2, 900);
  const top = 960, h = 168;
  tu.forEach((w, i) => {
    const y = top + i * h, xong = thuoc.has(w.no);
    g.fillStyle = xong ? 'rgba(255,250,238,.04)' : 'rgba(255,250,238,.08)'; g.beginPath(); g.roundRect(110, y, W - 220, h - 20, 24); g.fill();
    g.textAlign = 'left'; g.globalAlpha = xong ? .45 : 1;
    g.fillStyle = '#fbf4e2'; g.font = '700 70px "Noto Serif SC", "Songti SC", serif'; g.fillText(w.w, 150, y + 88);
    const wHz = Math.max(g.measureText(w.w).width, 140);
    g.fillStyle = '#e8d6aa'; g.font = '500 36px "Be Vietnam Pro", sans-serif'; g.fillText(w.py, 150 + wHz + 36, y + 62);
    g.fillStyle = 'rgba(251,244,226,.8)'; g.font = '400 30px "Be Vietnam Pro", sans-serif';
    let vi = w.vi; const toiDa = W - 220 - 80 - wHz - 36; while (vi && g.measureText(vi).width > toiDa) vi = vi.slice(0, -2);
    g.fillText(vi !== w.vi ? vi.replace(/[,;\s]+$/, '') + '…' : vi, 150 + wHz + 36, y + 108);
    if (xong) { g.fillStyle = '#9fc59a'; g.font = '700 40px sans-serif'; g.fillText('✓', W - 170, y + 90); }
    g.globalAlpha = 1;
  });
  g.textAlign = 'center'; g.fillStyle = 'rgba(232,214,170,.7)'; g.font = '700 34px Lora, serif'; g.fillText('GUANGYU HANYU', W / 2, H - 150);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')), file = new File([blob], `anh-nen-hsk79-${homNay()}.png`, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  taiFile(blob, file.name, 'image/png'); toast('Đã tải ảnh nền ✓');
}
HD_THEM.push({ 'n79-anh': () => n79Anh() });
if (typeof ICON !== 'undefined' && !ICON['nen-79']) ICON['nen-79'] = ICON['thoi-quen'] || ICON['flashcard'] || '';
