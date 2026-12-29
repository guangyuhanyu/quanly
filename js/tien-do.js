/* =========================================================
   TIẾN ĐỘ XEM BÀI (10.43) – học viên mở được bài trên web bài học thì gy-auth.js ghi vào bảng xem_bai.
   Nút 📖 trên thẻ lớp → bảng từng học viên: đã xem bài nào, lần gần nhất khi nào.
   ========================================================= */
const TD_TEN = { h1: 'HSK 1', h2: 'HSK 2', h3: 'HSK 3', h4: 'HSK 4', q1: 'Quyển 1', q2: 'Quyển 2', q3: 'Quyển 3', q4: 'Quyển 4', q5: 'Quyển 5', q6: 'Quyển 6', lop: 'Trang lớp' };
const tdBaiSo = t => { const m = t.match(/bai[-_]?(\d+)/i); return m && !/on-tap|kiem-tra|thi/i.test(t) ? +m[1] : null; };
const tdKieu = t => { t = t.toLowerCase(); return /bai-giang/.test(t) ? 'bài giảng' : /phien-am/.test(t) ? 'bài học' : /luyen-tap/.test(t) ? 'luyện tập' : /nhan-dien/.test(t) ? 'chữ Hán' : /on-tap/.test(t) ? 'ôn tập' : /thi|kiem-tra|de-/.test(t) ? 'thi thử' : 'bài'; };
const tdNgay = s => { const a = new Date(s), h = new Date(); a.setHours(0, 0, 0, 0); h.setHours(0, 0, 0, 0); const d = Math.round((h - a) / 864e5); return d <= 0 ? 'hôm nay' : d === 1 ? 'hôm qua' : d + ' ngày trước'; };
async function moTienDo(lopId) {
  const L = lopTheoId(lopId), ds = hvCuaLop(lopId);
  const h = moHop({ tieuDe: `📖 Tiến độ xem bài · ${esc(L ? L.ten : '')}`, rong: true, noiDung: '<p class="mo">Đang tải…</p>', nut: [{ chu: 'Đóng', bam: () => { } }] });
  const n = h.nen.querySelector('.hop-than') || h.nen;
  if (!coSupa() || !ds.length) { n.innerHTML = '<p class="mo">Cần đăng nhập Supabase và lớp có học viên để xem tiến độ.</p>'; return; }
  const { data, error } = await DBX.sb.from('xem_bai').select('hoc_vien_id,khoa,trang,lan_cuoi,so_lan').in('hoc_vien_id', ds.map(x => x.id)).neq('khoa', 'lop').order('lan_cuoi', { ascending: false });
  if (error) { n.innerHTML = `<p class="mo">Chưa đọc được dữ liệu (${esc(error.message)}).</p>`; return; }
  n.innerHTML = `<p class="mo nho">Ghi nhận khi học viên mở được bài trên web bài học bằng mã của mình (mã của Thầy không tính).</p>` + ds.map(hv => {
    const r = (data || []).filter(x => x.hoc_vien_id === hv.id);
    if (!r.length) return `<div class="td-hv"><b>${esc(hv.ten_goi || hv.ho_ten)}</b><span class="mo nho"> · chưa mở bài nào</span></div>`;
    const nhom = {}; r.forEach(x => { const g = nhom[x.khoa] = nhom[x.khoa] || {}; const b = tdBaiSo(x.trang); const k = b ? 'Bài ' + b : tdKieu(x.trang); (g[k] = g[k] || []).push(tdKieu(x.trang)); });
    return `<div class="td-hv"><b>${esc(hv.ten_goi || hv.ho_ten)}</b><span class="mo nho"> · gần nhất ${tdNgay(r[0].lan_cuoi)}: ${esc(TD_TEN[r[0].khoa] || r[0].khoa)}${tdBaiSo(r[0].trang) ? ' · Bài ' + tdBaiSo(r[0].trang) : ''} (${tdKieu(r[0].trang)})</span>
      ${Object.keys(nhom).sort().map(k => `<div class="td-dong"><small>${esc(TD_TEN[k] || k)}</small>${Object.keys(nhom[k]).sort((a, b) => (parseInt(a.slice(4)) || 999) - (parseInt(b.slice(4)) || 999)).map(t => `<span title="${esc([...new Set(nhom[k][t])].join(', '))}">${esc(t)} ✓</span>`).join('')}</div>`).join('')}</div>`;
  }).join('') + `<style>.td-hv{padding:10px 0;border-bottom:1px solid var(--vien,#e5e0d0)}.td-dong{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:6px}.td-dong small{min-width:62px;color:#7a8a8e}.td-dong span{border:1px solid #CFE3D4;background:#F1F8F2;color:#2F6B3A;border-radius:99px;padding:2px 9px;font-size:12.5px;font-weight:600}</style>`;
}
HD_THEM.push({ 'tien-do': el => moTienDo(+el.dataset.lop) });

