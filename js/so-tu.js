/* =========================================================
   SỔ TỪ CẦN ÔN CỦA TỪNG HỌC VIÊN (bản 10.0)
   · Từ tự vào sổ khi học viên nộp bài trên web (HSK1 "từ chưa nhớ", HSK2/HSK3 "câu sai"),
     hoặc Thầy tick từ quên của bài (lớp giao tiếp – kiểm tra miệng).
   · Ôn cách quãng: sai → hỏi lại hôm sau; đúng lần 1 → 3 ngày, lần 2 → 7 ngày, đúng 3 lần liên tiếp → thuộc.
   · Danh sách chỉ hiện trên máy Thầy – Thầy hỏi miệng rồi bấm ✓ / ✗, không cần chia sẻ màn hình.
   ========================================================= */
const ST_GIAN = [3, 7];          // khoảng cách sau lần đúng thứ 1, 2
const ST_THUOC = 3;              // đúng 3 lần liên tiếp → thuộc
const TV = { d: null, dang: null };

/* giải mã bộ từ vựng giáo trình (mở bằng mã quản trị) */
async function taiTuVung() {
  if (TV.d) return TV.d;
  if (TV.dang) return TV.dang;
  TV.dang = (async () => {
    const qt = (typeof maQT === 'function' ? maQT() : '');
    if (!qt) return null;
    if (!window.TV_ENC) await new Promise(ok => { const sc = document.createElement('script'); sc.src = 'js/tu-vung.js?v=10.0'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    if (!window.TV_ENC) return null;
    try {
      const raw = Uint8Array.from(atob(window.TV_ENC), c => c.charCodeAt(0));
      const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(qt)), 'AES-GCM', false, ['decrypt']);
      const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, k, raw.slice(12));
      const txt = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
      TV.d = JSON.parse(txt); return TV.d;
    } catch (e) { console.warn('Không mở được bộ từ vựng', e); return null; } finally { TV.dang = null; }
  })();
  return TV.dang;
}
const traTu = hz => (TV.d && TV.d.d && TV.d.d[hz]) || (() => {
  if (!TV.d) return null;
  for (const r of Object.values(TV.d.q || {})) for (const ws of Object.values(r)) { const w = ws.find(x => x[0] === hz); if (w) return [w[1], w[2]]; }
  return null;
})();

const tuCuaHv = id => (S.so_tu || []).filter(t => t.hoc_vien_id === id);
const tuDenHan = id => tuCuaHv(id).filter(t => !t.da_thuoc && (t.han || '') <= homNay());
const tuChuaThuoc = id => tuCuaHv(id).filter(t => !t.da_thuoc);
const coSoTu = () => Array.isArray(S.so_tu) && !(DBX.thieuBang || []).includes('so_tu');

/* thêm 1 từ (trùng thì nhắc lại từ đầu, không tạo dòng mới) */
async function themTu(hvId, tu, py, nghia, nguon) {
  tu = String(tu || '').trim(); if (!hvId || !tu || !coSoTu()) return null;
  if ((!py || !nghia) && TV.d) { const x = traTu(tu); if (x) { py = py || x[0]; nghia = nghia || x[1]; } }
  const cu = tuCuaHv(hvId).find(t => t.tu === tu);
  const mai = congNgay(homNay(), 1);
  if (cu) {
    if (!cu.da_thuoc && cu.buoc === 0 && (cu.han || '') <= mai) return cu;    // đang trong sổ, chưa ôn → giữ nguyên
    return luu('so_tu', { buoc: 0, han: mai, da_thuoc: false, lan_sai: (cu.lan_sai || 0) + 1, py: cu.py || py || null, nghia: cu.nghia || nghia || null }, cu.id);
  }
  return luu('so_tu', { hoc_vien_id: hvId, tu, py: py || null, nghia: nghia || null, nguon: nguon || null, buoc: 0, han: mai, da_thuoc: false, lan_sai: 1 });
}
async function chamTu(id, dung) {
  const t = (S.so_tu || []).find(x => x.id === id); if (!t) return;
  if (!dung) return luu('so_tu', { buoc: 0, han: congNgay(homNay(), 1), lan_sai: (t.lan_sai || 0) + 1 }, id);
  const b = (t.buoc || 0) + 1;
  if (b >= ST_THUOC) return luu('so_tu', { buoc: b, da_thuoc: true }, id);
  return luu('so_tu', { buoc: b, han: congNgay(homNay(), ST_GIAN[b - 1]) }, id);
}

