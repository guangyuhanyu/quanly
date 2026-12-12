/* =========================================================
   Giao diện: chủ đề màu, ảnh nền, menu tự ẩn (lưu riêng trên từng máy)
   ========================================================= */
const CHU_DE = [
  { id: 'son-thuy', ten: 'Sơn thuỷ', nhan: '#7C2C20', phu: '#FFF6E0', phuDo: 0, tron: 'color', menu: 'sang' },
  { id: 'truc-xanh', ten: 'Trúc xanh', nhan: '#3F6B4F', phu: '#7DBE95', phuDo: .35, tron: 'color', menu: 'sang' },
  { id: 'hoa-dao', ten: 'Hoa đào', nhan: '#A3445C', phu: '#F2A7BC', phuDo: .4, tron: 'color', menu: 'sang' },
  { id: 'hoang-hon', ten: 'Hoàng hôn', nhan: '#9A5B1F', phu: '#F1B865', phuDo: .4, tron: 'color', menu: 'sang' },
  { id: 'lam-ngoc', ten: 'Lam ngọc', nhan: '#2F5D86', phu: '#86BDE3', phuDo: .38, tron: 'color', menu: 'sang' },
  { id: 'tu-dang', ten: 'Tử đằng', nhan: '#6A4C93', phu: '#C3A6E6', phuDo: .38, tron: 'color', menu: 'sang' },
  { id: 'xam-xanh', ten: 'Xám xanh', nhan: '#7C2C20', phu: '#56707A', phuDo: .22, tron: 'multiply', menu: 'toi' },
  { id: 'dem-trang', ten: 'Đêm trăng', nhan: '#B07F2A', phu: '#26344F', phuDo: .55, tron: 'multiply', menu: 'toi' },
];
const MAU_NHAN = ['#7C2C20', '#A3445C', '#C0582E', '#9A5B1F', '#B08A3E', '#3F6B4F', '#2F7A73', '#2F5D86', '#6A4C93', '#2F3F46'];
/* (10.14) màu giấy (nền các khung) – mỗi bên một màu */
const GIAY = [['#FDFAF2', 'Giấy ngà'], ['#FBFBF7', 'Xuyến chỉ trắng'], ['#F6ECD2', 'Giấy tre vàng'], ['#EFE3CF', 'Giấy gai nâu'], ['#FCF1EE', 'Hồng đào'], ['#EEF4EC', 'Ngọc bích'], ['#ECF1F3', 'Lam khói'], ['#F1EDF6', 'Tử đằng']];
const GD_MAC_DINH = { luoi: true, ray: true, giay: '#FDFAF2', giayCa: '#FCF1EE', nhanCa: '#4F7A5B', style: 'co-phong', tranh: 0, chuDe: 'son-thuy', nhan: '#7C2C20', phu: '#FFF6E0', phuDo: 0, tron: 'color', kinh: .8, mo: 16, menu: 'sang', anMenu: true, anh: null };
let GD = { ...GD_MAC_DINH };
/* 4 phong cách (bản 7.7): tranh nền máy tính (pc) / điện thoại (dt), bộ icon, màu mặc định */
const STYLE = {
  'co-phong': { ten: 'Phong cảnh cổ phong', zh: '山水', icon: 'khoi', nhan: '#7C2C20', phu: '#FFF6E0', phuDo: 0, tron: 'color', menu: 'sang',
    tranh: [{ ten: 'Sơn thuỷ', pc: 'co-phong-son-thuy', dt: 'co-phong-son-thuy', vtDt: '42% 50%' }, { ten: 'Hoa đào', pc: 'co-phong-hoa-dao', dt: 'co-phong-hoa-dao', vtDt: '78% 50%' }] },
  'don-hoang': { ten: 'Đôn Hoàng', zh: '敦煌', icon: 'khoi', nhan: '#A8432F', phu: '#F4E3C3', phuDo: .42, tron: 'normal', menu: 'sang',
    tranh: [{ ten: 'Mây vàng', pc: 'don-hoang-may', dt: 'don-hoang-phi-thien', vtDt: '50% 30%' }, { ten: 'Rồng mây', pc: 'don-hoang-rong', dt: 'don-hoang-phi-thien', vtDt: '50% 30%' }] },
  'pastel': { ten: 'Pastel dễ thương', zh: '可爱', icon: 'goc', nhan: '#C0587A', phu: '#FFF6E0', phuDo: 0, tron: 'color', menu: 'sang',
    tranh: [{ ten: 'Đồng hoa', pc: 'pastel-dong-hoa', dt: 'pastel-dong-hoa', vtPc: '50% 100%', vtDt: '50% 100%' }] },
  'hien-dai': { ten: 'Đơn giản hiện đại', zh: '简约', icon: 'goc', nhan: '#2F5D86', phu: '#FFFFFF', phuDo: .25, tron: 'normal', menu: 'sang',
    tranh: [{ ten: 'Mảng màu', pc: 'hien-dai', dt: 'hien-dai' }] },
};
/* độ trong / độ mờ gợi ý cho từng phong cách: [kinh, mo] */
const GOI_Y_KINH = { 'co-phong': [.72, 6], 'don-hoang': [.7, 5], 'pastel': [.75, 8], 'hien-dai': [.8, 10] };
const styleHien = () => STYLE[GD.style] || STYLE['co-phong'];
const urlNen = t => new URL(`assets/nen/${t}.webp?v=7.7`, location.href).href;
try { Object.assign(GD, JSON.parse(localStorage.getItem('gyq_giao_dien') || '{}')); } catch (e) { }

