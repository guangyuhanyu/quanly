/* =========================================================
   KIỂM TRA WEB BÀI GIẢNG (bản 10.3)
   Rà 10 bộ bài (Q1–Q6, HSK1–4) + trang Lớp của tôi:
   · trang nào bị xoá / đổi tên, tranh – file nghe – script mà trang gọi tới còn trên GitHub không,
   · trang chủ từng bộ có mở được không, trang mới thêm chưa có trong danh sách rà.
   Danh sách "trang nào gọi tới file nào" nằm ở kiem-tra-web.json (chỉ có tên file, không có khoá),
   em tạo lại mỗi lần làm bài mới. Danh sách file thật lấy thẳng từ GitHub nên rà rất nhẹ (vài trăm KB).
   Tự chạy ngầm 1 lần mỗi tuần khi mở app, có lỗi thì báo ở ô "Cần làm hôm nay".
   Link Google Drive (file nghe) không kiểm được từ trình duyệt nên bỏ qua.
   ========================================================= */
const KT_GOC = 'https://guangyuhanyu.github.io/';
const KT_BO = [['q1', 'Quyển 1'], ['q2', 'Quyển 2'], ['q3', 'Quyển 3'], ['q4', 'Quyển 4'], ['q5', 'Quyển 5'], ['q6', 'Quyển 6'],
  ['h1', 'HSK 1'], ['h2', 'HSK 2'], ['h3', 'HSK 3'], ['h4', 'HSK 4'], ['lop', 'Lớp của tôi']];
const KT = { dang: false, buoc: '', kq: null };
const ktKq = () => KT.kq || caiDat('kiem_tra_web', null);
const ktTen = r => (KT_BO.find(b => b[0] === r) || [r, r])[1];

