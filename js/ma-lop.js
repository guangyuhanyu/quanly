/* =========================================================
   MÃ LỚP & TRÌNH ĐỘ THỐNG NHẤT (bản 10.0)
   · Mã lớp: Năm + K (kèm) / N (nhóm) + số chạy liên tục — kèm từ 128, nhóm từ 112
     VD 26K128, 26N112 → năm sau vẫn chạy tiếp 27K140…
   · Trình độ chọn từ danh sách: H1–H9 (HSK 3.0), C1–C6 (HSK 2.0), Q1–Q6 (cấp tốc),
     V1–V2 (tiếng Việt), GT (giao tiếp theo nhu cầu)
   ========================================================= */
window.HD_THEM = window.HD_THEM || [];
const MA_LOP_BD = { K: 128, N: 112 };
const Q_ZH = ['入门篇（上）', '入门篇（下）', '基础篇（上）', '基础篇（下）', '提高篇', '中级篇'];
const SO_ZH = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const CAP_DS = [
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ ma: 'H' + n, nhom: 'HSK 3.0 (New HSK)', vi: `HSK 3.0 · Cấp ${n}`, ngan: `HSK ${n}`, zh: `新HSK${SO_ZH[n]}级`, repo: n <= 4 ? 'h' + n : '' })),
  ...[1, 2, 3, 4, 5, 6].map(n => ({ ma: 'C' + n, nhom: 'HSK 2.0', vi: `HSK 2.0 · Cấp ${n}`, ngan: `HSK ${n} (2.0)`, zh: `HSK${SO_ZH[n]}级`, repo: '' })),
  ...[1, 2, 3, 4, 5, 6].map(n => ({ ma: 'Q' + n, nhom: 'Giáo trình luyện nói cấp tốc', vi: `Cấp tốc · Quyển ${n}`, ngan: `Cấp tốc Q${n}`, zh: `汉语口语速成·${Q_ZH[n - 1]}`, repo: 'q' + n })),
  { ma: 'V1', nhom: 'Tiếng Việt', vi: 'Tiếng Việt · A1', ngan: 'Tiếng Việt A1', zh: '越南语 A1', repo: '' },
  { ma: 'V2', nhom: 'Tiếng Việt', vi: 'Tiếng Việt · A2', ngan: 'Tiếng Việt A2', zh: '越南语 A2', repo: '' },
  { ma: 'GT', nhom: 'Khác', vi: 'Giao tiếp theo nhu cầu', ngan: 'Giao tiếp', zh: '实用汉语口语', repo: '' },
];
const capTheoMa = m => CAP_DS.find(c => c.ma === m) || null;
const capCua = L => (L && L.cap && capTheoMa(L.cap)) || null;
/* trình độ đọc được: ưu tiên mã chuẩn, nếu lớp cũ chưa chuyển thì dùng chữ cũ */
const nhanCap = (L, zh) => { const c = capCua(L); return c ? (zh ? c.zh : c.vi) : ''; };
const maLopCua = L => (L && L.ma_lop) || '';
/* tên lớp in trên PNG/tin nhắn: kèm = tên học viên · mã; nhóm = Lớp mã */
function tenLopIn(L) {
  if (!L) return '';
  const m = maLopCua(L);
  if (!m) return L.ten;
  return L.loai === 'nhom' ? `Lớp ${m}` : `${L.ten} · ${m}`;
}
const repoCua = L => { const c = capCua(L); return c && c.repo ? `https://guangyuhanyu.github.io/${c.repo}/` : ''; };
/* link thẳng tới bài giảng số n của giáo trình lớp đang học */
const FILE_BAI = { h1: n => `bai-giang-bai${n}.html`, h2: n => `bai-giang-bai${n}.html`, h3: n => `bai-giang-bai${n}.html`, h4: n => `bai-giang-bai${n}.html`,
  q1: n => `bai-${n}-phien-am.html`, q2: n => `Bai${n}-phien-am.html`, q3: n => `Q3-bai${n}-phien-am.html`, q4: n => `Q4-Bai${n}-phien-am.html`, q5: n => `Q5-Bai${n}-phien-am.html`, q6: n => `Q6-Bai${n}-phien-am.html` };
const soBaiTrong = s => { const m = /(?:^|[^a-zà-ỹ])b(?:ài)?\s*(\d{1,2})(?!\d)/i.exec(String(s || '')); return m ? Number(m[1]) : null; };
function linkBai(L, n) { const c = capCua(L); return c && FILE_BAI[c.repo] && n ? repoCua(L) + FILE_BAI[c.repo](n) : ''; }
const laLopGT = L => /^Q/.test((L && L.cap) || '');
const laLopTV = L => /^V/.test((L && L.cap) || '');

/* số tiếp theo cho loại K / N (không bao giờ dùng lại số đã cấp) */
function soMaTiep(loai) {
  const k = loai === 'nhom' ? 'N' : 'K';
  const da = S.lop.map(L => (L.ma_lop || '').match(/^\d{2}([KN])(\d+)$/)).filter(m => m && m[1] === k).map(m => +m[2]);
  return Math.max(MA_LOP_BD[k] - 1, ...da) + 1;
}
function maLopMoi(loai, ngay) {
  const y = String((ngay || homNay()).slice(2, 4));
  return `${y}${loai === 'nhom' ? 'N' : 'K'}${soMaTiep(loai)}`;
}