function luuGD() { try { localStorage.setItem('gyq_giao_dien', JSON.stringify(GD)); } catch (e) { toast('Ảnh nền quá lớn, Thầy chọn ảnh nhỏ hơn giúp em', 'loi'); } }
function apDungGiaoDien() {
  const r = document.documentElement.style;
  r.setProperty('--nhan', GD.nhan);
  r.setProperty('--phu-mau', GD.phu);
  r.setProperty('--phu-do', GD.phuDo);
  r.setProperty('--phu-tron', GD.tron || 'color');
  r.setProperty('--kinh-a', GD.kinh);
  const ben = typeof benHien === 'function' ? benHien() : 'day', gi = (ben === 'ca' ? GD.giayCa || '#FCF1EE' : GD.giay || '#FDFAF2').replace('#', '');
  const rgb = [0, 2, 4].map(i => parseInt(gi.slice(i, i + 2), 16) || 250).join(',');
  r.setProperty('--kinh', `rgba(${rgb},${GD.kinh})`); r.setProperty('--kinh-dam', `rgba(${rgb},.94)`); r.setProperty('--giay', '#' + gi);
  if (ben === 'ca' && GD.nhanCa) r.setProperty('--nhan', GD.nhanCa);
  const mo = GD.mo == null ? 16 : GD.mo; r.setProperty('--mo-kinh', mo ? `blur(${mo}px) saturate(1.1)` : 'none');
  const st = styleHien(), tr = st.tranh[GD.tranh] || st.tranh[0];
  document.documentElement.dataset.style = GD.style in STYLE ? GD.style : 'co-phong';
  if (typeof apDungBoIcon === 'function') apDungBoIcon(st.icon === 'khoi');
  r.setProperty('--nen-anh', GD.anh ? `url("${GD.anh}")` : `url("${urlNen(tr.pc)}")`);
  r.setProperty('--nen-anh-dt', GD.anh ? `url("${GD.anh}")` : `url("${urlNen(tr.dt || tr.pc)}")`);
  r.setProperty('--nen-co', GD.anh ? 'cover' : tr.coPc || 'cover'); r.setProperty('--nen-vt', GD.anh ? 'center' : tr.vtPc || 'center');
  r.setProperty('--nen-vt-dt', GD.anh ? 'center' : tr.vtDt || 'center');
  const b = document.body;
  b.classList.toggle('menu-toi', GD.menu === 'toi');
  const ray = GD.ray !== false && window.innerWidth > 760; b.classList.toggle('ray', ray);
  b.classList.toggle('an-menu', !ray && !!GD.anMenu && window.innerWidth > 760);
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = GD.menu === 'toi' ? '#2F3F46' : '#F3EDE0';
}
apDungGiaoDien();
window.addEventListener('resize', () => apDungGiaoDien());