/* ---- Sổ từ của 1 học viên ---- */
function moSoTu(hvId) {
  if (!coSoTu()) return toast('Thầy chạy file SQL số 11 trên Supabase để bật Sổ từ nhé', 'canh');
  const h = S.hoc_vien.find(x => x.id === hvId); if (!h) return;
  taiTuVung();
  const L = (S.lop_hoc_vien.filter(x => x.hoc_vien_id === hvId).map(x => lopTheoId(x.lop_id)).filter(Boolean).find(l => l.dang_hoat_dong !== false)) || null;
  const c = L && typeof capCua === 'function' ? capCua(L) : null;
  const laQ = c && /^q\d$/.test(c.repo || '');
  const noiDung = () => {
    const den = tuDenHan(hvId), chua = tuChuaThuoc(hvId), thuoc = tuCuaHv(hvId).filter(t => t.da_thuoc);
    const dong = t => `<tr><td class="st-hz">${esc(t.tu)}</td><td>${esc(t.py || '')}</td><td class="mo">${esc(t.nghia || '')}</td><td class="nowrap mo nho">${t.da_thuoc ? '✓ thuộc' : (t.han || '') <= homNay() ? '<b>đến hạn</b>' : 'ôn ' + ngayNgan(t.han)} · ${'●'.repeat(t.buoc || 0)}${'○'.repeat(Math.max(0, ST_THUOC - (t.buoc || 0)))}</td><td class="phai"><button class="nut-tron nho" data-st-xoa="${t.id}" title="Xoá">×</button></td></tr>`;
    return `<div class="o-so nho st-so"><div class="o-so-the"><span>Đến hạn ôn</span><b>${den.length}</b></div><div class="o-so-the"><span>Đang nhớ</span><b>${chua.length}</b></div><div class="o-so-the"><span>Đã thuộc</span><b>${thuoc.length}</b></div></div>
      <div class="nhom-nut trai">
        <button class="nut chinh" data-st-hoi ${den.length ? '' : 'disabled'}>🎤 Kiểm tra miệng (${den.length})</button>
        <button class="nut" data-st-anh ${chua.length ? '' : 'disabled'}>🖼 Ảnh nền từ cần ôn</button>
        ${laQ ? `<button class="nut" data-st-bai>＋ Từ quên trong bài…</button>` : ''}
        <button class="nut" data-st-them>＋ Gõ thêm từ</button>
      </div>
      ${chua.length ? `<div class="bang-cuon"><table class="bang gon st-bang"><tbody>${chua.sort((a, b) => (a.han || '').localeCompare(b.han || '')).map(dong).join('')}</tbody></table></div>` : oTrong('Sổ đang trống – từ sẽ tự vào khi học viên nộp bài, hoặc Thầy thêm tay.')}
      ${thuoc.length ? `<details class="st-thuoc"><summary class="mo">Đã thuộc (${thuoc.length})</summary><table class="bang gon"><tbody>${thuoc.map(dong).join('')}</tbody></table></details>` : ''}`;
  };
  const gan = n => {
    const ve2 = () => { n.querySelector('.st-than').innerHTML = noiDung(); gan(n); };
    n.querySelectorAll('[data-st-xoa]').forEach(b => b.onclick = async () => { await xoa('so_tu', Number(b.dataset.stXoa)); ve2(); });
    const q = s => n.querySelector(s);
    if (q('[data-st-hoi]')) q('[data-st-hoi]').onclick = () => kiemTraMieng(hvId, ve2);
    if (q('[data-st-anh]')) q('[data-st-anh]').onclick = () => anhNenTu(hvId);
    if (q('[data-st-them]')) q('[data-st-them]').onclick = () => {
      moHop({ tieuDe: '＋ Thêm từ cho ' + esc(h.ten_goi || h.ho_ten), noiDung: `<p class="mo nho">Mỗi dòng 1 từ: <b>chữ Hán</b> (có thể kèm pinyin, nghĩa – cách nhau bằng dấu | ). Bỏ trống pinyin/nghĩa thì em tự tra nếu có trong giáo trình.</p><textarea name="ds" rows="7" placeholder="身高 | shēngāo | chiều cao&#10;机场"></textarea>`,
        nut: [{ chu: 'Huỷ', bam: () => {} }, { chu: 'Thêm', kieu: 'chinh', bam: async m => {
          await taiTuVung();
          const ds = (docForm(m).ds || '').split('\n').map(s => s.split('|').map(x => x.trim())).filter(x => x[0]);
          for (const [tu, py, ng] of ds) await themTu(hvId, tu, py, ng, 'tự thêm');
          toast(`Đã thêm ${ds.length} từ ✓`); ve2();
        } }] });
    };
    if (q('[data-st-bai]')) q('[data-st-bai]').onclick = async () => {
      const d = await taiTuVung(); if (!d) return toast('Thầy dán mã quản trị ở trang Mã học viên trước nhé', 'canh');
      const bo = d.q[c.repo] || {}, cacBai = Object.keys(bo).map(Number).sort((a, b) => a - b);
      const daHoc = S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai === 'da_day' && b.noi_dung).map(b => (/b(?:ài)?\s*(\d+)/i.exec(b.noi_dung) || [])[1]).filter(Boolean).map(Number);
      const macDinh = daHoc.length ? daHoc[daHoc.length - 1] : cacBai[0];
      const veBai = (m, so) => { m.querySelector('.st-ds-bai').innerHTML = (bo[so] || []).map((w, i) => `<label class="st-chon"><input type="checkbox" name="w_${i}"><b>${esc(w[0])}</b> <span>${esc(w[1])}</span> <small class="mo">${esc(w[2])}</small></label>`).join('') || '<p class="mo">Bài này chưa có bảng từ.</p>'; };
      moHop({ tieuDe: 'Từ quên trong bài · ' + esc(h.ten_goi || h.ho_ten), rong: true,
        noiDung: `<label>Bài <select name="bai">${cacBai.map(b => `<option value="${b}" ${b === macDinh ? 'selected' : ''}>Bài ${b}</option>`).join('')}</select></label><p class="mo nho">Thầy hỏi miệng, tick những từ bạn chưa nhớ → vào sổ, hôm sau hỏi lại.</p><div class="st-ds-bai"></div>`,
        khiMo: m => { const s = m.querySelector('[name=bai]'); veBai(m, Number(s.value)); s.onchange = () => veBai(m, Number(s.value)); },
        nut: [{ chu: 'Huỷ', bam: () => {} }, { chu: 'Đưa vào sổ', kieu: 'chinh', bam: async m => {
          const f = docForm(m), so = Number(f.bai), ws = (bo[so] || []).filter((w, i) => f['w_' + i]);
          for (const w of ws) await themTu(hvId, w[0], w[1], w[2], `${c.repo.toUpperCase()} · Bài ${so}`);
          toast(`Đã đưa ${ws.length} từ vào sổ ✓`); ve2();
        } }] });
    };
  };
  moHop({ tieuDe: '📒 Sổ từ · ' + esc(h.ten_goi || h.ho_ten), rong: true, noiDung: `<div class="st-than">${noiDung()}</div>`, khiMo: gan, nut: [{ chu: 'Đóng', bam: () => { ve(); } }] });
}