async function ktJson(url) { try { const r = await fetch(url, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch (e) { return null; } }
async function ktCo(url) { try { const r = await fetch(url, { method: 'HEAD', cache: 'no-store' }); return r.ok; } catch (e) { return null; } }

/* danh sách file của 1 repo: GitHub API (1 lần gọi); bị giới hạn lượt thì trả null → rà từng file bằng HEAD */
async function ktCay(repo) {
  const j = await ktJson(`https://api.github.com/repos/guangyuhanyu/${repo}/git/trees/HEAD?recursive=1`);
  if (!j || !Array.isArray(j.tree) || j.truncated) return null;
  return new Set(j.tree.filter(x => x.type === 'blob').map(x => x.path));
}

async function ktChay({ im } = {}) {
  if (KT.dang) return; KT.dang = true;
  const loi = [], tom = {}, moi = [];
  const bao = t => { KT.buoc = t; veKT(); };
  try {
    bao('Đang tải danh sách rà…');
    const mf = await ktJson('kiem-tra-web.json?t=' + Date.now());
    if (!mf || !mf.bo) throw new Error('Chưa có file kiem-tra-web.json');
    const cay = {}, nho = new Map(), coFile = async p => {
      const [r, ...ds] = p.split('/'), rest = ds.join('/');
      if (!(r in cay)) cay[r] = await ktCay(r);
      if (cay[r]) return cay[r].has(rest);
      if (!nho.has(p)) nho.set(p, ktCo(KT_GOC + p));
      return nho.get(p);
    };
    for (const [repo, ten] of KT_BO) {
      bao(`Đang rà ${ten}…`);
      const t = tom[repo] = { ten, trang: 0, file: 0 };
      const ds = (mf.bo || {})[repo] || {};
      if (!(repo in cay)) cay[repo] = await ktCay(repo);
      const live = await ktCo(KT_GOC + repo + '/');
      if (live === false) loi.push({ repo, chu: 'Trang chủ của bộ bài không mở được (GitHub Pages lỗi?)', url: KT_GOC + repo + '/' });
      for (const [trang, refs] of Object.entries(ds)) {
        t.trang++;
        const co = await coFile(repo + '/' + trang);
        if (co === false) { loi.push({ repo, chu: `Trang ${trang} không còn trên GitHub (bị xoá hoặc đổi tên)` }); continue; }
        for (const p of refs) {
          t.file++;
          if (await coFile(p) === false) loi.push({ repo, url: KT_GOC + repo + '/' + trang, chu: `${trang} cần file ${p} nhưng không thấy` });
        }
      }
      if (cay[repo]) [...cay[repo]].filter(p => p.endsWith('.html') && !(p in ds)).forEach(p => moi.push(repo + '/' + p));
    }
    KT.kq = { luc: new Date().toISOString(), loi: loi.slice(0, 300), tom, moi: moi.slice(0, 60), mf: mf.tao };
    try { await luuCaiDat('kiem_tra_web', KT.kq); } catch (e) { }
    if (!im) toast(loi.length ? `Rà xong: ${loi.length} lỗi cần xem` : 'Rà xong: web bài giảng không có lỗi ✓');
  } catch (e) { if (!im) toast('Chưa rà được: ' + esc(e.message || e), 'loi'); }
  finally { KT.dang = false; KT.buoc = ''; }
  veKT(); if (typeof veCanLam === 'function') veCanLam();
}
function veKT() { const el = document.querySelector('.kt-khung'); if (el) el.outerHTML = khungKT(); }
function khungKT() {
  const k = ktKq(), nhom = {};
  (k && k.loi || []).forEach(x => (nhom[x.repo] = nhom[x.repo] || []).push(x));
  return `<div class="kt-khung">
    <div class="nhom-nut trai"><button class="nut chinh" data-act="kt-chay" ${KT.dang ? 'disabled' : ''}>${KT.dang ? esc(KT.buoc || 'Đang rà…') : '⟳ Rà lại ngay'}</button>
      ${k ? `<span class="mo nho">Lần rà gần nhất: ${esc(new Date(k.luc).toLocaleString('vi-VN'))}</span>` : ''}</div>
    ${!k ? `<p class="mo">Chưa rà lần nào. Bấm “Rà lại ngay” (khoảng nửa phút).</p>` : `
    <table class="bang kt-bang"><thead><tr><th>Bộ bài</th><th>Trang</th><th>File được gọi</th><th>Kết quả</th></tr></thead><tbody>
      ${KT_BO.map(([r, ten]) => { const t = (k.tom || {})[r], n = (nhom[r] || []).length; return `<tr><td>${esc(ten)}</td><td>${t ? t.trang : '–'}</td><td>${t ? t.file : '–'}</td><td>${n ? `<b class="do-chu">${n} lỗi</b>` : t ? '<span class="xanh-chu">✓ ổn</span>' : '–'}</td></tr>`; }).join('')}
    </tbody></table>
    ${Object.keys(nhom).length ? Object.entries(nhom).map(([r, ds]) => `<details open><summary><b>${esc(ktTen(r))}</b> · ${ds.length} lỗi</summary><ul class="kt-loi">${ds.slice(0, 60).map(x => `<li>${esc(x.chu)}${x.url ? ` · <a href="${esc(x.url)}" target="_blank" rel="noopener">mở trang</a>` : ''}</li>`).join('')}</ul></details>`).join('')
      : '<p class="xanh-chu">✓ Không thấy trang hỏng hay file thiếu.</p>'}
    ${(k.moi || []).length ? `<details><summary class="mo nho">${k.moi.length} trang mới chưa có trong danh sách rà</summary><p class="mo nho">${k.moi.map(esc).join(' · ')}</p><p class="mo nho">Thầy nhắn em cập nhật danh sách rà khi tiện.</p></details>` : ''}
    <p class="mo nho">Link file nghe trên Google Drive không kiểm được từ trình duyệt, Thầy để ý học viên báo nhé.</p>`}
  </div>`;
}
function moKT() { moHop({ tieuDe: '🩺 Kiểm tra web bài giảng', rong: true, noiDung: khungKT() }); }
/* tự chạy ngầm mỗi tuần khi mở app */
function ktTuDong() {
  const k = caiDat('kiem_tra_web', null);
  if (k && Date.now() - new Date(k.luc).getTime() < 7 * 864e5) return;
  setTimeout(() => { if (!KT.dang && !document.hidden) ktChay({ im: true }); }, 25000);
}
const HD_KTW = { 'kt-mo': () => moKT(), 'kt-chay': () => ktChay() };
HD_THEM.push(HD_KTW);
