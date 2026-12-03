/* =========================================================
   BẢN 10.0 · "Có gì mới" + tự kiểm tra bản + thử khôi phục sao lưu
   ========================================================= */
const BAN_WEB = '10.0';
const CO_GI_MOI = [
  ['🔢', 'Mã lớp & trình độ thống nhất', 'Kèm 26K128…, nhóm 26N112… · H1–H9, C1–C6, Q1–Q5, V1–V2, GT. PNG ghi đúng tên lớp.'],
  ['🔑', 'Mã học viên ngay trong web', 'Đóng tiền là mở cả quyển, hạn tự tính, đồng bộ lên Sheet. Mã 8 số cũng vào được "Lớp của tôi".'],
  ['🧭', 'Học viên mới · Gia hạn', 'Sau khi tạo lớp / ghi thu, web nhắc từng bước: PNG, tin nhắn, gửi mã.'],
  ['✅', 'Điểm danh & Tổng kết khoá', 'Tick bạn vắng ngay trong buổi; PNG tổng kết khoá gửi học viên.'],
  ['📝', 'Bài nộp', 'Đọc bài học viên làm trên web, nghe ghi âm, ghi nhận xét vào Sheet, email báo bài mới.'],
  ['📒', 'Sổ từ cần ôn', 'Từ học viên quên tự vào sổ, ôn 1·3·7 ngày, kiểm tra miệng, ảnh nền từ cần ôn.'],
  ['🖼', 'Ảnh tóm tắt bài (lớp giao tiếp)', 'Tải zip 1 lần, gửi đúng bài bằng Chia sẻ (iPhone) hoặc Copy (Mac).'],
  ['🗓', 'Tìm ngày nghỉ', 'Lịch → Giờ trống → Tìm ngày nghỉ: gợi ý ngày dễ nghỉ, giờ thay thế, tin mời đổi lịch.'],
  ['📜', 'Tổng kết tháng / năm', 'Tách Dạy học và Cá nhân, xem theo tháng hoặc cả năm.'],
  ['🪶', 'Web nhẹ hơn', 'Biểu đồ và bản đồ chỉ tải khi mở trang cần dùng.'],
];
function moCoGiMoi() {
  moHop({ tieuDe: `✨ Có gì mới ở bản ${BAN_WEB}`, rong: true,
    noiDung: `<ul class="cgm">${CO_GI_MOI.map(([i, t, m]) => `<li><span>${i}</span><div><b>${t}</b><small class="mo">${m}</small></div></li>`).join('')}</ul>`,
    nut: [{ chu: 'Đã hiểu', kieu: 'chinh', bam: () => { try { localStorage.setItem('gyq_ban_xem', BAN_WEB); } catch (e) { } } }] });
}
function nhacCoGiMoi() { try { if (localStorage.getItem('gyq_ban_xem') !== BAN_WEB) setTimeout(moCoGiMoi, 1500); } catch (e) { } }

/* so bản đang chạy với bản trên mạng → có bản mới thì mời tải lại */
async function kiemTraBan() {
  try {
    const t = await (await fetch('index.html?k=' + Date.now(), { cache: 'no-store' })).text();
    const m = /Bản\s+(\d+\.\d+)/.exec(t);
    if (m && m[1] !== BAN_WEB && Number(m[1]) > Number(BAN_WEB)) {
      const n = document.createElement('div'); n.className = 'ban-moi-bao';
      n.innerHTML = `Đã có bản ${m[1]} · <button class="nut nho chinh">Tải lại</button>`;
      n.querySelector('button').onclick = async () => { try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('gyq-') && k !== 'gyq-ban-do').map(k => caches.delete(k))); } catch (e) { } location.reload(); };
      document.body.appendChild(n);
    }
  } catch (e) { }
}

/* thử khôi phục: đọc file sao lưu, kiểm tra đầy đủ, KHÔNG ghi gì */
async function thuKhoiPhuc(file) {
  try {
    const du = JSON.parse(await file.text()), sach = lamSachSaoLuu(du);
    const bang = BANG.filter(t => t !== 'cai_dat' || Array.isArray(du[t]));
    const dong = bang.map(t => { const f = Array.isArray(du[t]) ? du[t].length : null, h = (S[t] || []).length; return { t, f, h, bo: (sach._boQua || {})[t] || 0 }; });
    const thieu = dong.filter(x => x.f === null && x.h > 0);
    const ngay = du._luc || du.ngay_sao_luu || (file.lastModified ? new Date(file.lastModified).toISOString() : '');
    moHop({ tieuDe: '🧪 Thử khôi phục (không ghi đè)', rong: true,
      noiDung: `<p>File <b>${esc(file.name)}</b>${ngay ? ` · ${new Date(ngay).toLocaleString('vi-VN')}` : ''} đọc được ✓. Em chỉ kiểm tra, <b>không thay</b> dữ liệu đang dùng.</p>
        <table class="bang gon"><thead><tr><th>Bảng</th><th class="phai">Trong file</th><th class="phai">Đang dùng</th><th>Ghi chú</th></tr></thead><tbody>
        ${dong.map(x => `<tr><td>${x.t}</td><td class="phai">${x.f == null ? '—' : x.f}</td><td class="phai">${x.h}</td><td class="mo nho">${x.f == null ? (x.h ? '⚠ file không có bảng này (khôi phục sẽ giữ nguyên bảng hiện tại)' : '') : x.bo ? `bỏ ${x.bo} dòng mồ côi` : x.f < x.h ? 'file cũ hơn hiện tại' : '✓'}</td></tr>`).join('')}
        </tbody></table>
        <p class="${thieu.length ? 'canh-bao' : 'mo nho'}">${thieu.length ? 'File thiếu vài bảng – vẫn khôi phục được, các bảng đó giữ nguyên.' : 'Bản sao lưu đầy đủ, khi cần khôi phục là dùng được.'}</p>`,
      nut: [{ chu: 'Đóng', kieu: 'chinh', bam: () => {} }] });
  } catch (e) { moHop({ tieuDe: '🧪 Thử khôi phục', noiDung: `<p class="bao-loi">File này không đọc được (${esc(e.message)}). Thầy tải bản sao lưu mới nhé.</p>`, nut: [{ chu: 'Đóng', bam: () => {} }] }); }
}
document.addEventListener('change', e => { const el = e.target.closest('[data-thu-kp]'); if (el && el.files[0]) { thuKhoiPhuc(el.files[0]); el.value = ''; } });
HD_THEM.push({ 'co-gi-moi': () => moCoGiMoi() });