/* kiểm tra miệng: hiện nghĩa → học viên nói → Thầy bấm hiện đáp án → ✓/✗ */
function kiemTraMieng(hvId, xong) {
  const ds = tuDenHan(hvId).sort(() => Math.random() - .5); if (!ds.length) return;
  let i = 0, dung = 0;
  const h = S.hoc_vien.find(x => x.id === hvId);
  moHop({ tieuDe: '🎤 Kiểm tra miệng · ' + esc(h.ten_goi || h.ho_ten), noiDung: '<div class="st-hoi"></div>', khiMo: m => {
    const o = m.querySelector('.st-hoi');
    const ve1 = () => {
      if (i >= ds.length) { o.innerHTML = `<div class="st-xong"><b>${dung}/${ds.length}</b><p>từ trả lời đúng</p><p class="mo nho">Từ sai sẽ hỏi lại vào buổi sau.</p></div>`; return; }
      const t = ds[i];
      o.innerHTML = `<p class="mo nho">${i + 1}/${ds.length} · Hỏi: “… nói tiếng Trung là gì?”</p><div class="st-nghia">${esc(t.nghia || '(chưa có nghĩa)')}</div>
        <div class="st-dap an"><div class="st-hz to">${esc(t.tu)}</div><div class="st-py">${esc(t.py || '')}</div></div>
        <div class="nhom-nut giua"><button class="nut" data-k="hien">Hiện đáp án</button><button class="nut do" data-k="sai">✗ Chưa nhớ</button><button class="nut chinh" data-k="dung">✓ Nhớ rồi</button></div>`;
      o.querySelector('[data-k=hien]').onclick = () => o.querySelector('.st-dap').classList.remove('an');
      o.querySelector('[data-k=sai]').onclick = async () => { await chamTu(t.id, false); i++; ve1(); };
      o.querySelector('[data-k=dung]').onclick = async () => { await chamTu(t.id, true); dung++; i++; ve1(); };
    };
    ve1();
  }, nut: [{ chu: 'Xong', kieu: 'chinh', bam: () => { if (xong) setTimeout(xong, 0); } }] });
}

