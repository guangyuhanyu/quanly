// Dựng trang Q6 từ dữ liệu xưởng (đã duyệt) → thư mục out-q6/ (chưa khoá mã).
// Dùng: node dung.js docs.jsonl out-q6 [hinh.jsonl]
const fs = require('fs'), path = require('path'); const B = require('./builder6.js');
const [, , inp, out = 'out-q6', hinhF] = process.argv;
const HINH = {}; if (hinhF) fs.readFileSync(hinhF, 'utf8').split('\n').filter(Boolean).forEach(l => { const r = JSON.parse(l), v = r.data || r; (HINH[v.bai] = HINH[v.bai] || {})[v.ma] = { mime: v.mime, b64: v.b64 }; });
const T = {}; for (const [k, f] of [['pa', 'phien-am'], ['viDu', 'vi-du'], ['flash', 'flashcard'], ['lt', 'luyen-tap'], ['ch', 'chu-han']]) T[k] = fs.readFileSync(path.join(__dirname, 'site/tpl', f + '.html'), 'utf8');
fs.mkdirSync(out, { recursive: true });
const rows = fs.readFileSync(inp, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
for (const r of rows) {
  const d = r.data || r; if (!['duyet', 'dang'].includes(d.trang_thai)) continue;
  const so = d.so, loai = d.loai;
  const F = loai === 'bai' ? { pa: `Q6-Bai${so}-phien-am.html`, lt: `Q6-Bai${so}-luyen-tap.html`, ch: `Q6-Bai${so}-chu-han-nang-cao.html` }
    : loai === 'ontap' ? { pa: `Q6-ontap${so}-phien-am.html`, lt: `Q6-ontap${so}-luyen-tap.html` } : { lt: 'Q6-Thi-cuoi-khoa.html' };
  const id = r.id || (loai === 'bai' ? 'b' + String(so).padStart(2, '0') : loai === 'ontap' ? 'ot' + so : 'thi');
  const base = { bai: so, tieuDe: d.tieuDe || B.titleOf(d.src || ''), src: d.src || '', hinh: HINH[id] || {} };
  const w = (f, h) => { fs.writeFileSync(path.join(out, f), h); console.log('  ' + f, h.length); };
  if (F.pa) w(F.pa, B.buildPA(T, Object.assign({}, base, { viDu: d.viDu, ltFile: F.lt })));
  w(F.lt, B.buildLT(T, Object.assign({}, base, { md: d.md, nguPhap: d.nguPhap, baiNoi: Object.assign({ sach: 'Q6', bai: so, tieuDe: (loai === 'bai' ? 'Bài ' + so + ': ' : '') + B.plain(base.tieuDe).replace(/^第.+?课[：:]\s*/, '') }, d.baiNoi || {}) })));
  if (F.ch) w(F.ch, B.buildCH(T, Object.assign({}, base, { D: d.D })));
}
