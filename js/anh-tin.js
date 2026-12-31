/* =========================================================
   ẢNH MINH HOẠ BÀI TIN (31/12/2026) – đọc bài Thầy đang soạn, tự tóm ý rồi vẽ ảnh cùng kiểu
   các ảnh đã làm (HSK cũ/mới, ưu đãi, voucher…). Vẽ ngay trên máy bằng canvas, không gọi AI.
   Mỗi dòng ý:  # Tên mục   ·   - ý nhỏ   ·   a | b | c (bảng, dòng đầu là tiêu đề)   ·   ! câu nhấn cuối ảnh
   **chữ** = tô đậm đỏ
   ========================================================= */
const AT_HAN = { 'Tin HSK': '汉语水平考试', 'Lịch thi': '考试安排', 'Kinh nghiệm thi': '考试经验', 'Mẹo học': '学习方法', 'Ngữ pháp': '语法', 'Từ vựng': '词汇', 'Chữ Hán': '汉字', 'Văn hoá': '中国文化', 'Du học': '留学中国', 'Tuyển sinh': '招生信息' };
const AT_MAU = {
  dem: { ten: 'Xanh đêm', toi: 1, nen: ['#2E4B73', '#1E3354', '#18294A'], may: '#C9A227', td: '#FBF4E2', phu: '#C9D3DF', eb: '#E7C46A', the: '#F9F3E3', vien: '#CDB46A', muc: '#5E1F0B', nhan: '#B3261E', khoi: '#425961', dau: '#26406B' },
  xam: { ten: 'Xám xanh', toi: 1, nen: ['#54707A', '#425961', '#354950'], may: '#CDC57A', td: '#FFFFFF', phu: '#DCE4E4', eb: '#CDC57A', the: '#F9F3E3', vien: '#D6C997', muc: '#5E1F0B', nhan: '#CF3D2F', khoi: '#425961', dau: '#425961' },
  tim: { ten: 'Tím nhạt', nen: ['#F1EBF5', '#E9DEF0', '#E3D6EC'], may: '#A5554B', td: '#3E2E4C', phu: '#6C6077', eb: '#B3261E', the: '#FFFEFA', vien: '#DCCFE4', muc: '#4A3956', nhan: '#A8261E', khoi: '#4A3956', dau: '#4A3956' },
  ngoc: { ten: 'Xanh ngọc', nen: ['#E9F2EC', '#DCEBE2', '#CFE3D8'], may: '#A5554B', td: '#1F4F3D', phu: '#55706A', eb: '#B3261E', the: '#FFFEFA', vien: '#BBD6C7', muc: '#1F4F3D', nhan: '#A8261E', khoi: '#2E5B4F', dau: '#2E5B4F' },
  kem: { ten: 'Kem', nen: ['#FBF6E9', '#F6EFDB', '#EFE5C8'], may: '#B08D3C', td: '#5E1F0B', phu: '#5D6F73', eb: '#CF3D2F', the: '#FFFEFA', vien: '#D6C997', muc: '#5E1F0B', nhan: '#CF3D2F', khoi: '#425961', dau: '#425961' },
  hong: { ten: 'Hồng đào', nen: ['#FDF1F1', '#FBE4E6', '#F6D5DA'], may: '#B4636B', td: '#7A2436', phu: '#7D6067', eb: '#B3261E', the: '#FFFEFA', vien: '#EBC3C9', muc: '#7A2436', nhan: '#B3261E', khoi: '#8E3B4C', dau: '#8E3B4C' },
};
/* hoạ tiết có sẵn trên trang chủ: [tên, file, cạnh rộng, vị trí] */
const AT_HOA = { khong: ['Chỉ mây'], ca: ['Cá chép', 'bt-ca.webp', 172, 'duoi'], dao: ['Cành đào', '47e718aaf6.webp', 272, 'tren'], truc: ['Cành trúc', 'dn-canh-truc.webp', 272, 'tren'], que: ['Cành quế', 'tt-que.webp', 272, 'tren'], phong: ['Lá phong', '0e23fb7298.webp', 250, 'tren'], thong: ['Cành thông', '5c5a406d99.webp', 272, 'tren'], den: ['Lồng đèn', 'tt-den1.webp', 120, 'den'] };
const atGon = t => String(t || '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
/* chữ của một thẻ, giữ phần đậm bằng ** ** */
function atChu(el) {
  let r = ''; (function di(n) { n.childNodes.forEach(c => { if (c.nodeType === 3) r += c.nodeValue; else if (/^(B|STRONG)$/.test(c.tagName) || (c.style && /bold|[67]00/.test(c.style.fontWeight))) { const t = c.textContent.trim(); if (t) r += (/\s$/.test(r) || !r ? '' : ' ').replace(/ /, /^\s/.test(c.textContent) ? ' ' : '') + '**' + t + '**' + (/\s$/.test(c.textContent) ? ' ' : ''); } else if (c.tagName === 'BR') r += ' '; else if (c.tagName !== 'IMG') di(c); }); })(el);
  return atGon(r);
}
function atNgan(t, dai) {
  if (t.replace(/\*\*/g, '').length <= dai) return t.replace(/[.;]$/, '');
  let c = (t.match(/^.{25,}?[.!?;](?=\s|$)/) || [t])[0].replace(/[.;]$/, '');
  if (c.replace(/\*\*/g, '').length > dai) { c = c.slice(0, dai + 1).replace(/\s+\S*$/, '').replace(/[,:;–-]+$/, ''); if ((c.match(/\*\*/g) || []).length % 2) c += '**'; c += '…'; }
  return c;
}
/* đọc bài đang soạn → các dòng ý */
function atTomY(goc) {
  const muc = [], cuoi = []; let bang = null, dang = null; const tach = t => { const m = t.match(/^\*\*(.{2,60}?):?\*\*\s*:?\s*(.*)$/); return m && (m[2] ? /:\*\*|\*\*\s*:/.test(t) : 1) ? [m[1].replace(/:$/, ''), m[2]] : null; };
  const them = (ten, y) => { dang = { ten: atGon(ten.replace(/\*\*/g, '')).replace(/^\d+[.)]\s*/, '').replace(/[:.]$/, ''), y: y ? [atNgan(y, 90)] : [] }; muc.push(dang); };
  const dong = (t, ds) => { if (!t) return; const h = tach(t); if (h && (!h[1] || !dang || dang.tu)) { if (/^(lời khuyên|lưu ý|nên chọn|ghi nhớ|nhớ)/i.test(h[0]) && h[1]) { cuoi.push('**' + h[0] + ':** ' + atNgan(h[1], 120)); return; } them(h[0], h[1]); if (h[1]) dang.tu = 1; return; } if (h && /^(lời khuyên|lưu ý|nên chọn)/i.test(h[0])) { cuoi.push(atNgan(t, 130)); return; } if (dang && !dang.tu) { if (dang.y.length < 4) dang.y.push(atNgan(t, 90)); } else if (ds) { dang = { ten: '', y: [atNgan(t, 90)], tu: 1 }; muc.push(dang); } };
  const khoi = el => { [].forEach.call(el.childNodes, c => {
    if (c.nodeType === 3) { const t = atGon(c.nodeValue); if (t) dong(t.replace(/^[-•]\s*/, ''), /^[-•]/.test(t)); return; } if (c.nodeType !== 1 || c.tagName === 'IMG' || c.tagName === 'BR') return;
    if (/^H\d$/.test(c.tagName)) { const t = atChu(c); if (t) them(t); return; }
    if (/^(UL|OL)$/.test(c.tagName)) { [].forEach.call(c.children, li => dong(atChu(li), 1)); return; }
    if (c.tagName === 'TABLE') { if (!bang) bang = [].map.call(c.querySelectorAll('tr'), tr => [].map.call(tr.children, x => atChu(x))).filter(r => r.length > 1).slice(0, 10); return; }
    if (c.querySelector('p,div,ul,ol,h1,h2,h3,h4,table')) return khoi(c);
    const t = atChu(c), g = t.replace(/^[-•]\s*/, ''); dong(g, g !== t);
  }); }; khoi(goc);
  const l = []; if (bang && bang.length > 2) bang.forEach(r => l.push(r.join(' | ')));
  else { const ds = muc.filter(m => m.ten || m.y.length).slice(0, 7), nhieu = ds.length < 4 ? 4 : ds.length < 6 ? 3 : 2, hoa = t => t.replace(/^(\*\*)?(\p{Ll})/u, (x, a, b) => (a || '') + b.toUpperCase()); ds.forEach(m => { if (m.ten) l.push('# ' + m.ten); m.y.slice(0, nhieu).forEach(y => l.push((m.ten ? '- ' : '# ') + hoa(y))); }); }
  if (cuoi[0]) l.push('! ' + cuoi[0]); return l.join('\n');
}
function atDoc(v) {
  const o = { muc: [], bang: [], cuoi: '' }; String(v || '').split('\n').forEach(d => {
    d = d.trim(); if (!d) return; if (d[0] === '!') { o.cuoi = d.slice(1).trim(); return; } if (d[0] === '#') { o.muc.push({ ten: d.replace(/^#+\s*/, ''), y: [] }); return; }
    if (/\s\|\s/.test(d)) { o.bang.push(d.split('|').map(x => x.trim())); return; } const y = d.replace(/^[-•]\s*/, ''); if (!o.muc.length) o.muc.push({ ten: y, y: [] }); else o.muc[o.muc.length - 1].y.push(y);
  }); return o;
}
const AT_KHO = {}; function atAnh(u) { return AT_KHO[u] || (AT_KHO[u] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { delete AT_KHO[u]; res(null); }; i.src = u; })); }
const AT_L = 'Lora,"Noto Serif SC","Songti SC",serif', AT_B = '"Be Vietnam Pro","Noto Serif SC","Songti SC",sans-serif';
async function atVe(o, zoom) {
  const W = 1080, M = AT_MAU[o.mau] || AT_MAU.dem, D = atDoc(o.y), H = AT_HOA[o.hoa] || AT_HOA.khong, tat = [o.eb, o.tieu, o.phu, o.y, o.chan].join(' ');
  await Promise.all(['700 60px Lora', '600 26px "Be Vietnam Pro"', '400 26px "Be Vietnam Pro"', '700 26px "Be Vietnam Pro"', '700 26px "Noto Serif SC"'].map(f => document.fonts.load(f, tat + ' 0123456789').catch(() => { })));
  const [m1, m2, song, logo, hoa] = await Promise.all(['anh-tin/may1.png', 'anh-tin/may2.png', 'anh-tin/song.png', M.toi ? 'anh-tin/logo-toi.png' : 'anh-tin/logo-sang.png', H[1] ? TC_URL + 'tai-nguyen/anh/' + H[1] : ''].map(u => u ? atAnh(u) : null));
  const cv = document.createElement('canvas'); let c = cv.getContext('2d');
  /* chữ nhiều kiểu trong một dòng: tách từ (chữ Hán tách từng chữ), tự xuống dòng */
  const tach = (t, thuong, dam) => { const r = []; String(t).split(/(\*\*.+?\*\*)/).forEach(p => { if (!p) return; const b = /^\*\*.+\*\*$/.test(p), s = b ? p.slice(2, -2) : p; (s.match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]|[^\s\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+|\s+/g) || []).forEach(w => r.push([w, b ? dam : thuong])); }); return r; };
  const cat = (t, rong, thuong, dam) => { const ds = [[]]; let x = 0; tach(t, thuong, dam || thuong).forEach(([w, k]) => { c.font = k.f; const g = c.measureText(w).width; if (x + g > rong && x && !/^[，。、；：！？）》”,.;:!?)]/.test(w)) { ds.push([]); x = 0; if (/^\s+$/.test(w)) return; } if (!x && /^\s+$/.test(w)) return; ds[ds.length - 1].push([w, k, g]); x += g; }); return ds.filter(l => l.length); };
  const canDeu = (t, rong, k) => { let ds = cat(t, rong, k); if (ds.length < 2) return ds; const n = ds.length; let lo = rong * .4, hi = rong; for (let i = 0; i < 9; i++) { const g = (lo + hi) / 2; if (cat(t, g, k).length > n) lo = g; else hi = g; } return cat(t, hi, k); };
  const viet = (ds, x, y, cao, giua) => { ds.forEach((l, i) => { let q = x; if (giua) { let w = 0; l.forEach((a, j) => { if (j < l.length - 1 || !/^\s+$/.test(a[0])) w += a[2]; }); q = x - w / 2; } l.forEach(([w, k, g]) => { c.font = k.f; c.fillStyle = k.m; c.fillText(w, q, y + i * cao); q += g; }); }); return ds.length * cao; };
  const to = (im, mau, x, y, w, h, dam) => { const t = document.createElement('canvas'); t.width = Math.ceil(w * 2); t.height = Math.ceil(h * 2); const g = t.getContext('2d'); g.drawImage(im, 0, 0, t.width, t.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = mau; g.fillRect(0, 0, t.width, t.height); c.globalAlpha = dam; c.drawImage(t, x, y, w, h); c.globalAlpha = 1; };
  const tron = (x, y, w, h, r) => { c.beginPath(); if (typeof r === 'number') r = [r, r, r, r]; c.moveTo(x + r[0], y); c.arcTo(x + w, y, x + w, y + h, r[1]); c.arcTo(x + w, y + h, x, y + h, r[2]); c.arcTo(x, y + h, x, y, r[3]); c.arcTo(x, y, x + w, y, r[0]); c.closePath(); };
  const K = (f, m) => ({ f, m }), chu = K('400 25px ' + AT_B, '#4A5A5E'), dam = K('600 25px ' + AT_B, M.nhan);
  const than = ve => {   /* ve=0: chỉ đo chiều cao */
    c.textBaseline = 'alphabetic'; let y = 86; const tren = H[3] === 'tren' || H[3] === 'den', rongTd = tren ? 560 : 760;
    if (ve) { const cu = c.letterSpacing; c.font = '600 21px ' + AT_B; c.fillStyle = M.eb; const eb = (o.eb || '').toUpperCase(); if ('letterSpacing' in c) c.letterSpacing = '3px'; c.textAlign = 'center'; c.fillText(eb, W / 2, y, 700); c.textAlign = 'left'; if ('letterSpacing' in c) c.letterSpacing = cu || '0px'; }
    y += 66; const dai = (o.tieu || '').length, ct = dai > 60 ? 46 : dai > 38 ? 52 : 60, td = canDeu(o.tieu || ' ', rongTd, K('700 ' + ct + 'px ' + AT_L, M.td)); if (ve) viet(td, W / 2, y, ct * 1.2, 1); y += (td.length - 1) * ct * 1.2;
    if (o.phu) { y += 50; const p = canDeu(o.phu, tren ? 580 : 800, K('400 25px ' + AT_B, M.phu)); if (ve) viet(p, W / 2, y, 36, 1); y += (p.length - 1) * 36; }
    y += 52; const X = 56, R = W - X * 2;
    if (D.bang.length > 1) {
      const cot = Math.max(...D.bang.map(r => r.length)), tl = cot === 2 ? [.34, .66] : cot === 3 ? [.26, .37, .37] : Array(cot).fill(1 / cot), cs = cot > 3 ? 22 : 24, rs = D.bang.map((r, i) => { const o2 = tl.map((t, j) => cat(r[j] || '–', R * t - 44, i ? j ? K((j === cot - 1 ? '600 ' : '400 ') + cs + 'px ' + AT_B, j === cot - 1 ? '#23201A' : '#5D6F73') : K('600 ' + cs + 'px ' + AT_B, M.muc) : K('700 ' + (cs + 3) + 'px ' + AT_L, j === cot - 1 ? '#FFFFFF' : M.muc), K('700 ' + cs + 'px ' + AT_B, i ? M.nhan : j === cot - 1 ? '#FFFFFF' : M.muc))); return { o: o2, h: Math.max(...o2.map(x => x.length)) * (cs + 10) + (i ? 34 : 40) }; });
      const cao = rs.reduce((s, r) => s + r.h, 0);
      if (ve) { c.save(); c.shadowColor = 'rgba(20,30,40,.18)'; c.shadowBlur = 26 * zoom; c.shadowOffsetY = 8 * zoom; tron(X, y, R, cao, 22); c.fillStyle = M.the; c.fill(); c.restore(); c.save(); tron(X, y, R, cao, 22); c.clip(); c.fillStyle = '#EFE3C4'; c.fillRect(X, y, R, rs[0].h); c.fillStyle = M.dau; c.fillRect(X + R * (1 - tl[cot - 1]), y, R * tl[cot - 1] + 1, rs[0].h); let q = y; rs.forEach((r, i) => { let x = X; if (i > 1) { c.fillStyle = 'rgba(174,165,107,.38)'; c.fillRect(X, q, R, 1.5); } r.o.forEach((l, j) => { const hh = l.length * (cs + 10); viet(l, x + 24, q + (r.h - hh) / 2 + cs + 1, cs + 10); x += R * tl[j]; }); q += r.h; }); c.restore(); tron(X, y, R, cao, 22); c.strokeStyle = M.vien; c.lineWidth = 2; c.stroke(); }
      y += cao;
    } else if (D.muc.length) {
      const nh = D.muc.every(m => !m.y.length), rs = D.muc.map(m => { const t = m.ten.split('|'), vien = t[1] && t[1].trim(); c.font = '700 28px ' + AT_L; const rv = vien ? c.measureText(vien).width + 44 : 0, rr = R - 134 - (rv ? rv + 24 : 0), a = nh ? cat(t[0].trim(), rr, K('400 26px ' + AT_B, '#2E3B3F'), dam) : cat(t[0].trim().replace(/\*\*/g, ''), rr, K('700 30px ' + AT_L, M.muc)), b = m.y.map(l => cat(l, rr - (m.y.length > 1 ? 32 : 0), chu, dam)), hn = nh ? 37 : 40; return { a, b, vien, rv, hn, h: Math.max(nh ? 92 : 108, 50 + a.length * hn + b.reduce((s, l) => s + l.length * 36 + 6, 0) + (b.length ? 4 : 0)) }; }), cao = rs.reduce((s, r) => s + r.h, 0);
      if (ve) { c.save(); c.shadowColor = 'rgba(20,30,40,.18)'; c.shadowBlur = 26 * zoom; c.shadowOffsetY = 8 * zoom; tron(X, y, R, cao, 22); c.fillStyle = M.the; c.fill(); c.restore(); let q = y; rs.forEach((r, i) => {
        if (i) { c.fillStyle = 'rgba(174,165,107,.42)'; c.fillRect(X + 2, q, R - 4, 1.5); } const cd = nh ? 50 : 58, kx = X + 34, ky = q + (r.h - (r.a.length * r.hn + r.b.reduce((s, l) => s + l.length * 36 + 6, 0) + (r.b.length ? 4 : 0))) / 2, oy = r.b.length && r.h > 150 ? ky : q + (r.h - cd) / 2; tron(kx, oy, cd, cd, 13); c.fillStyle = M.khoi; c.fill(); tron(kx + 4, oy + 4, cd - 8, cd - 8, 10); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.stroke(); c.font = '700 ' + (nh ? 25 : 29) + 'px Lora,serif'; c.fillStyle = '#F6E3A8'; c.textAlign = 'center'; c.fillText(i + 1, kx + cd / 2, oy + cd / 2 + 10); c.textAlign = 'left';
        let z = ky + r.hn - 10; z += viet(r.a, X + 116, z, r.hn); if (r.b.length) z += 2; r.b.forEach(l => { const g = r.b.length > 1; if (g) { c.beginPath(); c.arc(X + 126, z - 9, 4.5, 0, 7); c.fillStyle = M.nhan; c.fill(); } viet(l, X + 116 + (g ? 32 : 0), z, 36); z += l.length * 36 + 6; });
        if (r.vien) { const vx = X + R - 28 - r.rv, vy = q + r.h / 2 - 30; tron(vx, vy, r.rv, 60, 30); c.fillStyle = '#FBEADF'; c.fill(); c.strokeStyle = '#E8B9A8'; c.lineWidth = 2; c.stroke(); c.font = '700 28px ' + AT_L; c.fillStyle = M.nhan; c.textAlign = 'center'; c.fillText(r.vien, vx + r.rv / 2, vy + 40); c.textAlign = 'left'; } q += r.h; }); tron(X, y, R, cao, 22); c.strokeStyle = M.vien; c.lineWidth = 2; c.stroke(); }
      y += cao;
    }
    if (D.cuoi) { const l = cat(D.cuoi, R - 80, K('400 25px ' + AT_B, M.toi ? '#E8EDF0' : '#46565A'), K('600 25px ' + AT_B, M.toi ? M.eb : M.nhan)); y += 26; const h = l.length * 37 + 40; if (ve) { tron(X, y, R, h, 18); c.fillStyle = M.toi ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.55)'; c.fill(); c.strokeStyle = M.toi ? 'rgba(231,196,106,.35)' : M.vien; c.lineWidth = 1.5; c.stroke(); viet(l, W / 2, y + 47, 37, 1); } y += h; }
    return y;
  };
  const cao = Math.round(Math.max(900, than(0) + (H[3] === 'duoi' ? 205 : 165))); cv.width = W * zoom; cv.height = cao * zoom; c = cv.getContext('2d'); c.scale(zoom, zoom);
  const g = c.createLinearGradient(0, 0, 0, cao); M.nen.forEach((m, i) => g.addColorStop(i / 2, m)); c.fillStyle = g; c.fillRect(0, 0, W, cao);
  if (song) for (let x = 0; x < W; x += 569) to(song, M.may, x, cao - 92, 569, 95, M.toi ? .5 : .22);
  if (m1) to(m1, M.may, 40, 24, 160, 78, .9);
  if (hoa && H[3] === 'tren') { const h = H[2] * hoa.height / hoa.width; c.drawImage(hoa, W - H[2] + 14, -18, H[2], h); } else if (hoa && H[3] === 'den') { const h = H[2] * hoa.height / hoa.width; c.fillStyle = M.may; c.fillRect(W - 60 - H[2] / 2, 0, 2, 24); c.drawImage(hoa, W - 60 - H[2], 18, H[2], h); } else if (m2) to(m2, M.may, W - 206, 20, 170, 81, .9);
  if (hoa && H[3] === 'duoi') { const h = H[2] * hoa.height / hoa.width; c.globalAlpha = M.toi ? .8 : .7; c.drawImage(hoa, W - H[2] - 26, cao - h - 6, H[2], h); c.globalAlpha = 1; }
  than(1);
  if (logo) { const h = M.toi ? 50 : 62; c.drawImage(logo, 56, cao - 40 - h, h * logo.width / logo.height, h); }
  if (o.chan) { c.font = '400 20px ' + AT_B; c.fillStyle = M.phu; c.textAlign = 'right'; c.fillText(o.chan, W - (H[3] === 'duoi' && hoa ? 250 : 56), cao - 58, 560); c.textAlign = 'left'; }
  return cv;
}
const atBlob = cv => new Promise(res => cv.toBlob(b => b && b.type === 'image/webp' ? res(b) : cv.toBlob(res, 'image/jpeg', .9), 'image/webp', .9));

function moAnhTin() {
  const g = i => ((document.getElementById(i) || {}).value || '').trim(), so = document.getElementById('tin-soan'), nhan = g('tin-nhan'), tieu = g('tin-tieu-de');
  if (!tieu) { toast('Thầy nhập tiêu đề bài trước, em mới tóm được ý', 'canh'); return; }
  const dau = so.querySelector('img'), coDau = dau && [].indexOf.call(so.querySelectorAll('*'), dau) < 3;
  let mau = 'dem', hoa = 'khong', cho = 0, luot = 0; const y = atTomY(so);
  const { nen } = moHop({ tieuDe: 'Ảnh minh hoạ bài tin', rong: true, noiDung: `<div class="at-khung"><div class="at-xem"><canvas id="at-cv" aria-label="Ảnh xem thử"></canvas></div><div class="at-o">
      <p class="mo nho" style="margin:0">Em tóm sẵn ý từ bài Thầy đang soạn. Thầy sửa chữ ở dưới, ảnh đổi theo ngay.</p>
      <div class="at-nhom"><b>Màu</b><div>${Object.entries(AT_MAU).map(([k, m]) => `<button type="button" data-at-mau="${k}" aria-pressed="${k === mau}"><i style="background:${m.nen[1]}"></i>${m.ten}</button>`).join('')}</div></div>
      <div class="at-nhom"><b>Hoạ tiết</b><div>${Object.entries(AT_HOA).map(([k, h]) => `<button type="button" data-at-hoa="${k}" aria-pressed="${k === hoa}">${h[0]}</button>`).join('')}</div></div>
      <label>Dòng nhỏ trên cùng<input data-at="eb" value="${esc([nhan || 'Guangyu Hanyu', AT_HAN[nhan]].filter(Boolean).join(' · '))}"></label>
      <label>Tiêu đề<input data-at="tieu" value="${esc(atGon(tieu))}"></label>
      <label>Dòng phụ<input data-at="phu" value="${esc(atGon(g('tin-tom-tat')))}"></label>
      <label>Các ý<textarea data-at="y" rows="11" placeholder="# Tên mục&#10;- ý nhỏ">${esc(y)}</textarea></label>
      <p class="mo nho" style="margin:-4px 0 0"><b># </b>tên mục · <b>- </b>ý nhỏ · <b>**chữ**</b> tô đỏ · <b>! </b>câu nhấn ở cuối<br><b># Sinh nhật | 5%</b> thêm nhãn bên phải · <b>a | b | c</b> thành bảng</p>
      <label>Ghi chú chân ảnh<input data-at="chan" placeholder="Để trống cũng được"></label>
      ${coDau ? '<label class="hop-chon-dong"><input type="checkbox" data-at-thay checked> Thay ảnh đang ở đầu bài</label>' : ''}</div></div>
      <style>.at-khung{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}.at-xem{position:sticky;top:0}.at-xem canvas{width:100%;height:auto;max-height:70vh;object-fit:contain;display:block;border-radius:12px}.at-o{display:grid;gap:12px}.at-o label:not(.hop-chon-dong){display:grid;gap:4px;font-size:13px;font-weight:600}.at-o input:not([type=checkbox]),.at-o textarea{width:100%;font:400 14px/1.5 'Be Vietnam Pro',sans-serif;padding:8px 10px;border:1px solid #d6c997;border-radius:10px;background:#fff}.at-nhom b{font-size:13px}.at-nhom div{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.at-nhom button{display:inline-flex;align-items:center;gap:6px;min-height:36px;border:1px solid #d6c997;background:#fff;border-radius:99px;padding:0 12px;font:600 13px 'Be Vietnam Pro',sans-serif;color:#425961;cursor:pointer}.at-nhom button[aria-pressed=true]{background:#425961;color:#fff;border-color:#425961}.at-nhom i{width:16px;height:16px;border-radius:50%;border:1px solid rgba(0,0,0,.18)}@media(max-width:760px){.at-khung{grid-template-columns:minmax(0,1fr)}.at-xem{position:static}.at-xem canvas{max-height:none}.at-o input:not([type=checkbox]),.at-o textarea{font-size:16px}}</style>`,
    nut: [{ chu: 'Tải ảnh về', trai: true, bam: async () => { const b = await atBlob(await atVe(lay(), 2)), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'minh-hoa-tin.' + b.type.split('/')[1].replace('jpeg', 'jpg'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return false; } },
      { chu: 'Chèn vào đầu bài', kieu: 'chinh', bam: async n => {
        if (!coSupa()) { toast('Cần đăng nhập Supabase để tải ảnh', 'canh'); return false; } toast('Đang tạo ảnh…');
        const b = await atBlob(await atVe(lay(), 2)), p = `tin/mh-${Date.now().toString(36)}.${b.type.split('/')[1].replace('jpeg', 'jpg')}`, { error } = await DBX.sb.storage.from('tai-lieu').upload(p, b, { contentType: b.type }); if (error) throw error;
        const im = document.createElement('img'); im.src = DBX.sb.storage.from('tai-lieu').getPublicUrl(p).data.publicUrl; im.alt = lay().tieu; const o = document.getElementById('tin-soan'), t = n.querySelector('[data-at-thay]'), cu = o.querySelector('img');
        if (t && t.checked && cu) cu.replaceWith(im); else o.insertBefore(im, o.firstChild); toast('Đã chèn ảnh ✓ Thầy bấm Lưu bài hoặc Đăng tin để học viên thấy');
      } }] });
  const lay = () => { const o = { mau, hoa }; nen.querySelectorAll('[data-at]').forEach(i => { o[i.dataset.at] = i.value.trim(); }); return o; };
  const ve2 = async () => { const l = ++luot, k = await atVe(lay(), 1), cv = nen.querySelector('#at-cv'); if (l !== luot || !cv) return; cv.width = k.width; cv.height = k.height; cv.getContext('2d').drawImage(k, 0, 0); };
  nen.addEventListener('input', () => { clearTimeout(cho); cho = setTimeout(ve2, 180); });
  nen.addEventListener('click', e => { const b = e.target.closest('[data-at-mau],[data-at-hoa]'); if (!b) return; if (b.dataset.atMau) mau = b.dataset.atMau; else hoa = b.dataset.atHoa; nen.querySelectorAll('[data-at-mau]').forEach(x => x.setAttribute('aria-pressed', x.dataset.atMau === mau)); nen.querySelectorAll('[data-at-hoa]').forEach(x => x.setAttribute('aria-pressed', x.dataset.atHoa === hoa)); ve2(); });
  ve2();
}
HD_THEM.push({ 'at-mo': () => moAnhTin() });
