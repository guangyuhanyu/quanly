/* =========================================================
   ẢNH TÓM TẮT BÀI · LỚP GIAO TIẾP (bản 10.0)
   · Thầy tải 1 lần file zip "Tóm tắt GT" (Q1..Q5 / 汉字, 拼音 / Q1.Bai1.png, Q1.Bai1-1.png…)
     → lưu vào kho riêng tư "tom-tat" trên Supabase (chỉ Thầy đăng nhập mới xem được).
   · Trang lớp (Q1–Q5) → "🖼 Tóm tắt bài": hiện ảnh đúng bài + đúng bản (汉字/拼音) của lớp.
     iPhone: Chia sẻ → chọn Zalo, gửi nhiều ảnh 1 lần. Mac: Copy từng ảnh rồi dán vào Zalo.
   ========================================================= */
const TT_KHO = 'tom-tat';
const TT_BAN = { han: ['hz', '汉字'], py: ['py', '拼音'] };
const ttDs = () => caiDat('tom_tat_ds', []) || [];
const ttAnh = {};   // key → blob đã tải

function napJSZip() {
  if (window.JSZip) return Promise.resolve();
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/jszip.min.js'; s.onload = ok; s.onerror = () => no(new Error('Không tải được công cụ giải nén, Thầy kiểm tra mạng nhé')); document.head.appendChild(s); });
}
/* "Tóm tắt GT/Q1/汉字/Q1.Bai1-1.png" → "Q1/hz/Q1.Bai1-1.png"
   Chấp nhận nhiều kiểu đặt tên: Q1.Bai1.png · Q1.Bài 1.png · Q1_Bai1 (1).png · Bai1.png (lấy quyển từ thư mục) · thư mục HAN TU / PHIEN AM… */
const ttBo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').normalize('NFC');
function ttKhoa(duong) {
  if (/(^|\/)(__MACOSX|\.)/.test(duong)) return null;
  const p = duong.normalize('NFC').split('/').filter(Boolean), ten = ttBo(p[p.length - 1] || ''), thu = p.slice(0, -1);
  // Q1.Bai1.png · Q2-Bai30-2.png · Q4-Bai14-tom-tat-2-ngu-phap-co-phien-am.png · Bai 5 (1).png
  const m = /^(?:Q(?:uyen)?\s*([1-5]))?[\s._-]*Bai[\s._-]*(\d+)(.*?)\.?(png|jpe?g)$/i.exec(ten); if (!m) return null;
  const duoi = m[3] || '';
  let phan = (/tom[\s._-]*tat[\s._-]*(\d+)/i.exec(duoi) || /^[\s._-]*\(?(\d+)\)?[\s._-]*$/.exec(duoi) || [])[1];
  if (duoi && !phan && !/^[\s._-]*$/.test(duoi) && !/phien[\s._-]*am|tu[\s._-]*vung|ngu[\s._-]*phap/i.test(duoi)) return null;
  let q = m[1];
  if (!q) { const f = thu.map(ttBo).reverse().map(x => /^(?:Q|Quyen)\s*([1-5])$/i.exec(x.trim())).find(Boolean); q = f && f[1]; }
  if (!q) return null;
  // bản: tên file ghi rõ "khong-phien-am" / "co-phien-am" thì theo tên file, không thì theo thư mục 汉字 / 拼音
  const tt = thu.map(ttBo).join('/');
  const ban = /khong[\s._-]*phien[\s._-]*am/i.test(duoi) ? 'hz' : /co[\s._-]*phien[\s._-]*am/i.test(duoi) ? 'py'
    : /汉字|han\s*tu|hanzi|chu\s*han/i.test(tt) ? 'hz' : /拼音|pinyin|phien\s*am/i.test(tt) ? 'py' : null;
  if (!ban) return null;
  return `Q${q}/${ban}/Q${q}.Bai${Number(m[2])}${phan ? '-' + Number(phan) : ''}.${m[4].toLowerCase() === 'png' ? 'png' : 'jpg'}`;
}