/* ---------- menu tự ẩn ---------- */
(function () {
  let hen = null;
  const mo = () => { clearTimeout(hen); document.body.classList.add('menu-mo'); };
  const dong = (cham = 350) => { clearTimeout(hen); hen = setTimeout(() => document.body.classList.remove('menu-mo'), cham); };
  document.addEventListener('DOMContentLoaded', () => {
    const vung = document.getElementById('vung-menu'), ben = document.querySelector('.thanh-ben'), tay = document.getElementById('tay-menu');
    vung.addEventListener('mouseenter', mo);
    tay.addEventListener('mouseenter', mo);
    vung.addEventListener('mouseleave', e => { if (e.clientX > 14) dong(); });
    document.addEventListener('mousemove', e => { if (document.body.classList.contains('an-menu') && document.body.classList.contains('menu-mo') && e.clientX > 280) dong(250); });
    tay.addEventListener('click', () => document.body.classList.contains('menu-mo') ? dong(0) : mo());
    ben.addEventListener('mouseenter', () => { if (document.body.classList.contains('an-menu')) mo(); });
    ben.addEventListener('mouseleave', () => { if (document.body.classList.contains('an-menu')) dong(); });
    ben.addEventListener('click', e => { if (e.target.closest('.menu a') && (document.body.classList.contains('an-menu') || window.innerWidth <= 760)) dong(150); });
    document.getElementById('man-che').addEventListener('click', () => dong(0));
  });
  window.moMenu = mo; window.dongMenu = dong;
})();

