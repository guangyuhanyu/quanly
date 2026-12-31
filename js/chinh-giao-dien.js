/* =========================================================
   CHỈNH GIAO DIỆN TRANG CHỦ (31/12/2026)
   Mở trang chủ thật trong khung (cùng tên miền) ở chế độ ?chinh=1; Thầy kéo, phóng, xoay, ẩn, đổi lớp, thay ảnh.
   Bấm Lưu → cai_dat 'trang_chu'.bo_cuc = { mùa: { may|dt: { món: {x,y,s,r,o,l,an,img,cd,tg,mg,lap,giu,z} } } }.
   Trang chủ chỉ đọc bo_cuc (tai-nguyen/js/gy-bo-cuc.js); khung chỉnh: tai-nguyen/js/gy-chinh.js.
   ========================================================= */
/* [mã, tên, thời gian tự hiện, mùa nền] */
const GDC_MUA = [['xuan', '🌸 Xuân', 'Tháng 1 – 3'], ['ha', '🍃 Hè', 'Tháng 4 – 7'], ['thu', '🍁 Thu', 'Tháng 8 – 9'], ['dong', '❄️ Đông', 'Tháng 10 – 12'],
  ['tet', '🧧 Tết', '23 tháng Chạp – mùng 10 Giêng'], ['nguyen', '🏮 Nguyên Tiêu', 'Mùng 11 – 16 tháng Giêng'], ['doan', '🎋 Đoan Ngọ', '7 ngày trước 5/5 âm – hết hôm sau'], ['trung', '🌕 Trung thu', '7 ngày trước 15/8 âm – hết hôm sau'], ['noel', '🎄 Noel', '20 – 28/12']];
const GDC = { goc: '', nhap: null, anh: {} };
const gdcCo = (b, k) => ['may', 'dt'].reduce((s, d) => s + Object.keys(((b || {})[k] || {})[d] || {}).length, 0);
function gdcGon(b) { const r = {}; Object.keys(b || {}).forEach(m => ['may', 'dt'].forEach(d => { const o = (b[m] || {})[d] || {}; Object.keys(o).forEach(k => { const x = {}; Object.keys(o[k] || {}).forEach(t => { if (o[k][t] != null && !((t === 'x' || t === 'y' || t === 'r' || t === 'z') && !o[k][t])) x[t] = o[k][t]; }); if (Object.keys(x).length) ((r[m] = r[m] || {})[d] = r[m][d] || {})[k] = x; }); })); return r; }
/* ảnh Thầy thay: tải lên kho, trong cài đặt chỉ giữ link */
async function gdcAnh(b) {
  for (const m of Object.keys(b)) for (const d of Object.keys(b[m])) for (const k of Object.keys(b[m][d])) {
    const x = b[m][d][k]; if (!/^data:/.test(x.img || '')) continue; if (GDC.anh[x.img]) { x.img = GDC.anh[x.img]; continue; }
    if (!coSupa()) throw new Error('Cần đăng nhập Supabase để tải ảnh lên');
    const f = await (await fetch(x.img)).blob(), p = `trang-chu/bc-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${f.type.split('/')[1]}`, { error } = await DBX.sb.storage.from('tai-lieu').upload(p, f, { contentType: f.type }); if (error) throw error;
    x.img = GDC.anh[x.img] = DBX.sb.storage.from('tai-lieu').getPublicUrl(p).data.publicUrl;
  } return b;
}
function gdcMo(mua) {
  if (document.getElementById('gd-khung')) return; const rong = innerWidth >= 900;
  GDC.goc = JSON.stringify(gdcGon(tcCfg().bo_cuc || {})); GDC.nhap = null;
  const k = document.createElement('div'); k.id = 'gd-khung'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Chỉnh giao diện trang chủ');
  k.innerHTML = `<div class="gd-dau"><b>Chỉnh giao diện trang chủ</b>${rong ? '<span class="gd-may"><button data-gd-may="may" aria-pressed="true">Bản máy tính</button><button data-gd-may="dt" aria-pressed="false">Bản điện thoại</button></span>' : '<small>Bản điện thoại</small>'}<button class="gd-dong">Đóng</button></div><div class="gd-than"><p class="gd-cho">Đang mở trang chủ…</p><iframe title="Trang chủ" src="${TC_URL}?chinh=1&mua=${mua}&k=${Date.now().toString(36)}"></iframe></div>
    <style>#gd-khung{position:fixed;inset:0;z-index:88;background:#2C3C42;display:flex;flex-direction:column}.gd-dau{display:flex;align-items:center;gap:12px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px;color:#fff;font:600 14px 'Be Vietnam Pro',sans-serif}.gd-dau b{font:700 16px Lora,serif;margin-right:auto}.gd-dau small{opacity:.8}.gd-dau button{font:600 13.5px 'Be Vietnam Pro',sans-serif;min-height:38px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;border-radius:99px;padding:0 14px;cursor:pointer}.gd-may{display:inline-flex;gap:6px}.gd-may button[aria-pressed=true]{background:#F9F3E3;color:#23363D}.gd-than{flex:1;min-height:0;position:relative;display:flex;justify-content:center;align-items:center}.gd-than iframe{border:0;width:100%;height:100%;background:#EDE5D0;position:relative}.gd-than.dt iframe{width:390px;height:min(100%,844px);border-radius:18px}.gd-cho{position:absolute;color:#fff}body.gd-mo{overflow:hidden}body.gd-mo .hop-nen{z-index:95}body.gd-mo #toasts{z-index:96}@media(max-width:899px){.gd-dau b{font-size:14.5px}}</style>`;
  document.body.appendChild(k); document.body.classList.add('gd-mo');
  const kh = k.querySelector('iframe'), dang = () => { try { return JSON.stringify(gdcGon(kh.contentWindow.gyChinh.BC())); } catch (e) { return GDC.goc; } };
  const dong = async () => { if (dang() !== GDC.goc && !(await hoi('Thầy có chỗ chỉnh chưa lưu. Đóng luôn và bỏ phần đó?', 'Bỏ, đóng lại', 'nguy'))) return; k.remove(); document.body.classList.remove('gd-mo'); window.gyBoCucCau = null; ve(); };
  window.gyBoCucCau = {
    doc: () => tcCfg().bo_cuc || {}, mua: GDC_MUA.map(m => [m[0], m[1]]), dong,
    luu: async (d, xong) => { try { const tho = JSON.parse(JSON.stringify(d)), s = JSON.stringify(gdcGon(tho)), b = await gdcAnh(gdcGon(tho)), c = tcCfg(); if (Object.keys(b).length) c.bo_cuc = b; else delete c.bo_cuc; await tcLuu(c); GDC.goc = s; xong(1); } catch (e) { xong(0); baoLoi(e); } },
  };
  k.querySelector('.gd-dong').onclick = dong;
  k.querySelectorAll('[data-gd-may]').forEach(b => b.onclick = () => { k.querySelector('.gd-than').classList.toggle('dt', b.dataset.gdMay === 'dt'); k.querySelectorAll('[data-gd-may]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
}
HD_THEM.push({ 'gd-mo': el => gdcMo(el.dataset.v || 'xuan') });
