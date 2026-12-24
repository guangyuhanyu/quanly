/* =========================================================
   THỐNG KÊ TRUY CẬP (mục Trang chủ) – dữ liệu từ bảng truy_cap do tai-nguyen/js/thong-ke.js ghi
   (trang chủ, Lớp của tôi, Đăng ký). Máy Thầy đã mở web quản lý thì không bị đếm.
   ========================================================= */
try { localStorage.setItem('gy_khong_dem', '1'); } catch (e) { }
const TKX = { ngay: 30, ds: null, dang: false };
const TK_TRANG = { '/': 'Trang chủ', '/lop/': 'Lớp của tôi', '/dangky/': 'Đăng ký học' };
const tkGio = s => { s = Math.round(s || 0); if (s < 60) return s + ' giây'; const m = Math.floor(s / 60), g = s % 60; return m < 60 ? `${m} phút${g ? ' ' + g + ' giây' : ''}` : `${Math.floor(m / 60)} giờ ${m % 60} phút`; };
const tkNgayVN = d => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });

async function tkTai() {
  const o = document.getElementById('tk-hop'); if (!o) return;
  if (!coSupa()) { o.innerHTML = '<p class="mo">Cần đăng nhập Supabase để xem thống kê.</p>'; return; }
  o.innerHTML = '<p class="mo">Đang tải thống kê…</p>';
  const tu = new Date(Date.now() - TKX.ngay * 864e5).toISOString();
  const { data, error } = await DBX.sb.from('truy_cap').select('vid,sid,trang,nguon,thiet_bi,bat_dau,giay').gte('bat_dau', tu).order('bat_dau', { ascending: false }).limit(20000);
  if (error) { o.innerHTML = `<p class="canh-bao">Không tải được thống kê: ${esc(error.message || '')}</p>`; return; }
  TKX.ds = data || []; tkVe();
}

function tkVe() {
  const o = document.getElementById('tk-hop'); if (!o) return;
  const ds = TKX.ds || [];
  const nut = `<div class="tk-loc">${[[7, '7 ngày'], [30, '30 ngày'], [90, '90 ngày']].map(([n, t]) => `<button class="nut nho ${TKX.ngay === n ? 'chinh' : ''}" data-tk-ngay="${n}">${t}</button>`).join('')}<button class="nut nho" data-tk-tai>↻ Tải lại</button></div>`;
  if (!ds.length) { o.innerHTML = nut + '<p class="mo">Chưa có lượt truy cập nào trong khoảng này. Số liệu bắt đầu được ghi từ 24/12/2026; máy của Thầy không bị tính.</p>'; return; }
  const nguoi = new Set(ds.map(x => x.vid)).size;
  const phien = new Map(); ds.forEach(x => { const p = phien.get(x.sid) || { giay: 0, vid: x.vid }; p.giay += x.giay || 0; phien.set(x.sid, p); });
  const ps = [...phien.values()], tb = ps.reduce((s, p) => s + p.giay, 0) / ps.length, roi = ps.filter(p => p.giay < 10).length / ps.length;
  const ngayCua = {}; ds.forEach(x => { (ngayCua[x.vid] = ngayCua[x.vid] || new Set()).add(tkNgayVN(x.bat_dau)); });
  const quayLai = Object.values(ngayCua).filter(s => s.size > 1).length;
  const dem = k => { const m = {}; ds.forEach(x => { const v = (typeof k === 'function' ? k(x) : x[k]) || 'Khác'; m[v] = (m[v] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const thanh = (ds2, mau) => { const max = Math.max(...ds2.map(x => x[1])); return ds2.map(([t, n]) => `<div class="tk-dong"><span class="tk-ten">${esc(t)}</span><span class="tk-thanh"><i style="width:${Math.max(3, n / max * 100)}%;background:${mau}"></i></span><b>${n}</b><small>${Math.round(n / ds.length * 100)}%</small></div>`).join(''); };
  /* theo ngày */
  const ngay = []; for (let i = TKX.ngay - 1; i >= 0; i--) ngay.push(tkNgayVN(Date.now() - i * 864e5));
  const theoNgay = {}; ds.forEach(x => { const d = tkNgayVN(x.bat_dau); theoNgay[d] = (theoNgay[d] || 0) + 1; });
  const maxN = Math.max(1, ...ngay.map(d => theoNgay[d] || 0));
  const cot = ngay.map(d => `<div class="tk-cot" title="${ngayVN(d)}: ${theoNgay[d] || 0} lượt"><i style="height:${(theoNgay[d] || 0) / maxN * 100}%"></i></div>`).join('');
  /* giờ cao điểm */
  const gio = Array(24).fill(0); ds.forEach(x => { gio[Number(new Date(x.bat_dau).toLocaleString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', hour12: false })) % 24]++; });
  const maxG = Math.max(1, ...gio), gioDinh = gio.indexOf(Math.max(...gio));
  /* thời lượng theo trang */
  const tgTrang = {}; ds.forEach(x => { const t = TK_TRANG[x.trang] || x.trang; (tgTrang[t] = tgTrang[t] || []).push(x.giay || 0); });
  o.innerHTML = nut + `
    <div class="tk-so">
      <div><b>${ds.length}</b><span>Lượt truy cập</span></div>
      <div><b>${nguoi}</b><span>Người xem</span><small>${quayLai} người quay lại</small></div>
      <div><b>${tkGio(tb)}</b><span>Thời gian xem TB / lượt</span></div>
      <div><b>${Math.round(roi * 100)}%</b><span>Rời ngay (dưới 10 giây)</span></div>
    </div>
    <h4>Lượt truy cập theo ngày</h4>
    <div class="tk-bieu">${cot}</div><div class="tk-truc"><span>${ngayVN(ngay[0])}</span><span>${ngayVN(ngay[ngay.length - 1])}</span></div>
    <div class="tk-luoi">
      <div><h4>Nguồn truy cập</h4>${thanh(dem('nguon'), '#CF3D2F')}</div>
      <div><h4>Trang được xem</h4>${thanh(dem(x => TK_TRANG[x.trang] || x.trang), '#425961')}
        <p class="mo nho" style="margin-top:6px">${Object.entries(tgTrang).map(([t, a]) => `${esc(t)}: TB ${tkGio(a.reduce((s, v) => s + v, 0) / a.length)}`).join(' · ')}</p></div>
      <div><h4>Thiết bị</h4>${thanh(dem('thiet_bi'), '#AEA56B')}</div>
      <div><h4>Giờ truy cập (giờ VN)</h4><div class="tk-gio">${gio.map((n, h) => `<div title="${h}h: ${n} lượt"><i style="height:${n / maxG * 100}%"></i><small>${h % 3 ? '' : h}</small></div>`).join('')}</div>
        <p class="mo nho" style="margin-top:6px">Đông nhất khoảng <b>${gioDinh}h–${gioDinh + 1}h</b>.</p></div>
    </div>
    <p class="mo nho">Không lưu tên, email hay IP: mỗi trình duyệt chỉ có một mã ngẫu nhiên. Máy của Thầy không bị tính. Muốn biết lượt đến từ bài đăng nào, Thầy gắn thêm <code>?src=ten-nguon</code> vào link, ví dụ <code>guangyuhanyu.github.io/?src=story-zalo</code>.</p>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-tk-ngay],[data-tk-tai]'); if (!b) return;
  if (b.dataset.tkNgay) TKX.ngay = Number(b.dataset.tkNgay); tkTai();
});
