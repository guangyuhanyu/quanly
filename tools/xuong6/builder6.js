/* Xưởng Q6 · bộ dựng trang từ dữ liệu (chạy được trong trình duyệt và Node).
   Dùng chung cú pháp nguồn của Q5: chữ{py} = sửa pinyin chữ đứng ngay trước. */
(function (G) {
  'use strict';
  const PP = () => (G.pinyinPro || (typeof require === 'function' ? require('pinyin-pro') : null));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isHan = c => /[\u3400-\u9fff\uf900-\ufaff]/.test(c);
  const NUM = /[一二两三四五六七八九十几这那每哪半整]/;

  const DAU = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  function toneMark(sy) {
    const m = /^([a-zü:v]+)([1-5])$/i.exec(sy); if (!m) return sy;
    let w = m[1].toLowerCase().replace(/v|u:/g, 'ü'); const t = +m[2]; if (t === 5) return w;
    const idx = w.search(/a|e/) >= 0 ? w.search(/a|e/) : w.indexOf('ou') >= 0 ? w.indexOf('o') : (() => { let k = -1; for (let q = 0; q < w.length; q++) if ('aeiouü'.includes(w[q])) k = q; return k; })();
    if (idx < 0) return w; return w.slice(0, idx) + DAU[w[idx]][t - 1] + w.slice(idx + 1);
  }
  let IMG = {};
  /* Tách chuỗi có {py} thành mảng [{c, py?}] */
  function parse(t) {
    const out = [];
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (c === '{') {
        const j = t.indexOf('}', i);
        if (j > i) {
          const sy = t.slice(i + 1, j).trim().split(/\s+/).map(toneMark);
          let k = out.length - 1;
          for (let q = sy.length - 1; q >= 0 && k >= 0; q--) { while (k >= 0 && !isHan(out[k].c)) k--; if (k >= 0) { out[k].py = sy[q]; k--; } }
          i = j; continue;
        }
      }
      out.push({ c });
    }
    return out;
  }
  /* Pinyin từng chữ cho cả chuỗi (để pinyin-pro hiểu ngữ cảnh) */
  function pyArr(chars) {
    const P = PP(); const s = chars.map(x => x.c).join('');
    let arr = [];
    try { arr = P.pinyin(s, { type: 'all', toneSandhi: true }).map(x => x.pinyin); } catch (e) { arr = chars.map(() => ''); }
    return chars.map((x, i) => {
      if (!isHan(x.c)) return '';
      if (x.py) return x.py;
      let p = arr[i] || '';
      const prev = i > 0 ? chars[i - 1].c : '';
      if (x.c === '儿' && i > 0 && isHan(prev) && !/[女婴幼孤健宠]/.test(prev)) p = 'r';
      if (x.c === '个' && NUM.test(prev)) p = 'ge';
      if (x.c === '们' || (x.c === '子' && i > 0 && isHan(prev) && /[桌椅杯帽裙鞋孩儿房本日样句瓶盘袜被毯包箱个胖瘦嗓鼻肚脑]/.test(prev))) p = x.c === '们' ? 'men' : 'zi';
      return p;
    });
  }
  /* Chuỗi -> HTML có ruby */
  function ruby(t) {
    if (t == null) return '';
    const parts = String(t).split(/(____+|<[^>]+>|\[\[h[ìi]nh\d+(?:\|[^\]]*)?\]\]|__[^_\n]+__|=>)/);
    return parts.map(seg => {
      if (!seg) return '';
      if (/^____+$/.test(seg)) return '<span class="blank"></span>';
      if (seg === '=>') return '<span class="mui">⇨</span>';
      let m = /^\[\[h[ìi]nh(\d+)(?:\|([^\]]*))?\]\]$/.exec(seg);
      if (m) { const im = IMG['hinh' + m[1]]; return im ? `<img class="hinh" alt="${esc(m[2] || '')}" src="${im.src || ('data:' + (im.mime || 'image/jpeg') + ';base64,' + im.b64)}">` : `<span class="thieu-hinh">[hình ${m[1]}]</span>`; }
      if ((m = /^__([^_\n]+)__$/.exec(seg))) return `<u class="gach">${ruby(m[1])}</u>`;
      if (/^<[^>]+>$/.test(seg)) return seg;            // thẻ đã có sẵn (u.kw, b…)
      const ch = parse(seg), py = pyArr(ch);
      return ch.map((x, i) => isHan(x.c) ? `<ruby>${x.c}<rt>${esc(py[i])}</rt></ruby>` : esc(x.c)).join('');
    }).join('');
  }
  const plain = t => String(t == null ? '' : t).replace(/\{[^}]*\}/g, '');
  /* h2 "生词 Từ mới": phần Hán có ruby, phần Việt để nguyên */
  function rubyHead(t) { const m = String(t).match(/^([^A-Za-zÀ-ỹ]*?)(\s+[A-Za-zÀ-ỹ].*)?$/); return m ? ruby(m[1]) + esc(m[2] || '') : ruby(t); }

  /* Dòng hội thoại: "Tên：lời" (tên ngắn) */
  function dlgLine(l) {
    const m = l.match(/^((?:\d+\.\s*)?)((?:（\d+）)?[^：:，。！？“”\s]{1,8}：)(.*)$/);
    if (!m) return null;
    const no = m[1].trim(), sp = m[2], tx = m[3];
    if (/^[（(]/.test(sp) && !/）[A-Z]/.test(sp) && !/^（\d+）[^：]{1,6}：$/.test(sp)) return null;
    return `<div class="ln"><span class="no">${esc(no)}</span><span class="sp">${ruby(sp)}</span><span class="tx">${ruby(tx)}</span></div>`;
  }

  /* Khung từ gợi ý ":: a / b / c" và lưới hình "[[hình1]] chữ || [[hình2]] chữ" (cú pháp trang soạn bài) */
  function khungHTML(lines) { return '<div class="khung-ngoai">' + lines.map(x => { const o = x.replace(/^::\s*/, '').split(/\s*[\/／]\s*/).filter(Boolean); return `<div class="khung" style="--n:${o.length}">${o.map(w => `<span>${ruby(w)}</span>`).join('')}</div>`; }).join('') + '</div>'; }
  function luoiHTML(lines) {
    let h = '', nT = 0, mo = false;
    lines.forEach(x => {
      const o = x.split('||').map(y => y.trim()).filter(Boolean); if (!o.length) return;
      if (o.length !== nT) { if (mo) h += '</div>'; h += `<div class="luoi${o.length > 2 ? ' nhieu' : ''}" style="--n:${o.length}">`; mo = true; nT = o.length; }
      h += o.map(c => {
        let anh = '', chu = '', goc = '';
        c.split(/\s*\/\/\s*/).forEach(d => {
          const tach = /^((?:\s*\[\[[^\]]+\]\])+)\s*(.*)$/.exec(d);
          if (tach) { anh += ruby(tach[1]); d = tach[2]; }
          const nh = /^[(（](\d+|例|[①-⑩])[)）]\s*/.exec(d);
          if (nh && !goc) { goc = `<span class="nhan">${esc(nh[1])}</span>`; d = d.slice(nh[0].length); }
          const th = /^([A-Za-z][0-9]?|[\u4e00-\u9fff]{1,4})\s*[：:]\s*(.*)$/.exec(d);
          if (th) chu += `<p class="thoai"><span class="ten">${ruby(th[1])}：</span><span>${ruby(th[2])}</span></p>`;
          else if (d) chu += `<p>${ruby(d)}</p>`;
        });
        return `<div class="o">${goc}${anh}${chu ? `<div class="chu">${chu}</div>` : ''}</div>`;
      }).join('');
    });
    return h + (mo ? '</div>' : '');
  }

  /* ---------- 1. Trang PHIÊN ÂM (nguồn sách) ---------- */
  function compilePA(src, o) {
    o = o || {};
    const L = String(src || '').replace(/\r/g, '').split('\n');
    let html = '', sec = null, dlg = [], dlgCls = 'dlg', vocab = [], links = [];
    const flushDlg = () => { if (dlg.length) { html += `<div class="${dlgCls}">${dlg.join('')}</div>`; dlg = []; } };
    const flushVocab = () => {
      if (links.length) { html += `<p class="links">${links.join('')}</p>`; links = []; }
      if (vocab.length) { html += `<table class="vocab">${vocab.map((v, i) => `<tr><td class="n">${i + 1}</td><td class="hz">${esc(plain(v[0]))}</td><td class="py">${esc(v[1] || '')}</td><td class="pos">${esc(v[2] || '')}</td><td class="vi">${esc(v[3] || '')}</td></tr>`).join('')}</table>`; vocab = []; }
    };
    const flushAll = () => { flushDlg(); flushVocab(); };
    const closeSec = () => { flushAll(); if (sec) { html += '</section>'; sec = null; } };
    for (let li = 0; li < L.length; li++) {
      const l = L[li].trim();
      if (!l) { flushDlg(); continue; }
      let m;
      if (/^::/.test(l) || (l.indexOf('||') >= 0 && !/^>/.test(l))) {
        flushAll(); const k = /^::/.test(l) ? 'k' : 'l', g = [];
        while (li < L.length && L[li].trim() && (k === 'k' ? /^::/.test(L[li].trim()) : L[li].indexOf('||') >= 0)) g.push(L[li++].trim());
        li--; html += k === 'k' ? khungHTML(g) : luoiHTML(g); continue;
      }
      if ((m = l.match(/^#\s+(.*)$/))) { closeSec(); html += `<h1>${ruby(m[1])}</h1>`; continue; }
      if ((m = l.match(/^>>\s*(.*)$/))) { flushAll(); html += `<p class="quote">${ruby(m[1])}</p>`; continue; }
      if ((m = l.match(/^##\s+(.*)$/))) {
        closeSec(); const t = m[1]; sec = /^生词/.test(t) ? 'keep' : /^注释/.test(t) ? 'gram' : '';
        html += `<section${sec ? ` class="${sec}"` : ''}><h2>${rubyHead(t)}</h2>`; sec = sec || 'x'; dlgCls = /^注释/.test(t) ? 'dlg eg' : 'dlg'; continue;
      }
      if ((m = l.match(/^###\s+(.*)$/))) { flushAll(); html += `<h3>${ruby(m[1])}</h3>`; continue; }
      if ((m = l.match(/^\[\[(file\d+)\|([^\]]+)\]\]$/))) { flushDlg(); const f = (o.files || {})[m[1]]; links.push(`<a class="btn" href="#" data-k="${m[1]}" data-f="${f ? 'data:text/html;base64,' + f : ''}">${esc(m[2])}</a>`); continue; }
      if ((m = l.match(/^\[Nghe\]\((https:\/\/drive\.google\.com\/file\/d\/([\w-]+)[^)]*)\)$/))) {
        flushAll(); html += `<div class="aud drv"><span>🎧 Nghe</span><a href="${esc(m[1])}" target="_blank" rel="noopener">Mở trên Drive</a><iframe src="https://drive.google.com/file/d/${m[2]}/preview" title="Nghe" allow="autoplay" loading="lazy"></iframe></div>`; continue;
      }
      if (/^\[Nghe\]\(\s*\)$/.test(l)) { flushAll(); html += `<div class="aud drv"><span>🎧 Nghe</span><a href="#">(chưa gắn file nghe)</a></div>`; continue; }
      if (l.split('|').length === 4 && sec === 'keep') { flushDlg(); vocab.push(l.split('|').map(x => x.trim())); continue; }
      flushVocab();
      if ((m = l.match(/^=\s*(.*)$/))) { flushDlg(); html += `<p class="fx han">${ruby(m[1])}</p>`; continue; }
      if ((m = l.match(/^>\s*(.*)$/))) { flushDlg(); html += `<p class="note han">${ruby(m[1])}</p>`; continue; }
      const d = dlgLine(l);
      if (d) { dlg.push(d); continue; }
      flushDlg();
      html += `<p${sec === 'gram' ? ' class="eg"' : ''}>${ruby(l)}</p>`;
    }
    closeSec();
    if (o.next) html += `<div class="gy-next" style="text-align:center;margin:1.2em auto 2.2em;clear:both"><a href="${esc(o.next)}" style="display:inline-block;font:600 17px/1.2 'Be Vietnam Pro',system-ui,sans-serif;padding:12px 28px;border-radius:999px;background:#2a5d76;color:#fbf6ec;text-decoration:none;box-shadow:0 3px 10px rgba(0,0,0,.15)">✍️ Làm bài tập bài này</a></div>`;
    return html;
  }
  /* Lấy bảng từ mới từ nguồn */
  function vocabOf(src) {
    const out = []; let inV = false;
    for (const raw of String(src || '').split('\n')) {
      const l = raw.trim();
      if (/^##\s/.test(l)) inV = /^##\s+生词/.test(l);
      else if (inV && l.split('|').length === 4) { const v = l.split('|').map(x => x.trim()); out.push([plain(v[0]), v[1], v[2], v[3]]); }
    }
    return out;
  }
  const POS = { '名': 'Danh từ', '动': 'Động từ', '形': 'Tính từ', '副': 'Phó từ', '连': 'Liên từ', '介': 'Giới từ', '量': 'Lượng từ', '代': 'Đại từ', '助': 'Trợ từ', '数': 'Số từ', '叹': 'Thán từ', '能愿': 'Động từ năng nguyện', '助动': 'Trợ động từ', '象声': 'Từ tượng thanh' };
  const titleOf = src => { const m = String(src || '').match(/^#\s+(.*)$/m); return m ? m[1] : ''; };

  /* Trang con: Ví dụ từ vựng (ex: [{tu, vd, vi}]) */
  function buildViDu(tpl, src, ex, bai) {
    const V = vocabOf(src), t = titleOf(src), E = {};
    (ex || []).forEach(x => { if (x && x.tu) E[plain(x.tu)] = x; });
    const body = `<h1>${ruby(t)}</h1><section><h2>${ruby('生词')} Ví dụ và cách dùng từ</h2><p class="links"><button class="btn" id="tp">Ẩn pinyin câu ví dụ</button><button class="btn" id="tv">Ẩn nghĩa tiếng Việt</button></p>` +
      V.map((v, i) => {
        const e = E[v[0]] || {}; let vd = e.vd || '';
        const kw = v[0]; if (vd && kw && vd.indexOf(kw) >= 0) vd = vd.replace(kw, '<u class="kw">' + kw + '</u>');
        const loai = v[2] && POS[v[2]] ? POS[v[2]] + ' · ' : '';
        return `<div class="ex"><div class="w"><span class="num">${i + 1}</span><span class="hz">${ruby(kw + (v[1] && /\s/.test(v[1]) ? '' : ''))}</span><div class="m">${esc(loai + (v[3] || ''))}</div></div><div class="s">${vd ? `<p>${rubyKw(vd)}</p>` : ''}${e.vi ? `<p class="vi">${esc(e.vi)}</p>` : ''}</div></div>`;
      }).join('');
    return tpl.replace('__TITLE__', esc(`Bài ${bai} · Ví dụ từ vựng`)).replace('__BODY__', body);
  }
  function rubyKw(s) { return s.split(/(<u class="kw">|<\/u>)/).map(p => /^<\/?u/.test(p) ? p : ruby(p)).join(''); }
  /* Trang con: Flashcard */
  function buildFlash(tpl, src) {
    const V = vocabOf(src), t = titleOf(src);
    return tpl.replace('__TITLE__', esc('Flashcard ôn từ · ' + plain(t))).replace('__H1__', ruby(t)).replace('__V__', JSON.stringify(V).replace(/</g, '\\u003c'));
  }
  const b64 = s => (typeof btoa === 'function' && typeof TextEncoder === 'function')
    ? btoa(Array.from(new TextEncoder().encode(s), b => String.fromCharCode(b)).join(''))
    : Buffer.from(s, 'utf8').toString('base64');

  function buildPA(T, d) {
    IMG = d.hinh || {};
    const src = d.src || '', bai = d.bai;
    const files = {};
    if (T.viDu) files.file10 = b64(buildViDu(T.viDu, src, d.viDu, bai));
    if (T.flash) files.file11 = b64(buildFlash(T.flash, src));
    const body = compilePA(src, { files, next: d.ltFile || '' });
    return T.pa.replace('__TITLE__', esc(plain(titleOf(src)))).replace('__LESSON__', body)
      .replace('__SRC__', JSON.stringify({ src }).replace(/</g, '\\u003c'));
  }

  /* ---------- 2. Trang LUYỆN TẬP ---------- */
  /* Cú pháp: ### tiêu đề · | A | B | bảng · ??? (mở đáp án) … ??? (đóng) · > đoạn trích · ! ghi chú · Tên：lời */
  function compileMD(md) {
    const L = String(md || '').replace(/\r/g, '').split('\n');
    let html = '', dlg = [], tb = [], inAns = false;
    const fd = () => { if (dlg.length) { html += `<div class="dlg">${dlg.join('')}</div>`; dlg = []; } };
    const ft = () => {
      if (!tb.length) return;
      const rows = tb.map(r => r.replace(/^\||\|$/g, '').split('|').map(x => x.trim()));
      const head = rows.shift();
      html += `<div class="tw"><table class="grid"><tr>${head.map(h => `<th>${ruby(h)}</th>`).join('')}</tr><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${ruby(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; tb = [];
    };
    const fa = () => { fd(); ft(); };
    for (let li = 0; li < L.length; li++) {
      const l = L[li].trim(); let m;
      if (!l) { fa(); continue; }
      if (/^::/.test(l) || (l.indexOf('||') >= 0 && !/^>/.test(l))) {
        fa(); const k = /^::/.test(l) ? 'k' : 'l', g = [];
        while (li < L.length && L[li].trim() && (k === 'k' ? /^::/.test(L[li].trim()) : L[li].indexOf('||') >= 0)) g.push(L[li++].trim());
        li--; html += k === 'k' ? khungHTML(g) : luoiHTML(g); continue;
      }
      if (/^\|.*\|$/.test(l)) { fd(); if (!/^\|[\s:-]+\|/.test(l.replace(/[^|:\s-]/g, 'x')) || /[^|:\s-]/.test(l)) tb.push(l); continue; }
      ft();
      if (/^\?\?\?/.test(l)) { fd(); if (!inAns) { html += `<details class="ans"><summary>Xem đáp án</summary><div class="ansb">`; inAns = true; } else { html += `</div></details>`; inAns = false; } continue; }
      if ((m = l.match(/^###\s+(.*)$/))) { fd(); html += `<h3>${ruby(m[1])}</h3>`; continue; }
      if ((m = l.match(/^>\s*(.*)$/))) { fd(); html += `<p class="quote">${ruby(m[1])}</p>`; continue; }
      if ((m = l.match(/^!\s*(.*)$/))) { fd(); html += /[\u4e00-\u9fff]/.test(m[1]) ? `<p class="note han">${ruby(m[1])}</p>` : `<p class="note">${esc(m[1])}</p>`; continue; }
      const d = dlgLine(l);
      if (d) { dlg.push(d); continue; }
      fd();
      html += /[\u4e00-\u9fff]/.test(l) ? `<p>${ruby(l)}</p>` : `<p class="vi">${esc(l)}</p>`;
    }
    fa(); if (inAns) html += '</div></details>';
    return html;
  }
  function buildLT(T, d) {
    IMG = d.hinh || {};
    const np = d.nguPhap || [], bn = Object.assign({ sach: 'Q6', bai: d.bai, khung: 'q3', tranh: [] }, d.baiNoi || {});
    return T.lt.replace('__TITLE__', esc(`Bài ${d.bai} · Luyện tập`)).replace('__H1__', ruby(d.tieuDe || ''))
      .replace('__STATIC__', compileMD(d.md || ''))
      .replace('__NGUPHAP__', JSON.stringify(np).replace(/</g, '\\u003c'))
      .replace('__BAINOI__', JSON.stringify(bn).replace(/</g, '\\u003c'));
  }

  /* ---------- 3. Trang CHỮ HÁN NÂNG CAO ---------- */
  function buildCH(T, d) {
    const D = Object.assign({ bai: d.bai, vocab: [], bo: [], g1: [], g2: [], g3: [], nham: [], am: [], da: null, zu: null, nghe: [], doc: [] }, d.D || {});
    D.bai = d.bai; D.h1 = ruby(d.tieuDe || '');
    D.rh = { bo: ruby('部首'), ghep: ruby('组字'), dien: ruby('补部首'), nham: ruby('形近字'), da: ruby('多音字'), zu: ruby('组词'), am: ruby('猜读音'), nghe: ruby('听'), doc: ruby('读'), the: ruby('卡片') };
    D.doc = (D.doc || []).map(x => typeof x === 'string' ? { html: ruby(x), vi: '' } : (x.html ? x : Object.assign({}, x, { html: ruby(x.zh || ''), vi: x.vi || '' })));
    if (!D.vocab.length && d.src) D.vocab = vocabOf(d.src).map(v => [v[0], v[1], v[3]]);
    return T.ch.replace('__TITLE__', esc(`${plain(d.tieuDe || '').split(/[：:]/)[0]} · Chữ Hán nâng cao`)).replace('__D__', JSON.stringify(D).replace(/</g, '\\u003c'));
  }

  G.GYB = { setImages: m => { IMG = m || {}; }, toneMark, ruby, plain, compilePA, compileMD, vocabOf, titleOf, buildPA, buildLT, buildCH, buildViDu, buildFlash, esc };
  if (typeof module !== 'undefined') module.exports = G.GYB;
})(typeof window !== 'undefined' ? window : globalThis);