/* ảnh nền iPhone (1179×2556) các từ đang cần ôn – gửi học viên qua Zalo */
async function anhNenTu(hvId) {
  const h = S.hoc_vien.find(x => x.id === hvId);
  const ds = tuChuaThuoc(hvId).sort((a, b) => (b.lan_sai || 0) - (a.lan_sai || 0) || (a.han || '').localeCompare(b.han || '')).slice(0, 8);
  const W = 1179, H = 2556, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  try { await document.fonts.load('700 80px "Noto Serif SC"'); await document.fonts.load('600 40px "Be Vietnam Pro"'); await document.fonts.load('700 60px Lora'); } catch (e) { }
  const nen = g.createLinearGradient(0, 0, 0, H); nen.addColorStop(0, '#3f5566'); nen.addColorStop(1, '#22313d');
  g.fillStyle = nen; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(232,214,170,.35)'; g.lineWidth = 3; g.strokeRect(60, 60, W - 120, H - 120); g.strokeRect(78, 78, W - 156, H - 156);
  g.textAlign = 'center'; g.fillStyle = '#e8d6aa';
  g.font = '600 40px "Be Vietnam Pro", sans-serif'; g.fillText('TỪ CẦN ÔN · ' + (h.ten_goi || h.ho_ten || '').toUpperCase(), W / 2, 880);
  g.fillStyle = 'rgba(232,214,170,.5)'; g.fillRect(W / 2 - 90, 910, 180, 3);
  const top = 990, buoc = Math.min(180, (H - 260 - top) / Math.max(ds.length, 1));
  ds.forEach((t, i) => {
    const y = top + i * buoc;
    g.fillStyle = 'rgba(255,250,238,.07)'; g.beginPath(); g.roundRect(130, y, W - 260, buoc - 22, 26); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#fbf4e2'; g.font = '700 74px "Noto Serif SC", "Songti SC", serif'; g.fillText(t.tu, 175, y + 92);
    const wHz = g.measureText(t.tu).width;
    g.fillStyle = '#e8d6aa'; g.font = '500 40px "Be Vietnam Pro", sans-serif'; g.fillText(t.py || '', 175 + wHz + 34, y + 70);
    g.fillStyle = 'rgba(251,244,226,.82)'; g.font = '400 34px "Be Vietnam Pro", sans-serif';
    let ng = t.nghia || ''; while (ng && g.measureText(ng).width > W - 260 - 90 - wHz - 34) ng = ng.slice(0, -2);
    g.fillText(ng !== (t.nghia || '') ? ng + '…' : ng, 175 + wHz + 34, y + 118);
  });
  g.textAlign = 'center'; g.fillStyle = 'rgba(232,214,170,.75)'; g.font = '700 38px Lora, serif'; g.fillText('GUANGYU HANYU', W / 2, H - 170);
  g.font = '400 28px "Be Vietnam Pro", sans-serif'; g.fillText('Mỗi lần mở khoá đọc to 1 lượt nhé', W / 2, H - 120);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const ten = `Tu-can-on-${(h.ten_goi || 'hv').replace(/\s+/g, '-')}.png`;
  const file = new File([blob], ten, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* thẻ "Từ cả lớp hay sai tuần này" ở trang lớp */
function theTuLop(L) {
  if (!coSoTu()) return '';
  const hv = hvCuaLop(L.id), ids = new Set(hv.map(h => h.id)), tuan = congNgay(homNay(), -7);
  const ds = (S.so_tu || []).filter(t => ids.has(t.hoc_vien_id) && !t.da_thuoc);
  if (!ds.length) return `<section class="the-giay"><div class="dau-muc"><h2>📒 Sổ từ cần ôn</h2></div><p class="mo nho">Chưa có từ nào. Từ sẽ tự vào khi học viên nộp bài, hoặc Thầy thêm ở tab Học viên → 📒.</p></section>`;
  const dem = {};
  ds.filter(t => (t.created_at || '').slice(0, 10) >= tuan || (t.han || '') <= congNgay(homNay(), 1)).forEach(t => { (dem[t.tu] = dem[t.tu] || { t, n: 0, ai: [] }); dem[t.tu].n++; dem[t.tu].ai.push((hv.find(h => h.id === t.hoc_vien_id) || {}).ten_goi || ''); });
  const top = Object.values(dem).sort((a, b) => b.n - a.n).slice(0, 10);
  return `<section class="the-giay"><div class="dau-muc"><h2>📒 Từ cả lớp hay quên tuần này</h2></div>
    ${top.length ? `<div class="st-lop">${top.map(x => `<span class="st-the" title="${esc(x.ai.join(', '))}"><b>${esc(x.t.tu)}</b> <small>${esc(x.t.py || '')}</small>${x.n > 1 ? ` <em>×${x.n}</em>` : ''}</span>`).join('')}</div>` : '<p class="mo nho">Tuần này chưa có từ mới quên.</p>'}
    <p class="mo nho">${hv.map(h => { const n = tuDenHan(h.id).length; return `<button class="lien-ket" data-act="so-tu" data-hv="${h.id}">${esc(h.ten_goi || h.ho_ten)}</button>${n ? ` (${n} đến hạn)` : ''}`; }).join(' · ')}</p></section>`;
}

HD_THEM.push({ 'so-tu': el => moSoTu(Number(el.dataset.hv)) });

/* ---- Trang "Sổ từ": mọi học viên đang học, ai đến hạn ôn lên đầu ---- */
function vSoTu() {
  if (typeof donSoTuNham === 'function' && !vSoTu.da) { vSoTu.da = true; donSoTuNham().then(n => { if (n) { toast(`Đã gỡ ${n} từ vào nhầm sổ ✓`); ve(); } }); }
  if (!coSoTu()) return `<header class="dau-trang gon"><div><p class="mat-tren">Từ học viên hay quên · 生词本</p><h1>Sổ từ</h1></div></header>
    <section class="the-giay"><p class="canh-bao">Thầy chạy file SQL số 11 trên Supabase để bật Sổ từ nhé.</p></section>`;
  const ds = [];
  S.lop.filter(L => L.dang_hoat_dong !== false).forEach(L => hvCuaLop(L.id).forEach(h => { if (!ds.some(x => x.h.id === h.id)) ds.push({ h, L }); }));
  S.hoc_vien.forEach(h => { if (!ds.some(x => x.h.id === h.id) && tuChuaThuoc(h.id).length) ds.push({ h, L: null }); });
  ds.forEach(x => { x.den = tuDenHan(x.h.id).length; x.chua = tuChuaThuoc(x.h.id).length; x.thuoc = tuCuaHv(x.h.id).length - x.chua; });
  ds.sort((a, b) => b.den - a.den || b.chua - a.chua || (a.h.ten_goi || a.h.ho_ten || '').localeCompare(b.h.ten_goi || b.h.ho_ten || '', 'vi'));
  const tong = ds.reduce((t, x) => t + x.den, 0);
  return `<header class="dau-trang gon"><div><p class="mat-tren">Từ học viên hay quên · 生词本</p><h1>Sổ từ ${tong ? `<span class="dem-nho">${tong}</span>` : ''}</h1></div></header>
  <section class="the-giay">
    <p class="mo nho">Từ tự vào sổ khi học viên nộp bài sai/quên trên web, hoặc Thầy thêm khi kiểm tra miệng. Đến hạn thì hỏi lại: sai → hỏi lại hôm sau, đúng 3 lần liên tiếp → thuộc.</p>
    ${ds.length ? `<div class="bang-cuon"><table class="bang gon"><thead><tr><th>Học viên</th><th>Lớp</th><th class="phai">Đến hạn</th><th class="phai">Đang nhớ</th><th class="phai">Đã thuộc</th><th></th></tr></thead><tbody>
    ${ds.map(x => `<tr><td><b>${esc(x.h.ten_goi || x.h.ho_ten)}</b></td><td class="mo">${x.L ? (typeof chamMau === 'function' ? chamMau(x.L) : '') + esc(typeof tenLopIn === 'function' ? tenLopIn(x.L) : x.L.ten) : ''}</td>
      <td class="phai">${x.den ? `<b class="do-chu">${x.den}</b>` : '0'}</td><td class="phai">${x.chua}</td><td class="phai">${x.thuoc}</td>
      <td class="phai"><button class="nut nho ${x.den ? 'chinh' : ''}" data-act="so-tu" data-hv="${x.h.id}">📒 Mở sổ</button></td></tr>`).join('')}
    </tbody></table></div>` : oTrong('Chưa có học viên nào đang học.')}
  </section>`;
}