function moTaiTomTat() {
  if (!DBX.sb) return toast('Kho ảnh chỉ dùng được khi web nối Supabase', 'canh');
  moHop({ tieuDe: '⤒ Tải ảnh tóm tắt bài lên', rong: true,
    noiDung: `<p class="mo nho">Thầy nén thư mục <b>Tóm tắt GT</b> trên Drive thành 1 file .zip (Drive tự nén khi tải cả thư mục) rồi chọn ở đây. Em đọc đường dẫn kiểu <b>Q1/汉字/Q1.Bai1.png</b>, ảnh trùng tên sẽ được thay bản mới. Chỉ cần làm 1 lần (thêm ảnh mới thì tải lại).</p>
      <input type="file" accept=".zip,application/zip,image/png" multiple data-tt-file>
      <div class="tt-tien mo nho"></div>`,
    nut: [{ chu: 'Đóng', bam: () => { ve(); } }],
    khiMo: n => {
      n.querySelector('[data-tt-file]').onchange = async e => {
        const tien = n.querySelector('.tt-tien'), files = [...e.target.files], viec = [], tatCa = [];
        try {
          for (const f of files) {
            if (/\.zip$/i.test(f.name)) {
              tien.textContent = 'Đang giải nén…'; await napJSZip();
              const z = await JSZip.loadAsync(f, { decodeFileName: b => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('gbk').decode(b); } } });
              z.forEach((duong, o) => { if (o.dir) return; tatCa.push(duong); const k = ttKhoa(duong); if (k) viec.push({ k, lay: () => o.async('blob') }); });
            } else { const k = ttKhoa('Q?/' + f.name); viec.push({ k: k || null, lay: async () => f, ten: f.name }); }
          }
          const hop = viec.filter(v => v.k);
          if (!hop.length) { const mau = tatCa.filter(x => !/__MACOSX|\/\./.test(x)).slice(0, 12); tien.innerHTML = `<span class="bao-loi">Không nhận ra ảnh nào. Trong file có ${tatCa.length} tệp, ví dụ:</span><pre class="tt-mau">${esc(mau.join('\n') || '(trống)')}</pre><p class="mo nho">Thầy chụp màn hình khung này gửi em nhé.</p>`; return; }
          const dsBo = tatCa.filter(x => /\.(png|jpe?g)$/i.test(x) && !/__MACOSX|\/\./.test(x) && !ttKhoa(x)), boQua = dsBo.length;
          const ds = new Set(ttDs()); let xong = 0, loi = 0;
          for (let i = 0; i < hop.length; i += 4) {
            await Promise.all(hop.slice(i, i + 4).map(async v => {
              const b = await v.lay();
              const { error } = await DBX.sb.storage.from(TT_KHO).upload(v.k, b, { upsert: true, contentType: v.k.endsWith('.png') ? 'image/png' : 'image/jpeg', cacheControl: '31536000' });
              if (error) { loi++; if (loi === 1) console.warn(error); } else { ds.add(v.k); xong++; }
            }));
            tien.textContent = `Đã tải ${xong}/${hop.length} ảnh${loi ? ` · ${loi} lỗi` : ''}…`;
          }
          await luuCaiDat('tom_tat_ds', [...ds].sort());
          tien.innerHTML = loi && !xong ? `<span class="bao-loi">Chưa tải được – Thầy chạy file SQL số 11 (phần kho ảnh) trên Supabase trước nhé.</span>` : `✓ Xong: ${xong} ảnh${loi ? `, ${loi} ảnh lỗi (bấm chọn lại file để thử lại)` : ''}. Kho hiện có ${ds.size} ảnh.${boQua > 0 ? `<br><span class="bao-loi">${boQua} ảnh không nhận ra tên nên bỏ qua, ví dụ:</span><pre class="tt-mau">${esc(dsBo.slice(0, 20).join('\n'))}</pre><span class="mo nho">Thầy chụp màn hình danh sách này gửi em nhé.</span>` : ''}`;
        } catch (er) { tien.innerHTML = `<span class="bao-loi">${esc(er.message || er)}</span>`; }
      };
    } });
}

/* ảnh của 1 bài theo lớp */
function ttCuaBai(L, so) {
  const c = capCua(L); if (!c || !/^Q[1-5]$/.test(c.ma)) return [];
  const ban = (TT_BAN[L.ban_tom_tat || 'han'] || TT_BAN.han)[0], dau = `${c.ma}/${ban}/${c.ma}.Bai${so}`;
  return ttDs().filter(k => k.startsWith(dau) && /^(\.|-\d+\.)/.test(k.slice(dau.length))).sort((a, b) => (Number((/-(\d+)\./.exec(a) || [0, 0])[1]) - Number((/-(\d+)\./.exec(b) || [0, 0])[1])));
}
function ttCacBai(L) {
  const c = capCua(L); if (!c) return [];
  const ban = (TT_BAN[L.ban_tom_tat || 'han'] || TT_BAN.han)[0];
  return [...new Set(ttDs().filter(k => k.startsWith(`${c.ma}/${ban}/`)).map(k => Number((/Bai(\d+)/.exec(k) || [])[1])).filter(Boolean))].sort((a, b) => a - b);
}
async function ttLay(k) {
  if (ttAnh[k]) return ttAnh[k];
  const { data, error } = await DBX.sb.storage.from(TT_KHO).download(k); if (error) throw new Error(error.message || 'Không tải được ảnh');
  ttAnh[k] = data.type === 'image/png' || data.type === 'image/jpeg' ? data : new Blob([data], { type: k.endsWith('.png') ? 'image/png' : 'image/jpeg' });
  return ttAnh[k];
}
const laLopQ = L => { const c = typeof capCua === 'function' ? capCua(L) : null; return !!(c && /^Q[1-5]$/.test(c.ma)); };