/* đoán trình độ cho lớp cũ từ chữ đang ghi */
function doanCap(L) {
  const k = S.khoa_hoc.filter(x => x.lop_id === L.id).sort((a, b) => (a.ngay_bat_dau || '').localeCompare(b.ngay_bat_dau || '')).pop();
  const s = [L.trinh_do, k && k.giao_trinh, L.ten, (bgTheoId(L.bang_gia_id) || {}).ten].filter(Boolean).join(' ').toLowerCase();
  let m;
  if (/tiếng việt|tieng viet|vietnamese|越南/.test(s)) return /a2/.test(s) ? 'V2' : 'V1';
  if ((m = s.match(/(?:quyển|quyen|q)\s*([1-5])\b/))) return 'Q' + m[1];
  if (/cấp tốc|cap toc|速成|gtcb|giao tiếp cơ bản/.test(s)) return 'Q1';
  if ((m = s.match(/hsk\s*([1-9])/))) return (/2\.0|cũ|cu\b/.test(s) ? 'C' : 'H') + m[1];
  if (/giao tiếp|giao tiep/.test(s)) return 'GT';
  return '';
}
const luaChonCap = chon => {
  const nhom = [...new Set(CAP_DS.map(c => c.nhom))];
  return '<option value="">— Chọn trình độ —</option>' + nhom.map(n => `<optgroup label="${esc(n)}">${CAP_DS.filter(c => c.nhom === n).map(c => `<option value="${c.ma}" ${c.ma === chon ? 'selected' : ''}>${c.ma} · ${esc(c.vi)}</option>`).join('')}</optgroup>`).join('');
};

/* lớp nào chưa có mã / trình độ chuẩn */
const lopChuaChuan = () => S.lop.filter(L => !L.ma_lop || !L.cap);

/* bảng đối chiếu: Thầy duyệt trước khi lưu mã lớp + trình độ cho các lớp cũ */
function moChuyenMaLop() {
  const ngayDau = L => (S.khoa_hoc.filter(k => k.lop_id === L.id).map(k => k.ngay_bat_dau).filter(Boolean).sort()[0]) || (L.created_at || homNay()).slice(0, 10);
  const ds = S.lop.slice().sort((a, b) => ngayDau(a).localeCompare(ngayDau(b)) || a.id - b.id);
  const dem = { K: Math.max(MA_LOP_BD.K - 1, ...S.lop.map(L => +(((L.ma_lop || '').match(/^\d{2}K(\d+)$/) || [])[1] || 0))) + 1, N: Math.max(MA_LOP_BD.N - 1, ...S.lop.map(L => +(((L.ma_lop || '').match(/^\d{2}N(\d+)$/) || [])[1] || 0))) + 1 };
  const de = ds.map(L => {
    let ma = L.ma_lop;
    if (!ma) { const k = L.loai === 'nhom' ? 'N' : 'K'; ma = ngayDau(L).slice(2, 4) + k + (dem[k]++); }
    return { L, ma, cap: L.cap || doanCap(L) };
  });
  moHop({
    tieuDe: 'Chuyển mã lớp & trình độ', rong: true,
    noiDung: `<p class="mo">Em xếp các lớp theo ngày khai giảng rồi đánh số (kèm từ ${MA_LOP_BD.K}, nhóm từ ${MA_LOP_BD.N}). Trình độ em đoán theo tên cũ — Thầy sửa chỗ nào chưa đúng rồi bấm <b>Lưu tất cả</b>. Tên lớp cũ giữ nguyên.</p>
      <div class="bang-cuon"><table class="bang gon"><thead><tr><th>Lớp (tên cũ)</th><th>Trình độ cũ</th><th>Mã lớp mới</th><th>Trình độ mới</th></tr></thead><tbody>
      ${de.map(x => `<tr><td><span class="cham-mau" style="background:${esc(x.L.mau || '#888')}"></span> ${esc(x.L.ten)} <small class="mo">${x.L.loai === 'nhom' ? 'nhóm' : 'kèm'}${x.L.dang_hoat_dong === false ? ' · tạm dừng' : ''}</small></td>
        <td class="mo">${esc(x.L.trinh_do || '—')}</td>
        <td><input name="ma_${x.L.id}" value="${esc(x.ma)}" maxlength="8" style="width:7.5em" ${x.L.ma_lop ? 'readonly title="Lớp đã có mã"' : ''}></td>
        <td><select name="cap_${x.L.id}">${luaChonCap(x.cap)}</select></td></tr>`).join('')}
      </tbody></table></div>`,
    nut: [{ chu: 'Để sau', bam: () => {} }, { chu: 'Lưu tất cả', kieu: 'chinh', bam: async (n) => {
      const f = docForm(n), dung = {};
      for (const x of de) {
        const ma = String(f['ma_' + x.L.id] || '').trim().toUpperCase();
        if (!/^\d{2}[KN]\d{3,}$/.test(ma)) { toast(`Mã "${ma}" của lớp ${x.L.ten} chưa đúng dạng 26K128`, 'loi'); return false; }
        if (dung[ma]) { toast(`Mã ${ma} bị trùng`, 'loi'); return false; }
        dung[ma] = 1;
      }
      for (const x of de) {
        const ma = String(f['ma_' + x.L.id]).trim().toUpperCase(), cap = f['cap_' + x.L.id] || null;
        if (ma !== x.L.ma_lop || cap !== (x.L.cap || null)) await luu('lop', { ma_lop: ma, cap, ...(cap ? { trinh_do: capTheoMa(cap).vi } : {}) }, x.L.id);
      }
      toast('Đã lưu mã lớp & trình độ ✓'); lamMoi(); ve();
    } }],
  });
}