/* ---------- hộp chỉnh giao diện ---------- */
function nenThu(cd) {
  return `background:linear-gradient(0deg, ${cd.phu}${Math.round(cd.phuDo * 255).toString(16).padStart(2, '0')}, ${cd.phu}${Math.round(cd.phuDo * 255).toString(16).padStart(2, '0')}), url(assets/nen-son-thuy.svg) center/cover`;
}
function moGiaoDien() {
  const { nen } = moHop({
    tieuDe: `${ICON['giao-dien']} Giao diện của Thầy`, rong: true,
    noiDung: `<div class="gd">
      <p class="mo nho">Chỉnh tới đâu thấy ngay tới đó. Mỗi máy (MacBook, điện thoại) nhớ giao diện riêng.</p>
      <h4>Phong cách</h4>
      <div class="gd-style">${Object.entries(STYLE).map(([id, st]) => `<button class="gd-st ${GD.style === id ? 'on' : ''}" data-gd-style="${id}"><span class="gd-st-xem" style="background-image:url('${urlNen(st.tranh[0].pc)}')"></span><b>${st.ten}</b><small>${st.zh} · icon ${st.icon === 'khoi' ? 'khối' : 'màu'}</small></button>`).join('')}</div>
      ${styleHien().tranh.length > 1 ? `<div class="gd-dong gd-tranh"><span class="mo nho">Tranh nền:</span>${styleHien().tranh.map((t, i) => `<button class="nut nho ${(GD.tranh || 0) === i && !GD.anh ? 'chinh' : ''}" data-tranh="${i}">${t.ten}</button>`).join('')}</div>` : ''}
      <h4>Màu chủ đề</h4>
      <div class="gd-chu-de">${CHU_DE.map(cd => `<button class="gd-the ${GD.chuDe === cd.id ? 'on' : ''}" data-cd="${cd.id}">
        <span class="gd-xem" style="${nenThu(cd)}"><i style="background:${cd.menu === 'toi' ? '#2F3F46' : 'rgba(255,252,244,.85)'}"></i><b style="background:${cd.nhan}"></b></span>${cd.ten}</button>`).join('')}</div>
      <div class="gd-giay">
        <div><h4>🏮 Màu giấy bên Dạy học</h4><div class="gd-mau gd-giay-ds">${GIAY.map(([m, t]) => `<button data-giay="giay" data-v="${m}" title="${t}" style="--m:${m}" class="${(GD.giay || '#FDFAF2').toLowerCase() === m.toLowerCase() ? 'on' : ''}"></button>`).join('')}<label class="gd-tu-chon" title="Tự chọn màu giấy"><input type="color" data-gd="giay" value="${GD.giay || '#FDFAF2'}"><span>+</span></label></div></div>
        <div><h4>🌿 Màu giấy bên Cá nhân</h4><div class="gd-mau gd-giay-ds">${GIAY.map(([m, t]) => `<button data-giay="giayCa" data-v="${m}" title="${t}" style="--m:${m}" class="${(GD.giayCa || '#FCF1EE').toLowerCase() === m.toLowerCase() ? 'on' : ''}"></button>`).join('')}<label class="gd-tu-chon" title="Tự chọn màu giấy"><input type="color" data-gd="giayCa" value="${GD.giayCa || '#FCF1EE'}"><span>+</span></label></div>
          <h4>🌿 Màu nhấn bên Cá nhân</h4><div class="gd-mau">${['#4F7A5B', '#A3445C', '#2F7A73', '#6A4C93', '#9A5B1F'].map(m => `<button data-nhan-ca="${m}" style="--m:${m}" class="${GD.nhanCa === m ? 'on' : ''}"></button>`).join('')}<button data-nhan-ca="" title="Giống bên Dạy học" class="gd-giong ${GD.nhanCa ? '' : 'on'}">=</button><label class="gd-tu-chon"><input type="color" data-gd="nhanCa" value="${GD.nhanCa || '#4F7A5B'}"><span>+</span></label></div></div>
      </div>
      <div class="gd-luoi">
        <div><h4>Màu nhấn <small class="mo">(nút, tiêu đề, số liệu)</small></h4>
          <div class="gd-mau">${MAU_NHAN.map(m => `<button data-nhan="${m}" style="--m:${m}" class="${GD.nhan === m ? 'on' : ''}"></button>`).join('')}<label class="gd-tu-chon" title="Tự chọn màu"><input type="color" data-gd="nhan" value="${GD.nhan}"><span>+</span></label></div></div>
        <div><h4>Màu phủ lên nền</h4>
          <div class="gd-dong"><input type="color" data-gd="phu" value="${GD.phu}"><input type="range" min="0" max="0.8" step="0.02" data-gd="phuDo" value="${GD.phuDo}"><span class="mo nho">đậm nhạt</span></div></div>
        <div><h4>Độ trong của khung <small class="mo">(gợi ý 65–75%)</small></h4>
          <div class="gd-dong"><span class="mo nho">trong</span><input type="range" min="0.3" max="0.97" step="0.01" data-gd="kinh" value="${GD.kinh}"><span class="mo nho">đặc</span></div>
          <h4>Làm mờ tranh sau khung <small class="mo">(gợi ý 4–8)</small></h4>
          <div class="gd-dong"><span class="mo nho">rõ tranh</span><input type="range" min="0" max="20" step="1" data-gd="mo" value="${GD.mo == null ? 16 : GD.mo}"><span class="mo nho">mờ</span></div>
          <div class="gd-dong"><button class="nut nho" data-gd-goi-y>✦ Dùng mức gợi ý</button><button class="nut nho" data-act="ngam-tranh" data-dong-hop="1">🖼 Ngắm tranh</button></div></div>
        <div><h4>Ảnh nền</h4>
          <div class="gd-dong"><label class="nut nho">${ICON['tai-anh']} Chọn ảnh của Thầy<input type="file" accept="image/*" hidden data-gd-anh></label>
          ${GD.anh ? '<button class="nut nho" data-gd-bo-anh>Về tranh của phong cách</button>' : `<span class="mo nho">Đang dùng tranh “${(styleHien().tranh[GD.tranh] || styleHien().tranh[0]).ten}”</span>`}</div></div>
        <div><h4>Thanh menu</h4>
          <div class="phan-doan"><button data-menu="sang" class="${GD.menu === 'sang' ? 'on' : ''}">Sáng</button><button data-menu="toi" class="${GD.menu === 'toi' ? 'on' : ''}">Tối</button></div>
          <label class="hop-chon-dong gd-an"><input type="checkbox" data-gd-ray ${GD.ray !== false ? 'checked' : ''}> Thanh icon hẹp (rê chuột vào để hiện chữ)</label>
          <label class="hop-chon-dong gd-an"><input type="checkbox" data-gd-an ${GD.anMenu ? 'checked' : ''}> Tự ẩn hẳn, chỉ hiện khi rê chuột sát mép trái (khi tắt thanh icon)</label>
          <label class="hop-chon-dong gd-an"><input type="checkbox" data-gd-luoi ${GD.luoi !== false ? 'checked' : ''}> Trang Hôm nay (Dạy học) dạng lưới vừa 1 màn hình</label></div>
      </div>
    </div>`,
    nut: [{ chu: 'Về mặc định', trai: true, bam: () => { const st = GD.style; GD = { ...GD_MAC_DINH, style: st, nhan: STYLE[st].nhan, phu: STYLE[st].phu, phuDo: STYLE[st].phuDo, tron: STYLE[st].tron }; luuGD(); apDungGiaoDien(); moGiaoDien(); } }, { chu: 'Xong', kieu: 'chinh', bam: () => { } }],
    khiMo: n => {
      const capNhat = () => { luuGD(); apDungGiaoDien(); };
      n.addEventListener('click', e => {
        const sb = e.target.closest('[data-gd-style]'); if (sb) { const st = STYLE[sb.dataset.gdStyle]; Object.assign(GD, { style: sb.dataset.gdStyle, tranh: 0, anh: null, nhan: st.nhan, phu: st.phu, phuDo: st.phuDo, tron: st.tron, menu: st.menu, kinh: GOI_Y_KINH[sb.dataset.gdStyle][0], mo: GOI_Y_KINH[sb.dataset.gdStyle][1] }); luuGD(); toast('Đang đổi phong cách…'); setTimeout(() => location.reload(), 350); return; }
        if (e.target.closest('[data-gd-goi-y]')) { const g = GOI_Y_KINH[GD.style] || GOI_Y_KINH['co-phong']; GD.kinh = g[0]; GD.mo = g[1]; capNhat(); $('[data-gd=kinh]', n).value = g[0]; $('[data-gd=mo]', n).value = g[1]; return; }
        if (e.target.closest('[data-act=ngam-tranh]')) { n.querySelector('[data-dong]') && n.querySelector('[data-dong]').click(); }
        const tb = e.target.closest('[data-tranh]'); if (tb) { GD.tranh = Number(tb.dataset.tranh); GD.anh = null; capNhat(); $$('[data-tranh]', n).forEach(x => x.classList.toggle('chinh', x === tb)); return; }
        const cd = e.target.closest('[data-cd]'); if (cd) { const c = CHU_DE.find(x => x.id === cd.dataset.cd); Object.assign(GD, { chuDe: c.id, nhan: c.nhan, phu: c.phu, phuDo: c.phuDo, tron: c.tron, menu: c.menu }); capNhat(); $$('[data-cd]', n).forEach(x => x.classList.toggle('on', x === cd)); $('[data-gd=phu]', n).value = c.phu; $('[data-gd=phuDo]', n).value = c.phuDo; $$('[data-menu]', n).forEach(x => x.classList.toggle('on', x.dataset.menu === c.menu)); $$('[data-nhan]', n).forEach(x => x.classList.toggle('on', x.dataset.nhan === c.nhan)); return; }
        const gb = e.target.closest('[data-giay]'); if (gb) { GD[gb.dataset.giay] = gb.dataset.v; capNhat(); $$(`[data-giay=${gb.dataset.giay}]`, n).forEach(x => x.classList.toggle('on', x === gb)); return; }
        const nc = e.target.closest('[data-nhan-ca]'); if (nc) { GD.nhanCa = nc.dataset.nhanCa; capNhat(); $$('[data-nhan-ca]', n).forEach(x => x.classList.toggle('on', x === nc)); return; }
        const mn = e.target.closest('[data-nhan]'); if (mn) { GD.nhan = mn.dataset.nhan; capNhat(); $$('[data-nhan]', n).forEach(x => x.classList.toggle('on', x === mn)); return; }
        const me = e.target.closest('[data-menu]'); if (me) { GD.menu = me.dataset.menu; capNhat(); $$('[data-menu]', n).forEach(x => x.classList.toggle('on', x === me)); return; }
        if (e.target.closest('[data-gd-bo-anh]')) { GD.anh = null; capNhat(); n.querySelector('[data-dong]').click(); moGiaoDien(); }
      });
      $$('[data-gd]', n).forEach(inp => inp.addEventListener('input', () => { const k = inp.dataset.gd; GD[k] = inp.type === 'range' ? Number(inp.value) : inp.value; if (k === 'phu' && !GD.phuDo) { GD.phuDo = .3; $('[data-gd=phuDo]', n).value = .3; } if (k === 'phu') GD.tron = 'color'; capNhat(); }));
      $('[data-gd-an]', n).addEventListener('change', e => { GD.anMenu = e.target.checked; capNhat(); });
      $('[data-gd-ray]', n).addEventListener('change', e => { GD.ray = e.target.checked; capNhat(); });
      $('[data-gd-luoi]', n).addEventListener('change', e => { GD.luoi = e.target.checked; capNhat(); if (typeof ve === 'function') ve(); });
      $('[data-gd-anh]', n).addEventListener('change', async e => {
        const f = e.target.files[0]; if (!f) return;
        try { GD.anh = await nenAnh(f); GD.phuDo = Math.min(GD.phuDo, .15); capNhat(); toast('Đã đổi ảnh nền ✓'); n.querySelector('[data-dong]').click(); moGiaoDien(); } catch (er) { baoLoi(er); }
      });
    },
  });
  nen.querySelector('.hop').classList.add('hop-gd');
}
/* thu nhỏ ảnh để lưu gọn trong trình duyệt */
function nenAnh(file) {
  return new Promise((res, rej) => {
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 1920 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', .82));
    };
    img.onerror = () => rej(new Error('Không đọc được ảnh'));
    img.src = URL.createObjectURL(file);
  });
}