function moTomTat(L) {
  const cac = ttCacBai(L);
  if (!cac.length) return moHop({ tieuDe: '🖼 Ảnh tóm tắt bài', noiDung: `<p>Kho chưa có ảnh tóm tắt cho ${esc(nhanCap(L))} (${(TT_BAN[L.ban_tom_tat || 'han'] || TT_BAN.han)[1]}).</p>`, nut: [{ chu: 'Đóng', bam: () => {} }, { chu: '⤒ Tải ảnh lên', kieu: 'chinh', bam: () => { setTimeout(moTaiTomTat, 0); } }] });
  const daDay = S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai === 'da_day').sort(soBuoi);
  const bm = daDay.map(b => soBaiTrong(b.noi_dung)).filter(Boolean).pop();
  let so = cac.includes(bm) ? bm : cac[0];
  moHop({ tieuDe: '🖼 Tóm tắt bài · ' + esc(tenLopIn(L)), rong: true,
    noiDung: `<div class="nhom-nut trai"><label>Bài <select data-tt-bai>${cac.map(b => `<option value="${b}" ${b === so ? 'selected' : ''}>Bài ${b}</option>`).join('')}</select></label>
      <span class="mo nho">${esc(nhanCap(L))} · bản ${(TT_BAN[L.ban_tom_tat || 'han'] || TT_BAN.han)[1]}</span></div>
      <div class="tt-luoi"></div>`,
    khiMo: n => {
      const luoi = n.querySelector('.tt-luoi');
      const ve1 = async () => {
        const ks = ttCuaBai(L, so);
        luoi.innerHTML = `<p class="mo">Đang tải ${ks.length} ảnh…</p>`;
        try {
          const bs = await Promise.all(ks.map(ttLay));
          luoi.innerHTML = `<div class="nhom-nut trai">${navigator.canShare ? `<button class="nut chinh" data-tt-share>📤 Chia sẻ ${ks.length > 1 ? 'cả ' + ks.length + ' ảnh' : 'ảnh'} (Zalo)</button>` : ''}<span class="mo nho">${navigator.canShare ? 'iPhone: chọn Zalo trong bảng chia sẻ.' : ''} Mac: bấm Copy dưới từng ảnh rồi dán vào Zalo.</span></div>
            <div class="tt-anh">${bs.map((b, i) => `<figure><img src="${URL.createObjectURL(b)}" alt=""><figcaption><span>${esc(ks[i].split('/').pop())}</span><button class="nut nho" data-tt-copy="${i}">⧉ Copy</button></figcaption></figure>`).join('')}</div>`;
          const files = bs.map((b, i) => new File([b], ks[i].split('/').pop(), { type: b.type }));
          const sh = luoi.querySelector('[data-tt-share]');
          if (sh) sh.onclick = async () => { try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') toast('Máy này chưa chia sẻ được ảnh, Thầy dùng nút Copy nhé', 'canh'); } };
          luoi.querySelectorAll('[data-tt-copy]').forEach(b => b.onclick = async () => {
            const blob = bs[Number(b.dataset.ttCopy)];
            try {
              const png = blob.type === 'image/png' ? blob : await ttSangPng(blob);
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); toast('Đã copy ảnh – dán vào Zalo nhé ✓');
            } catch (e) { toast('Trình duyệt chưa cho copy ảnh, Thầy dùng nút Chia sẻ nhé', 'canh'); }
          });
        } catch (e) { luoi.innerHTML = `<p class="bao-loi">${esc(e.message)}</p>`; }
      };
      n.querySelector('[data-tt-bai]').onchange = e => { so = Number(e.target.value); ve1(); };
      ve1();
    },
    nut: [{ chu: '⤒ Tải thêm ảnh', trai: true, bam: () => { setTimeout(moTaiTomTat, 0); } }, { chu: 'Đóng', bam: () => {} }] });
}
async function ttSangPng(b) {
  const im = await createImageBitmap(b), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
HD_THEM.push({ 'tom-tat': el => moTomTat(lopTheoId(Number(el.dataset.lop))), 'tom-tat-tai': () => moTaiTomTat() });