/* =========================================================
   HỌC VIÊN XEM BÀI (10.92) – trang tổng: ai đã vào link nào, lúc nào (mọi lớp, mọi quyển)
   ========================================================= */
const XB = { ds: null, dang: false, loc: '7', hv: '', sach: '', luc: 0 };
async function xbTai() {
  if (XB.dang || !coSupa()) return; XB.dang = true;
  try {
    const { data, error } = await DBX.sb.from('xem_bai').select('hoc_vien_id,khoa,trang,lan_dau,lan_cuoi,so_lan').order('lan_cuoi', { ascending: false }).limit(3000);
    if (error) throw error; XB.ds = data || []; XB.loi = '';
  } catch (e) { XB.loi = e.message || String(e); XB.ds = XB.ds || []; }
  XB.dang = false; XB.luc = Date.now(); if ((location.hash || '').includes('xem-bai')) ve();
}
const xbGio = s => { const d = new Date(s); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const xbNgayKey = s => { const d = new Date(s); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function xbTenTrang(x) { if (x.khoa === 'lop') return ({ tq: 'Tổng quan', lich: 'Lịch học', bt: 'Bài tập', tl: 'Tài liệu', tv: 'Cả lớp', hs: 'Hồ sơ' })[x.trang] || x.trang; const m = /on-tap-tu-vung-bai(\d+)/i.exec(x.trang); if (m) return 'Bài ' + m[1] + ' · ôn từ vựng'; const b = tdBaiSo(x.trang); return (b ? 'Bài ' + b + ' · ' : '') + tdKieu(x.trang); }
function vXemBai() {
  if (!XB.ds || Date.now() - XB.luc > 60e3) setTimeout(xbTai, 0);
  const ten = id => { const h = hvTheoId(id); return h ? (h.ten_goi || h.ho_ten) : 'Học viên #' + id; };
  const moc = XB.loc === 'tat' ? 0 : Date.now() - Number(XB.loc) * 864e5;
  const homNayKey = xbNgayKey(new Date());
  let ds = (XB.ds || []).filter(x => XB.loc === '0' ? xbNgayKey(x.lan_cuoi) === homNayKey : new Date(x.lan_cuoi).getTime() >= moc);
  if (XB.hv) ds = ds.filter(x => String(x.hoc_vien_id) === XB.hv);
  if (XB.sach) ds = ds.filter(x => x.khoa === XB.sach);
  const coHv = [...new Set((XB.ds || []).map(x => x.hoc_vien_id))].map(id => ({ id, t: ten(id) })).sort((a, b) => a.t.localeCompare(b.t, 'vi'));
  const coSach = [...new Set((XB.ds || []).map(x => x.khoa))].sort();
  /* tóm tắt theo học viên */
  const theoHv = {}; ds.forEach(x => { const g = theoHv[x.hoc_vien_id] = theoHv[x.hoc_vien_id] || { n: 0, cuoi: x.lan_cuoi, sach: new Set() }; g.n++; g.sach.add(TD_TEN[x.khoa] || x.khoa); });
  /* học viên đang học mà chưa vào bài trong khoảng này */
  const dangHoc = new Set(); (S.lop || []).forEach(L => { if (L.trang_thai && /kết thúc|xong|nghỉ/i.test(L.trang_thai)) return; hvCuaLop(L.id).forEach(h => dangHoc.add(h.id)); });
  const chuaVao = XB.hv || XB.sach ? [] : [...dangHoc].filter(id => !theoHv[id]).map(ten).sort((a, b) => a.localeCompare(b, 'vi'));
  /* nhật ký theo ngày */
  const ngay = {}; ds.forEach(x => (ngay[xbNgayKey(x.lan_cuoi)] = ngay[xbNgayKey(x.lan_cuoi)] || []).push(x));
  const tenNgay = k => { const d = tdNgay(k + 'T12:00:00'); const [y, m, dd] = k.split('-'); return (d === 'hôm nay' ? 'Hôm nay' : d === 'hôm qua' ? 'Hôm qua' : '') + (d === 'hôm nay' || d === 'hôm qua' ? ' · ' : '') + `${dd}/${m}`; };
  const chip = (v, c) => `<button data-act="xb-loc" data-v="${v}" class="${XB.loc === v ? 'on' : ''}">${c}</button>`;
  return `<section class="the-giay xb">
    <h2>📖 Học viên xem bài</h2>
    <p class="mo nho">Ghi nhận mỗi khi học viên mở bài trên web bài học bằng mã của mình (mã của Thầy không tính). “Lượt” tính lại khi cách nhau từ 30 phút.</p>
    <nav class="phan-doan">${chip('0', 'Hôm nay')}${chip('7', '7 ngày')}${chip('30', '30 ngày')}${chip('tat', 'Tất cả')}</nav>
    <div class="xb-loc">
      <select data-xb="hv"><option value="">Tất cả học viên</option>${coHv.map(h => `<option value="${h.id}" ${XB.hv === String(h.id) ? 'selected' : ''}>${esc(h.t)}</option>`).join('')}</select>
      <select data-xb="sach"><option value="">Tất cả quyển</option>${coSach.map(k => `<option value="${k}" ${XB.sach === k ? 'selected' : ''}>${esc(TD_TEN[k] || k)}</option>`).join('')}</select>
      <button class="nut nho" data-act="xb-tai">⟳ Tải lại</button>
    </div>
    ${XB.loi ? `<p class="bao-loi">⚠ ${esc(XB.loi)}</p>` : ''}
    ${!XB.ds ? '<p class="mo">Đang tải…</p>' : !ds.length ? oTrong('Chưa có học viên nào mở bài trong khoảng này.') : `
    <div class="xb-tom">${Object.entries(theoHv).sort((a, b) => new Date(b[1].cuoi) - new Date(a[1].cuoi)).map(([id, g]) => `<button class="xb-the" data-act="xb-chon" data-hv="${id}"><b>${esc(ten(+id))}</b><span>${g.n} trang · ${esc([...g.sach].join(', '))}</span><small>gần nhất ${tdNgay(g.cuoi)} ${xbGio(g.cuoi)}</small></button>`).join('')}</div>
    ${Object.keys(ngay).sort().reverse().map(k => `<h3 class="xb-ngay">${tenNgay(k)}</h3><div class="xb-ds">${ngay[k].map(x => `<div class="xb-dong"><span class="xb-gio">${xbGio(x.lan_cuoi)}</span><b>${esc(ten(x.hoc_vien_id))}</b><span class="xb-sach">${esc(TD_TEN[x.khoa] || x.khoa)}</span><span>${esc(xbTenTrang(x))}</span>${x.so_lan > 1 ? `<small>${x.so_lan} lượt</small>` : ''}</div>`).join('')}</div>`).join('')}`}
    ${chuaVao.length ? `<details class="xb-chua"><summary>${chuaVao.length} học viên đang học chưa mở bài nào trong khoảng này</summary><p>${chuaVao.map(esc).join(' · ')}</p></details>` : ''}
  </section>
  <style>.xb .xb-loc{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.xb .xb-loc select{padding:7px 10px;border-radius:10px;border:1px solid var(--vien,#ddd);background:#fff;font:inherit}
  .xb-tom{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;margin:8px 0 14px}.xb-the{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;border:1px solid var(--vien,#e5e0d0);background:#FBF7EC;border-radius:12px;padding:9px 12px;cursor:pointer;font:inherit}.xb-the span{font-size:12.5px;color:#5D6F73}.xb-the small{font-size:11.5px;color:#8a7b6b}
  .xb-ngay{font:700 15px var(--f-head,Lora,serif);color:#5E1F0B;margin:14px 0 6px}.xb-dong{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;padding:7px 0;border-bottom:1px dashed var(--vien,#e5e0d0);font-size:14px}.xb-gio{font-variant-numeric:tabular-nums;color:#8a7b6b;min-width:40px}.xb-sach{color:#49717E;font-size:13px}.xb-dong small{color:#CF3D2F;font-size:12px}
  .xb-chua{margin-top:14px;font-size:13.5px;color:#5D6F73}.xb-chua summary{cursor:pointer;font-weight:600}</style>`;
}
HD_THEM.push({
  'xb-loc': el => { XB.loc = el.dataset.v; ve(); },
  'xb-tai': () => { XB.luc = 0; xbTai(); },
  'xb-chon': el => { XB.hv = XB.hv === el.dataset.hv ? '' : el.dataset.hv; ve(); }
});
document.addEventListener('change', e => { const k = e.target && e.target.dataset && e.target.dataset.xb; if (k) { XB[k] = e.target.value; ve(); } });
