/* =========================================================
   TIN NHẮN MẪU GỬI HỌC VIÊN (bản 7.1)
   - 30 tin theo "Bộ tin nhắn mẫu gửi học viên – Guangyu Hanyu" (doc của Thầy).
   - Xưng hô chọn riêng từng lớp: cai_dat 'xung_ho' = { lopId: { tu: 'mình'|'Thầy'|'anh'|'em', goi: 'ten'|'acb'|'anh'|'chi'|'anhchi'|'ban'|'em'|'ph' } }
   - Web tự điền tên, lớp, lịch, link, mã lớp, học phí… chỗ chưa có dữ liệu để […] cho Thầy điền.
   - Trang "Tin nhắn mẫu" + thẻ "Tin nên gửi hôm nay" trên trang Hôm nay.
   - Tin đã gửi đánh dấu ở cai_dat 'tin_da_gui' = { khoá: 'YYYY-MM-DD' } (đồng bộ Mac ↔ iPhone).
   ========================================================= */
const ZOOM_MD = 'https://us06web.zoom.us/j/2511335577?pwd=ekxZcFd5NUl0cktKamRrVjUvQXJoZz09';
const KY = '— Guangyu Laoshi';
/* chữ ký cuối mọi email gửi học viên */
const KY_MAIL = '千里之行，始于足下。\nQiān lǐ zhī xíng, shǐ yú zú xià.\nHành trình ngàn dặm bắt đầu từ một bước chân.\n\nThân mến,\nChí Quang Vy\nGuangyu Hanyu · 光余汉语\nhttps://guangyuhanyu.github.io\nZalo: 0358 840 411';
const TU_CHON = [['mình', 'mình'], ['Thầy', 'Thầy'], ['anh', 'anh'], ['em', 'em']];
const GOI_CHON = [['ten', 'Theo tên gọi từng học viên (chị Nhung, anh Minh…)'], ['acb', 'Anh/chị/bạn'], ['anh', 'anh'], ['chi', 'chị'], ['anhchi', 'anh/chị'], ['ban', 'bạn'], ['em', 'em'], ['ph', 'Phụ huynh (học viên nhỏ: gọi phụ huynh anh/chị, gọi con là bé)']];
const hoa = s => s ? s[0].toUpperCase() + s.slice(1) : s;
/* link bài giảng của lớp: Thầy nhập trong phần sửa lớp; chưa nhập thì lấy thư mục của link bài gần nhất đã gắn vào buổi học */
function linkBaiGiang(L) {
  if (!L) return '';
  const dat = (caiDat('bai_giang_lop', {}) || {})[L.id]; if (dat) return dat;
  if (typeof repoCua === 'function' && repoCua(L)) return repoCua(L);
  const b = S.buoi_hoc.filter(x => x.lop_id === L.id && x.link_bai).sort(soBuoi).pop();
  return b ? b.link_bai.replace(/[^/]*$/, '') : '';
}
/* (43) Gửi Zalo 1 chạm: chép tin (đồng bộ, để Safari cho phép) rồi mở thẳng khung chat Zalo của số điện thoại */
function chepNgay(t) {
  try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); const ok = document.execCommand('copy'); a.remove(); if (ok) return true; } catch (e) { }
  try { navigator.clipboard.writeText(t); return true; } catch (e) { return false; }
}
function guiZalo(t, sdt) {
  chepNgay(t);
  const so = String(sdt || '').replace(/\D/g, '').replace(/^84/, '0');
  if (so && !laMayTinh()) { window.open('https://zalo.me/' + so, '_blank'); toast('Đã chép tin ✓ – trong Zalo chỉ cần dán (giữ ô chat → Dán) rồi gửi'); }
  else { moAppZalo(); toast(so ? 'Đã chép tin ✓ – Zalo đang mở, chọn khung chat học viên, dán (⌘V) rồi gửi' : 'Đã chép tin ✓ – Zalo đang mở, vào nhóm lớp dán (⌘V) rồi gửi'); }
}
/* mở app Zalo trên máy (Mac/Windows/điện thoại đều đăng ký zalo://); app chưa mở được thì Thầy vẫn có tin trong bộ nhớ để dán */
const laMayTinh = () => !/iPhone|iPad|Android|Mobile/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
function moAppZalo() { const a = document.createElement('a'); a.href = 'zalo://'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
const tm = s => s == null || s === '' ? '[…]' : s;
const xhLop = L => { const r = ((caiDat('xung_ho', {}) || {})[L && L.id]) || {}; return { tu: r.tu || 'mình', goi: r.goi || 'ten' }; };
const THU_DAI_TM = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const ngayDep = n => n ? `${THU_DAI_TM[s2d(n).getDay()]}, ngày ${ngayNgan(n)}` : '[Thứ…, ngày …/…]';
const gioKetTM = b => b && b.gio_bat_dau ? `${b.gio_bat_dau.slice(0, 5)} – ${(() => { const m = gio2phut(b.gio_bat_dau) + (b.thoi_luong_phut || 90); return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`; })()}` : '[… – …]';

/* ---------- ngữ cảnh: ai gửi, gửi cho ai, dữ liệu lớp ---------- */
function ctxTin(L, hv) {
  const x = xhLop(L), ds = L ? hvCuaLop(L.id) : [], h = hv || (ds.length === 1 ? ds[0] : null);
  const nhom = !hv && L && (L.loai === 'nhom' || ds.length > 1);
  const cg = h && typeof cachGoi === 'function' ? cachGoi(h) : null, ten = cg ? cg.ten : '';
  const DAI = { acb: 'Anh/chị/bạn', anh: 'anh', chi: 'chị', anhchi: 'anh/chị', ban: 'bạn', em: 'em' };
  let G, g;
  const ph = x.goi === 'ph', tenBe = ten.replace(/^bé\s+/i, '');
  let HS, hs;   // người học (khác người nhận tin khi gửi phụ huynh)
  if (ph) { G = nhom ? 'các phụ huynh' : (tenBe ? `phụ huynh bé ${tenBe}` : 'phụ huynh'); g = nhom ? 'anh chị' : 'anh/chị'; HS = nhom ? 'các bé' : (tenBe ? `bé ${tenBe}` : 'bé'); hs = nhom ? 'các bé' : 'bé'; }
  else if (nhom) { G = { em: 'các em', anh: 'các anh', chi: 'các chị', anhchi: 'anh chị', }[x.goi] || 'cả nhóm'; g = { em: 'các em', anh: 'các anh', chi: 'các chị', anhchi: 'anh chị' }[x.goi] || 'các bạn'; }
  else if (x.goi === 'ten') { G = cg ? cg.goi : 'Anh/chị/bạn'; g = cg ? cg.ngoi : 'Anh/chị/bạn'; }
  else { g = DAI[x.goi] || 'Anh/chị/bạn'; G = ten ? `${g} ${ten}` : g; }
  if (!ph) { HS = G; hs = g; }
  const c = { L, h, nhom, ph, X: x.tu, Xh: hoa(x.tu), G, Gh: hoa(G), g, gh: hoa(g), HS, HSh: hoa(HS), hs, hsh: hoa(hs), ten_lop: L ? L.ten : '[Tên lớp]' };
  if (!L) return c;
  const k = khoaHienTai(L.id), t = k ? tk(k) : null, hn = homNay();
  const bs = S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai !== 'huy').sort(soBuoi);
  const cong = (typeof congCD === 'function' ? congCD() : {})[L.id] || {};
  Object.assign(c, {
    k, t, sdt: (ds.find(z => z.sdt) || {}).sdt || '',
    trinh_do: (k && trinhDoCua(L, k)) || L.ten,
    zoom: cong.zoom || ZOOM_MD,
    link_lop: cong.ma ? `${congUrl()}?ma=${cong.ma}` : '', ma_lop: cong.ma ? maDep(cong.ma) : '',
    lich: (k && (k.lich || k.lich_hoc)) || '',
    bai_giang: linkBaiGiang(L),
    drive: ((typeof tlCuaLop === 'function' ? tlCuaLop(L.id) : []).find(z => z.loai === 'gt') || {}).url || '',
    toi: bs.find(b => b.trang_thai === 'du_kien' && b.ngay >= hn),
    vua: bs.filter(b => b.trang_thai === 'da_day').pop(),
    dau: bs.filter(b => b.trang_thai !== 'nghi')[0],
  });
  c.hp_moi = k ? k.hoc_phi : 0;
  c.luong_moi = t ? (t.theoGio ? gioChu(k.so_buoi * t.tl) : `${k.so_buoi} buổi`) : '[8 / …] buổi';
  c.han = c.toi ? (() => { const cuoi = bs.filter(b => b.trang_thai === 'du_kien' && (!k || b.khoa_id === k.id)).pop(); return cuoi ? ngayNgan(cuoi.ngay) : ''; })() : '';
  return c;
}
const buoiChu = b => b ? `${ngayDep(b.ngay)}${b.gio_bat_dau ? `, ${b.gio_bat_dau.slice(0, 5)}` : ''}` : '[Thứ…, … giờ]';
const ckChu = () => typeof TK_NGAN_HANG !== 'undefined' ? TK_NGAN_HANG : '[…]';

/* ---------- 30 tin (đúng thứ tự trong doc) ---------- */
const TIN = [
  { id: '1.1', nhom: 'Trước khi học', ten: 'Trả lời tin hỏi khoá lần đầu', lop: false, f: c => `Dạ chào ${c.g}, cảm ơn ${c.g} đã quan tâm đến lớp tiếng Trung của ${c.X} 🌸\n\n${c.Xh} là Guangyu, hiện dạy online qua Zoom các lớp:\n📚 Giao tiếp (Giáo trình luyện nói tiếng Trung cấp tốc)\n📚 HSK 2.0 và HSK 3.0 (cấp 1–5)\n\nHình thức học: kèm 1-1 hoặc nhóm 2–4 người (${c.g} tự rủ bạn bè, người quen cùng học).\n\n${c.gh} điền giúp ${c.X} thông tin đăng ký tại đây để ${c.X} tư vấn lộ trình và khung giờ phù hợp nhé:\n🔗 https://guangyuhanyu.github.io/dangky/\n\nĐiền xong, ${c.X} sẽ liên hệ lại qua Zalo sớm nhất ạ.\n${KY}` },
  { id: '1.7', nhom: 'Trước khi học', ten: 'Tư vấn: lớp Giao tiếp hay lớp HSK', lop: false, f: c => `Dạ ${c.X} gửi ${c.g} thông tin để dễ chọn lớp phù hợp nhé 🌸\n\n🗣 LỚP GIAO TIẾP (Giáo trình luyện nói tiếng Trung cấp tốc)\n• Hợp với ${c.g} cần nói được nhanh để đi làm, đi du lịch, trò chuyện hằng ngày.\n• Học theo tình huống thực tế, luyện nghe – nói là chính, ${c.g} có thể chọn học chữ Hán hoặc chỉ học phiên âm.\n• Sau mỗi bài có ảnh tóm tắt để ôn lại mẫu câu, từ vựng.\n\n📘 LỚP HSK (HSK 2.0 / HSK 3.0, cấp 1–5)\n• Hợp với ${c.g} cần chứng chỉ để du học, xin việc, hoặc muốn học bài bản, chắc nền.\n• Học đủ 4 kỹ năng nghe – nói – đọc – viết, từ vựng và ngữ pháp đi theo đúng khung đề thi.\n• Có bài luyện tập trên web sau mỗi bài, ${c.X} theo dõi và sửa bài cho ${c.g}.\n\n👤 Với lớp kèm 1-1, ${c.X} dạy theo đúng tốc độ tiếp thu của từng người, không kéo bài cho kịp chương trình. Lộ trình ${c.X} gửi chỉ để ${c.g} tham khảo, sẽ điều chỉnh linh hoạt theo tốc độ học thực tế.\n\n🎯 ${c.Xh} cam kết hiệu quả cao nhất khi ${c.g} chịu khó học thuộc bài và làm bài tập đầy đủ sau mỗi buổi. Phần còn lại cứ để ${c.X} đồng hành cùng ${c.g} nhé!\n\nNếu ${c.g} còn phân vân, cứ nhắn ${c.X} mục tiêu học tiếng Trung, ${c.X} sẽ gợi ý lớp và lộ trình phù hợp ạ.\n${KY}` },
  { id: '1.8', nhom: 'Trước khi học', ten: 'Lưu ý cho học viên trước khi học', lop: false, f: c => `Để quá trình học tập diễn ra suôn sẻ và đạt hiệu quả tốt nhất, ${c.X} mong ${c.g} lưu ý giúp ${c.X} một số điều sau nhé 🌸\n\n1. Lớp học được tổ chức trực tuyến qua ứng dụng Zoom. ${c.gh} vui lòng cài sẵn ứng dụng trên điện thoại hoặc máy tính. Link vào lớp ${c.X} sẽ gửi qua Zalo vào đầu mỗi buổi học.\n\n2. ${c.gh} chuẩn bị đầy đủ giáo trình, vở ghi chép, đồng thời cố gắng hoàn thành bài tập và ghi nhớ từ vựng sau mỗi buổi để tiếp thu kiến thức hiệu quả nhất.\n\n3. Khi cần xin nghỉ hoặc dời lịch, ${c.g} nhắn trước cho ${c.X} ít nhất 4 tiếng để ${c.X} sắp xếp lại lịch phù hợp. Trường hợp báo nghỉ quá sát giờ (trừ trường hợp bất khả kháng), thời lượng buổi đó sẽ được chia nhỏ và cộng thêm vào các buổi học tiếp theo.\n\n4. Nếu ${c.X} bận đột xuất, buổi học sẽ được dạy bù theo lịch thống nhất giữa ${c.X} và học viên.\n\n5. Với lớp nhóm, nếu có bạn vắng mặt, lớp vẫn học bình thường và ${c.X} sẽ ghi lại màn hình buổi học, gửi bạn đó xem lại.\n\n6. Học phí đóng vào đầu mỗi khoá học bằng chuyển khoản, nội dung ghi: Tên học viên + Lớp. Sau khi chuyển khoản, ${c.g} chụp lại lịch sử giao dịch gửi giúp ${c.X}, ${c.X} sẽ gửi lại phiếu xác nhận với dòng "Tình trạng học phí" đã xác nhận.\n🏦 ${TK_NGAN_HANG}\n\n7. Trường hợp cần dừng học giữa khoá, ${c.g} được bảo lưu số buổi còn lại trong vòng 6–12 tháng. Học phí đã đóng không được hoàn lại.\n\nCảm ơn ${c.g} đã đồng hành cùng ${c.X}! 加油！\n${KY}` },
  { id: '1.9', nhom: 'Trước khi học', ten: 'Nhờ điền thông tin đăng ký học', lop: false, f: c => `Chào ${c.g} 🌸\n\nĐể ${c.X} sắp xếp lớp và tư vấn lộ trình phù hợp, ${c.g} dành khoảng 3 phút điền giúp ${c.X} thông tin đăng ký tại đây nhé:\n🔗 https://guangyuhanyu.github.io/dangky/\n\n🍃 Trang sẽ hỏi lần lượt: mục tiêu học, trình độ hiện tại, khoá muốn học, lịch rảnh trong tuần, số Zalo và Gmail.\n🍃 Nếu học nhóm, ${c.g} điền luôn tên và số Zalo của các bạn cùng nhóm để ${c.X} tạo lớp cho nhanh.\n🍃 Chưa rõ trình độ thì ${c.g} làm bài kiểm tra ngắn ngay trên trang, ${c.X} sẽ gợi ý khoá phù hợp.\n\n🎁 Điền xong, ${c.g} nhận ngay bộ quà 3 tài liệu qua Gmail.\n\n${c.Xh} sẽ nhắn lại qua Zalo trong vòng 24 giờ. Cảm ơn ${c.g} nhiều! 🍀\n${KY}` },
  { id: '1.2', nhom: 'Trước khi học', ten: 'Từ chối học thử – bản đầy đủ', lop: false, f: c => `Dạ cảm ơn ${c.g} đã quan tâm đến lớp của ${c.X} 🌸\n\nHiện ${c.X} chưa mở buổi học thử ạ. Lớp học theo hình thức kèm 1-1 hoặc nhóm nhỏ, mỗi buổi ${c.X} đều soạn riêng theo lộ trình của từng học viên, nên một buổi lẻ khó thể hiện được cách học thật của cả khóa.\n\nThay vào đó, ${c.X} rất sẵn lòng trao đổi trước qua Zalo để hiểu mục tiêu của ${c.g} và gợi ý lộ trình phù hợp nhất. Nếu có câu hỏi gì về lịch học hay học phí, ${c.g} cứ hỏi ${c.X} nhé.\n${KY}` },
  { id: '1.3', nhom: 'Trước khi học', ten: 'Từ chối học thử – bản ngắn', lop: false, f: c => `Dạ hiện ${c.X} không mở buổi học thử ạ. Tuy vậy ${c.X} rất sẵn lòng tư vấn trước để gợi ý lộ trình phù hợp nhất.\n\n${c.gh} cho ${c.X} biết đã từng học tiếng Trung chưa và học để làm gì (giao tiếp, công việc, thi HSK…) nhé 🌿\n${KY}` },
  { id: '1.4', nhom: 'Trước khi học', ten: 'Xác nhận đăng ký và học phí', f: c => `Dạ ${c.X} đã nhận được thông tin đăng ký của ${c.HS} rồi ạ 🌸\n\n${c.Xh} gửi ${c.g} thông tin lớp học, lịch học và học phí trong ảnh bên dưới nhé.\n\n${c.nhom ? `Với lớp nhóm, ${c.g} chia học phí với nhau rồi gửi tổng cho ${c.X} giúp nhé. ` : ''}Chuyển khoản xong, ${c.g} gửi ${c.X} ảnh xác nhận để ${c.X} giữ chỗ và gửi giáo trình ạ. Có chỗ nào chưa rõ, ${c.g} cứ hỏi ${c.X} nha.\n${KY}` },
  { id: '1.5', nhom: 'Trước khi học', ten: 'Chào mừng học viên mới', f: c => `Chào mừng ${c.ph ? c.HS + ' và gia đình' : c.G} đến với Guangyu Hanyu (光余汉语) 🎋\n\n${c.Xh} đã nhận học phí, cảm ơn ${c.g} đã tin tưởng ${c.ph ? `cho ${c.hs} học` : 'chọn học'} cùng ${c.X}! Một vài thông tin để bắt đầu:\n\n📚 Bài giảng: ${tm(c.bai_giang)} – mật khẩu: […]\n🔑 Trang "Lớp của tôi": ${tm(c.link_lop)} – mã đăng nhập: ${tm(c.ma_lop)}\n💻 Phòng Zoom: ${c.X} sẽ gửi lại link vào đầu mỗi buổi học\n📝 Sau mỗi buổi, ${c.X} gửi bản ghi chú bài giảng để ${c.hs} ôn lại\n\nNếu cần đổi lịch, ${c.g} cứ báo sớm để ${c.X} sắp xếp nhé. Hẹn gặp ${c.hs} ở buổi đầu tiên!\n${KY}` },
  { id: '1.6', nhom: 'Trước khi học', ten: 'Tin ghim nhóm Zalo lớp', f: c => {
    const r = c.L && typeof repoLop === 'function' ? repoLop(c.L) : '';
    const ds = c.L ? hvCuaLop(c.L.id) : [];
    const ma = h => (r && typeof maCua === 'function' ? maCua(h, r) : '') || '[…]';
    const tenHV = h => (typeof cachGoi === 'function' && cachGoi(h).ten) || h.ho_ten || '';
    const dongMa = c.h && !c.nhom ? `• Mã học viên: ${ma(c.h)}` : ds.length ? `• Mã học viên (mỗi người một mã riêng):\n${ds.map(h => `   ${tenHV(h)}: ${ma(h)}`).join('\n')}` : '• Mã học viên: […]';
    return `📌 Chào ${c.ph ? (c.nhom ? 'các phụ huynh và các bé' : `${c.HS} và gia đình`) : c.nhom ? c.g : c.G}! ${c.Xh} gửi thông tin dùng suốt khoá, ${c.g} lưu lại giúp ${c.X} nhé 🌸\n\n1️⃣ Lớp của tôi (lịch học, bài tập, tài liệu)\n• Mã lớp: ${tm(c.ma_lop)}\n• Link: ${tm(c.link_lop)}\n\n2️⃣ Web giáo trình\n${dongMa}\n• Link: ${tm(c.bai_giang)}\n\n3️⃣ Phòng Zoom (dùng cho mọi buổi học):\n${c.zoom}\n\n📎 Ảnh hướng dẫn ${c.X} gửi kèm bên dưới 🍃\n\n🌿 Chúc ${c.hs} học vui và tiến bộ nhanh! 加油！🍀\n${KY}`;
  } },
  { id: '2.0', nhom: 'Khai giảng', ten: 'Chuẩn bị tài liệu và cài Zoom trước buổi đầu', f: c => `Chào ${c.G} 🌸\n\nLớp ${c.ten_lop} sẽ bắt đầu vào ${buoiChu(c.dau)}. Để buổi đầu học thuận lợi, ${c.g} chuẩn bị giúp ${c.X} vài việc nhỏ nhé:\n\n📚 Tài liệu\n• Giáo trình (file PDF): ${tm(c.drive)}\n  ${c.gh} có thể in ra hoặc mở trên máy tính bảng, điện thoại.\n• Bài giảng và bài luyện tập trên web: ${tm(c.bai_giang)}\n  Mã mở bài ${c.X} gửi riêng cho ${c.ph ? 'phụ huynh' : c.g}.\n• Sổ, bút để ghi chú${/hsk|hán/i.test(c.trinh_do || '') ? ' và tập viết chữ Hán' : ''}.\n\n💻 Cài Zoom\n• Điện thoại: tải ứng dụng "Zoom Workplace" trên App Store hoặc CH Play.\n• Máy tính: tải tại zoom.us/download\n• Không cần tạo tài khoản. ${c.Xh} gửi link vào đầu mỗi buổi học, ${c.g} bấm vào là vào lớp.\n• Nên dùng tai nghe có mic để nghe rõ và luyện nói tốt hơn.\n\nChuẩn bị xong, ${c.g} nhắn "OK" giúp ${c.X} nhé. Cài đặt có trục trặc gì cứ nhắn ${c.X} hỗ trợ ạ.\n${KY}` },
  { id: '2.4', nhom: 'Khai giảng', ten: 'Thông tin khai giảng (gộp 1 tin)', f: c => {
    const k = c.k, t = c.t, hp = k ? k.hoc_phi || 0 : 0, gt = (k && k.giao_trinh) || c.trinh_do;
    const hpDong = !k ? '[…]' : t && t.conNo <= 0 && hp > 0 ? `${tien(hp)} – ${c.X} đã nhận đủ, cảm ơn ${c.g} ✓`
      : t && t.daDong > 0 ? `${tien(hp)} – đã nhận ${tien(t.daDong)}, còn ${tien(t.conNo)}`
      : `${tien(hp)} (${c.luong_moi}) – ${c.g} chuyển khoản trước buổi đầu giúp ${c.X} nhé:\n   ${typeof TK_NGAN_HANG !== 'undefined' ? TK_NGAN_HANG : '[số tài khoản]'}\n   Nội dung: ${c.ph ? 'tên bé' : 'tên học viên'} + ${c.ten_lop}`;
    return `Chào ${c.G} 🌸\n\nLớp ${c.ten_lop} chuẩn bị khai giảng rồi ạ! ${c.Xh} gửi ${c.g} toàn bộ thông tin trong 1 tin để tiện lưu lại nhé:\n\n📅 Khai giảng: ${buoiChu(c.dau)}\n🗓 Lịch học: ${c.lich || '[Thứ…, … giờ]'}\n📘 Giáo trình: ${gt}\n💰 Học phí: ${hpDong}\n\n🔑 Trang theo dõi lớp học: ${tm(c.link_lop)}\n   Mã lớp: ${tm(c.ma_lop)}\n   Trên trang có lịch học, số buổi còn lại, bài tập, tài liệu và học phí. ${c.gh} vào mục "Hồ sơ học viên" điền giúp ${c.X} ngày sinh nhé.\n\n📚 Tài liệu\n• Giáo trình (PDF): ${tm(c.drive)}\n• Bài giảng và bài luyện tập: ${tm(c.bai_giang)}\n  (mã mở bài ${c.X} gửi riêng cho ${c.ph ? 'phụ huynh' : c.g})\n\n✅ Cần chuẩn bị trước buổi đầu\n• Cài Zoom: điện thoại tải "Zoom Workplace" trên App Store / CH Play, máy tính tải tại zoom.us/download. Không cần tạo tài khoản, ${c.X} gửi link vào đầu mỗi buổi học.\n• Tai nghe có mic để nghe rõ và luyện nói.\n• Sổ, bút${/hsk|hán/i.test(gt || '') ? ' và vở tập viết chữ Hán' : ''}; in giáo trình hoặc mở trên máy tính bảng.\n\nChuẩn bị xong, ${c.g} nhắn "OK" giúp ${c.X} nhé. Có gì chưa rõ cứ nhắn ${c.X} ạ. Hẹn gặp ${c.hs} ở buổi đầu tiên! 🎋\n${KY}`;
  } },
  { id: '2.1', nhom: 'Khai giảng', ten: 'Nhắc khai giảng trước 2–3 ngày', f: c => `Chào ${c.G} 🌸\n\n${c.Xh} là Guangyu, xin nhắc lịch khai giảng lớp ${c.ten_lop} nhé:\n\n📅 Ngày: ${ngayDep(c.dau && c.dau.ngay)}\n⏰ Giờ: ${gioKetTM(c.dau)}\n💻 Hình thức: Học online qua Zoom\n\n${c.Xh} sẽ gửi link phòng học vào đầu buổi học. ${c.gh} nhớ ${c.ph ? `giúp ${c.hs} ` : ''}cài sẵn Zoom và chuẩn bị tai nghe, sổ bút để buổi đầu học thuận lợi hơn nhé.\n\nNếu có thay đổi về lịch, ${c.g} cứ nhắn ${c.X} qua Zalo 0358 840 411 để ${c.X} sắp xếp lại nha.\n\nRất mong được gặp ${c.hs} tại lớp! 🎋\n${KY} | Guangyu Hanyu (光余汉语)` },
  { id: '2.2', nhom: 'Khai giảng', ten: 'Nhắc khai giảng trước 1 ngày', f: c => `Chào ${c.G} 🌿\n\nNgày mai ${ngayDep(c.dau && c.dau.ngay)} lúc ${c.dau && c.dau.gio_bat_dau ? c.dau.gio_bat_dau.slice(0, 5) : '[… giờ]'} là buổi khai giảng lớp ${c.ten_lop} rồi ạ.\n\n${c.Xh} sẽ gửi link Zoom vào đầu buổi học. ${c.gh} chuẩn bị giúp ${c.ph ? c.hs : c.X}:\n✅ Zoom đã cài và đăng nhập sẵn\n✅ Tai nghe có mic\n✅ Sổ, bút để ghi chú\n\n${c.gh} nhắn lại "OK" để ${c.X} biết là đã nhận lịch nhé. Hẹn gặp ngày mai! 😊\n${KY}` },
  { id: '2.3', nhom: 'Khai giảng', ten: 'Sáng ngày khai giảng', f: c => `Chào buổi sáng ${c.G} ☀️\n\nHôm nay lúc ${c.dau && c.dau.gio_bat_dau ? c.dau.gio_bat_dau.slice(0, 5) : '[… giờ]'} lớp ${c.ten_lop} chính thức bắt đầu rồi ạ. ${c.Xh} sẽ gửi link Zoom vào đầu buổi học ngay tại đây.\n\nChúc ${c.g}${c.ph ? ` và ${c.hs}` : ''} một ngày tốt lành, hẹn gặp nhau ở buổi học nhé! 加油！🎉\n${KY}` },
  { id: '3.1', nhom: 'Trong khoá học', ten: 'Gửi link Zoom đầu buổi', f: c => `Chào ${c.g} 🌿 Link phòng học hôm nay đây ạ:\n\n🔗 ${c.zoom}\n\nVào lớp thôi nào! 加油！\n${KY}` },
  { id: '3.2', nhom: 'Trong khoá học', ten: 'Gửi bản ghi chú sau buổi học', f: c => `Cảm ơn ${c.HS} đã học rất chăm hôm nay 🌸\n\n${c.Xh} gửi bản ghi chú ${c.vua && c.vua.noi_dung ? (/^bài/i.test(c.vua.noi_dung) ? c.vua.noi_dung : 'bài ' + c.vua.noi_dung) : 'bài […]'} ngay bên dưới ạ (${c.X} cũng đã đăng tải lên mục "Lớp của tôi" để ${c.g} tiện xem lại).\n${c.vua && c.vua.link_bai ? `🔗 ${c.vua.link_bai}\n` : ''}${c.vua && c.vua.bai_tap ? `\n📝 Bài tập về nhà: ${c.vua.bai_tap}` : ''}\n📅 Buổi sau: ${buoiChu(c.toi)}${c.toi && c.toi.noi_dung ? ` – học ${c.toi.noi_dung}` : ''}\n\nChỗ nào chưa rõ, ${c.g} cứ nhắn hỏi ${c.X} nhé.\n${KY}` },
  { id: '3.3', nhom: 'Trong khoá học', ten: 'Nhắc làm bài tập', f: c => `Chào ${c.g} 🌿 ${c.Xh} nhắc nhẹ bài tập ${c.vua && c.vua.bai_tap ? `"${c.vua.bai_tap}"` : '[…]'} của buổi trước nha. ${c.ph ? `${c.gh} nhắc ${c.hs} làm` : `${c.gh} làm`} xong thì chụp ảnh gửi ${c.X} trước buổi học ${c.toi ? THU_DAI_TM[s2d(c.toi.ngay).getDay()] : '[Thứ…]'} để ${c.X} chữa kỹ hơn trong lớp ạ.\n${KY}` },
  { id: '3.4', nhom: 'Trong khoá học', ten: 'Trả lời khi học viên xin đổi lịch / nghỉ', f: c => `Dạ ${c.X} đã nhận được tin rồi ạ. ${c.gh} cứ sắp xếp công việc nhé.\n\n${c.Xh} có thể dời buổi học sang một trong các khung giờ sau:\n${khungGoiY(c)}\n\n${c.gh} chọn giờ phù hợp rồi báo ${c.X} nha.\n${KY}` },
  { id: '3.5', nhom: 'Trong khoá học', ten: 'Thầy báo đổi lịch', f: c => `Chào ${c.G} 🌿\n\n${c.Xh} xin phép dời buổi học ${ngayDep(c.toi && c.toi.ngay)} vì có việc đột xuất ạ. ${c.Xh} đề xuất học bù vào:\n${khungGoiY(c)}\n\n${c.gh} thấy giờ nào tiện thì báo ${c.X} nhé. Mong ${c.g} thông cảm!\n${KY}` },
  { id: '3.6', nhom: 'Trong khoá học', ten: 'Hỏi thăm học viên vắng nhiều buổi', f: c => `Chào ${c.G} 🌸\n\nMấy buổi gần đây không thấy ${c.hs} vào lớp, ${c.X} hỏi thăm chút ạ. Dạo này ${c.hs} bận việc hay lịch học hiện tại chưa tiện?\n\nNếu cần, ${c.X} có thể đổi sang khung giờ khác hoặc tạm hoãn khóa một thời gian. ${c.Xh} cũng đã gửi bản ghi chú các buổi vừa rồi để ${c.hs} theo kịp bài nhé.\n${KY}` },
  { id: '3.7', nhom: 'Trong khoá học', ten: 'Nhắc nộp bài luyện tập trên web', f: c => `Chào ${c.G} 🌿\n\nMấy hôm nay ${c.X} chưa thấy bài luyện tập của ${c.g} trên web. ${c.gh} dành khoảng 15–20 phút làm bài của buổi vừa học rồi bấm Nộp bài giúp ${c.X} nhé. ${c.Xh} sẽ sửa và gửi nhận xét trong trang Lớp của tôi để ${c.g} xem lại chỗ còn sai.\n\n📚 Bài giảng: ${tm(c.bai_giang)}${c.link_lop ? `\n🔑 Lớp của tôi: ${c.link_lop}` : ''}\n\nTuần này bận quá thì cứ nhắn ${c.X} một tiếng nha. 加油！\n${KY}` },
  { id: '3.8', nhom: 'Trong khoá học', ten: 'Báo mã mở bài sắp hết hạn', f: c => { const r = c.L && typeof repoLop === 'function' ? repoLop(c.L) : '', han = r ? hanMaLop(c.L) : '', ma = r && c.h ? maCua(c.h, r) : '';
    return `Chào ${c.G} 🌿\n\n${c.Xh} báo trước để ${c.g} chủ động nhé: mã mở bài giảng ${r ? TEN_REPO[r] : '[quyển]'}${ma ? ` (${ma})` : ''} của ${c.g} sẽ hết hạn vào ${han ? ngayDep(han) : '[ngày …]'}, tức là khoảng 2 tuần sau buổi học cuối của phần học phí đã đóng.\n\nNếu ${c.g} học tiếp, khi đóng học phí khoá sau ${c.X} sẽ mở thêm ngay, bài giảng và bài tập không bị gián đoạn. Còn nếu ${c.g} cần tạm nghỉ, ${c.g} tải hoặc ôn lại những bài cần thiết trước ngày đó nha.\n\nCó gì ${c.g} cứ nhắn ${c.X} nhé. 加油！\n${KY}`; } },
  { id: '3.9', nhom: 'Trong khoá học', ten: 'Nhờ điền hồ sơ học viên', f: c => `Chào ${c.G} 🌸\n\n${c.Xh} đang cập nhật hồ sơ học viên để gửi tài liệu và quà được thuận tiện hơn. ${c.Gh} dành 1 phút điền giúp ${c.X} nhé:\n\n📱 Số điện thoại\n📧 Gmail: để ${c.X} gửi giáo trình, tài liệu qua mail.\n🎂 Ngày sinh: tháng sinh nhật ${c.g} sẽ nhận thiệp kèm voucher giảm 5% học phí khoá tiếp theo.\n\nCách điền:\n1️⃣ Mở trang Lớp của tôi: ${c.link_lop || 'https://guangyuhanyu.github.io/lop/'}\n2️⃣ ${c.ma_lop ? `Nhập mã lớp ${c.ma_lop} (nếu trang hỏi).` : 'Nhập mã lớp của mình.'}\n3️⃣ Vào mục Hồ sơ → bấm Điền ở dòng tên mình → điền rồi bấm "Gửi cho Thầy".\n\n✅ Gửi 1 lần là đủ, thấy chữ "Đã gửi" là xong. ${c.Xh} duyệt xong sẽ hiện dấu ✓.\n\nNếu ngại điền, ${c.g} nhắn thẳng thông tin cho ${c.X} ở đây cũng được nha. Cảm ơn ${c.g} nhiều! 🍀\n${KY}` },
  { id: '3.10', nhom: 'Trong khoá học', ten: 'Thông báo chương trình voucher học tập', lop: false, f: c => `Chào ${c.G} 🌸\n\nTừ ngày 1/1/2027, ${c.X} mở chương trình nhỏ 🎁 VOUCHER HỌC TẬP: làm bài tập chăm chỉ là có cơ hội nhận quà giảm học phí!\n\n📝 Cách nhận:\n• Mỗi lần nộp bài trên web đạt từ 70% trở lên là được bốc thăm 1 lần. Làm lại bài cũ để ôn luyện cũng được tính, mỗi bài 1 lần/ngày.\n• Trúng quà sẽ nhận voucher 1% hoặc 2% học phí, cộng dồn tối đa 10%.\n• Voucher dùng trong 6 tháng kể từ ngày nhận.\n\n💰 Cách dùng:\n• Lớp kèm 1-1: được trừ thẳng vào học phí khoá tiếp theo.\n• Lớp nhóm: ${c.X} hoàn lại riêng cho bạn nhận voucher khi lớp đóng học phí khoá sau, học phí cả lớp vẫn đóng như bình thường.\n\n👀 Xem voucher ở trang Lớp của tôi: https://guangyuhanyu.github.io/lop/\nTrúng quà là trang sẽ hiện lời chúc mừng, tổng voucher nằm ở tab Bài tập.\n\nQuà nhỏ thôi nhưng mong ${c.g} làm bài đều đặn hơn, vì tiến bộ mới là món quà lớn nhất 😄 加油！\n${KY}` },
  { id: '3.11', nhom: 'Trong khoá học', ten: 'Thông báo voucher học tập (ngắn)', lop: false, f: c => `🎁 Từ ngày 1/1/2027, mỗi lần làm bài trên web đạt từ 70% (kể cả làm lại để ôn luyện) là có cơ hội nhận voucher 1–2% học phí, cộng dồn tối đa 10%, dùng trong 6 tháng.\n\nLớp kèm: trừ thẳng vào học phí khoá sau. Lớp nhóm: ${c.X} hoàn lại riêng cho bạn trúng quà.\n\nXem voucher ở trang Lớp của tôi: https://guangyuhanyu.github.io/lop/\nChăm làm bài nhé, 加油！\n${KY}` },
  { id: '4.1', nhom: 'Cuối khoá', ten: 'Nhắc học phí khoá tiếp – lớp 1-1', f: c => tinHocPhi(c, false) },
  { id: '4.2', nhom: 'Cuối khoá', ten: 'Nhắc học phí khoá tiếp – lớp nhóm', f: c => tinHocPhi(c, true) },
  { id: '4.3', nhom: 'Cuối khoá', ten: 'Nhắc học phí lần 2 – sắp đến hạn', f: c => `Chào ${c.G} 🌸\n\n${c.Xh} nhắc lại học phí khóa tiếp theo ${c.trinh_do || '[…]'} có hạn đóng vào ngày ${tm(c.han)} ạ. Nếu đã chuyển rồi, ${c.g} gửi ${c.X} ảnh xác nhận để ${c.X} ghi nhận giúp nhé.\n\nCảm ơn ${c.g} nhiều!\n${KY}` },
  { id: '4.4', nhom: 'Cuối khoá', ten: 'Xác nhận đã nhận học phí', f: c => `${c.Xh} đã nhận được học phí khóa ${c.k ? c.k.ma + (c.trinh_do ? ' – ' + c.trinh_do : '') : '[…]'} rồi ạ. Cảm ơn ${c.g} đã tiếp tục ${c.ph ? `cho ${c.hs} học` : 'học'} cùng ${c.X}! Khóa mới sẽ bắt đầu từ ngày ${c.toi ? ngayNgan(c.toi.ngay) : '[…/…]'} nhé 🎉\n${KY}` },
  { id: '4.5', nhom: 'Cuối khoá', ten: 'Chúc mừng hoàn thành khoá, mời học tiếp', f: c => `Chúc mừng ${c.HS} đã hoàn thành khóa ${c.ten_lop} 🎉\n\nSau ${c.t ? (c.t.theoGio ? gioChu(c.t.daPhut) : `${c.t.daHoc} buổi`) : '[…] buổi'}, ${c.hs} đã [nêu tiến bộ cụ thể: nắm được … từ vựng, tự giới thiệu bản thân, đọc được …]. ${c.Xh} thấy rất vui vì sự chăm chỉ của ${c.hs} trong suốt khóa!\n\nNếu muốn học tiếp, cấp phù hợp tiếp theo là […]. ${c.gh} nhắn ${c.X} để ${c.X} giữ lịch học hiện tại nhé.\n${KY}` },
  { id: '4.6', nhom: 'Cuối khoá', ten: 'Xin cảm nhận của học viên', f: c => `Chào ${c.G} 🌸\n\nCảm ơn ${c.g} đã ${c.ph ? `cho ${c.hs} học` : 'học'} cùng ${c.X} thời gian qua. ${c.Xh} rất mong được nghe vài dòng cảm nhận của ${c.g} về lớp học ạ.\n\n${c.gh} chỉ cần điền form ngắn tại đây, mất khoảng 2–3 phút thôi:\n🔗 https://guangyuhanyu.github.io/camnhan/\n\nMỗi chia sẻ đều giúp ${c.X} dạy tốt hơn. Cảm ơn ${c.g} nhiều!\n${KY}` },
  { id: '4.7', nhom: 'Cuối khoá', ten: 'Chúc mừng thi đỗ HSK', f: c => `Chúc mừng ${c.HS} đã thi đỗ HSK […] với […] điểm 🎉恭喜！\n\nKết quả này là cả một quá trình cố gắng của ${c.hs}. ${c.Xh} rất vui và tự hào khi được đồng hành cùng ${c.hs} trên chặng đường này.\n\nNếu ${c.hs} muốn chinh phục cấp tiếp theo, ${c.X} luôn sẵn sàng nhé! 加油！\n${KY}` },
  { id: '4.8', nhom: 'Cuối khoá', ten: 'Cảm ơn và gửi lời chúc khi học viên dừng học', f: c => `Chào ${c.G} 🌸\n\nCảm ơn ${c.g} đã đồng hành cùng ${c.X} trong khóa ${c.ten_lop} vừa qua. ${c.Xh} rất trân trọng thời gian và sự cố gắng của ${c.hs} trong từng buổi học.\n\nDù tạm dừng ở đây, ${c.X} mong ${c.hs} vẫn giữ thói quen nghe, đọc tiếng Trung mỗi ngày một chút để không quên những gì đã học nhé.\n\nKhi nào muốn học tiếp, ${c.g} cứ nhắn ${c.X} qua Zalo 0358 840 411, ${c.X} luôn sẵn sàng sắp xếp lịch ạ. 🎁 Khi quay lại, ${c.g} được giảm 5% học phí cho khóa đầu tiên đăng ký học lại nhé.\n\nChúc ${c.g}${c.ph ? ` và ${c.hs}` : ''} thật nhiều sức khỏe và mọi việc thuận lợi! ${c.nhom ? '祝你们' : '祝你'}一切顺利！🎋\n${KY}` },
  { id: '5.1', nhom: 'Dịp đặc biệt', ten: 'Chúc Tết', f: c => `新年快乐！万事如意！🧧\n\nNhân dịp Tết Nguyên đán ${namAmMoi()}, ${c.X} chúc ${c.g} và gia đình một năm mới an khang, mọi việc hanh thông.\n\nCảm ơn ${c.g} đã đồng hành cùng Guangyu Hanyu trong năm qua. Năm mới ${c.X} mong tiếp tục được cùng ${c.g} chinh phục tiếng Trung nhé! 🎋\n${KY}` },
  { id: '5.2', nhom: 'Dịp đặc biệt', ten: 'Chúc mừng sinh nhật', f: c => `生日快乐！🎂\n\nChúc mừng sinh nhật ${c.HS}! Chúc ${c.hs} tuổi mới thật nhiều sức khỏe, niềm vui và tiếng Trung ngày càng tiến bộ.\n\nHôm nay đố ${c.hs} đọc được câu này: 祝你天天开心！(Zhù nǐ tiāntiān kāixīn!) 😊\n${KY}` },
  { id: '5.3', nhom: 'Dịp đặc biệt', ten: 'Thông báo nghỉ Tết', f: c => tinNghi(c, true) },
  { id: '5.4', nhom: 'Dịp đặc biệt', ten: 'Thông báo nghỉ lễ', f: c => tinNghi(c, false) },
  { id: '5.5', nhom: 'Dịp đặc biệt', ten: 'Thông báo ưu đãi giảm học phí', f: c => `Chào ${c.G} 🌸\n\nĐể cảm ơn ${c.g} đã luôn đồng hành cùng Guangyu Hanyu, ${c.X} xin gửi một ưu đãi nhỏ cho khóa học tiếp theo ạ:\n\n🎁 Ưu đãi: [giảm …% / tặng thêm … buổi]\n📚 Áp dụng: [khóa nào, lớp 1-1 hay nhóm]\n📅 Thời hạn: đăng ký trước ngày […/…]\n\nNếu ${c.g} đang dự định học tiếp, đây là dịp rất hợp để bắt đầu. ${c.gh} nhắn ${c.X} để ${c.X} giữ lịch học nhé.\n${KY}` },
  { id: '5.6', nhom: 'Dịp đặc biệt', ten: 'Mời bốc lì xì Tết – học viên đang học', f: c => `新春快乐！🧧\n\nTết này Guangyu Hanyu có chuẩn bị một "hộp may mắn" nhỏ để cảm ơn ${c.g} đã học cùng ${c.X} suốt thời gian qua ạ.\n\n${c.gh} chỉ cần vào trang dưới đây, nhập số Zalo và khui 1 hộp. Hộp nào cũng có quà: lì xì may mắn hoặc ưu đãi cho khóa học tiếp theo, kèm thêm một mã tặng người thân.\n\n🔗 https://guangyuhanyu.github.io/lixi/\n\nMỗi số Zalo được khui 1 lần, ${c.X} sẽ tự ghi nhận quà cho ${c.g}. Chúc ${c.g} năm mới thật nhiều may mắn! 🎋\n${KY}` },
  { id: '5.7', nhom: 'Dịp đặc biệt', ten: 'Mời bốc lì xì Tết – người mới, bạn bè', lop: false, f: c => `新春快乐！🧧\n\nChào ${c.g}, Tết này Guangyu Hanyu mở "hộp may mắn" dành cho tất cả mọi người, kể cả những ai chưa từng học cùng ${c.X} ạ.\n\nHộp nào cũng có quà: lì xì may mắn hoặc ưu đãi học phí khi đăng ký khóa học. ${c.gh} chỉ cần nhập số Zalo và khui 1 hộp tại đây:\n\n🔗 https://guangyuhanyu.github.io/lixi/\n\nƯu đãi dùng khi đăng ký trong vòng 3 tháng kể từ ngày nhận. Chúc ${c.g} năm mới an khang, vạn sự như ý! 🎋\n${KY}` },
  /* ---------- Email (có tiêu đề, luôn kèm chữ ký) ---------- */
  { id: '6.1', nhom: 'Email', ten: 'Gửi giáo trình', mail: true, tde: c => `Giáo trình ${tenGT(c)} · Guangyu Hanyu`, f: c => `Chào ${c.G},\n\n${c.Xh} gửi ${c.g} giáo trình ${tenGT(c)} dùng cho khoá học sắp tới:\n${c.drive || '[link hoặc file đính kèm]'}\n\n${c.gh} có thể in ra hoặc mở trên máy tính bảng để tiện ghi chú. Trước buổi đầu, ${c.g} xem qua Bài 1 là được, chưa cần học trước.\n\nTài liệu dành riêng cho học viên của lớp, mong ${c.g} không chia sẻ ra ngoài giúp ${c.X} nhé. Nếu không mở được file, ${c.g} nhắn ${c.X} qua Zalo, ${c.X} gửi lại ngay.\n\n${KY_MAIL}` },
  { id: '6.2', nhom: 'Email', ten: 'Gửi quà tặng kèm', mail: true, lop: false, tde: () => 'Quà tặng học tiếng Trung · Guangyu Hanyu', f: c => `Chào ${c.G},\n\nCảm ơn ${c.g} đã quan tâm đến lớp tiếng Trung của ${c.X}. ${c.Xh} gửi tặng ${c.g} bộ tài liệu nhỏ để bắt đầu thuận lợi hơn:\n\n• 100 mẫu câu thông dụng (50 câu giao tiếp, 50 câu văn phòng)\n• Mẫu giấy luyện viết chữ Hán\n• Lộ trình học [trình độ]\n\nLink tải: [link hoặc file đính kèm]\n\nMỗi ngày ${c.g} chọn 3–5 câu, đọc to vài lần rồi thử dùng ngay trong ngày, sẽ nhớ lâu hơn là học dồn một lúc. Có câu nào chưa rõ cách đọc, ${c.g} cứ hỏi ${c.X} nhé.\n\n${KY_MAIL}` },
  { id: '6.3', nhom: 'Email', ten: 'Báo ưu đãi', mail: true, tde: () => 'Ưu đãi học phí tại Guangyu Hanyu', f: c => `Chào ${c.G},\n\n${c.Xh} gửi ${c.g} thông tin ưu đãi đang áp dụng tại lớp:\n\n• Ưu đãi: [tên ưu đãi, mức giảm …%]\n• Áp dụng cho: [khoá tiếp theo / khoá đầu tiên]\n• Thời hạn: [đến ngày … / không giới hạn ngày]\n\nCác ưu đãi được cộng dồn, tổng tối đa 15% học phí.\n\n${c.gh} muốn dùng ưu đãi này thì trả lời mail hoặc nhắn Zalo cho ${c.X}, ${c.X} tính lại học phí và gửi ${c.g} xem trước khi đăng ký nhé.\n\n${KY_MAIL}` },
  { id: '6.4', nhom: 'Email', ten: 'Gửi bài tập đã sửa', mail: true, tde: () => 'Bài tập [bài …] đã sửa · Guangyu Hanyu', f: c => `Chào ${c.G},\n\n${c.Xh} đã sửa xong bài tập [bài …] của ${c.g}, bản sửa ở đây:\n[link hoặc file đính kèm]\n\nĐiểm làm tốt: [nhớ từ chắc, trật tự câu đúng…]\nCần xem lại: [phân biệt 的 và 得, biến điệu thanh 3…]\n\n${c.gh} đọc lại những chỗ ${c.X} đánh dấu, chép lại câu đúng một lần rồi đọc to. Chỗ nào chưa hiểu, ${c.g} ghi lại để buổi học tới ${c.X} giải thích kỹ hơn nhé.\n\n${KY_MAIL}` },
];
function tenGT(c) { const k = c.k || {}; return k.giao_trinh || (c.L && c.trinh_do !== c.L.ten ? c.trinh_do : '') || '[tên giáo trình]'; }
/* chữ ký có logo con dấu: Gmail không nhận ảnh qua link soạn sẵn → chép thư có định dạng, Thầy dán (⌘V) là có đủ logo */
const DAU_MAIL = 'https://guangyuhanyu.github.io/tai-nguyen/con-dau-mail.png';
const thanMail = nd => String(nd || '').replace(KY_MAIL, '').trimEnd();
const KY_HTML = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#222"><div style="font-size:16px;color:#5E1F0B">千里之行，始于足下。</div><div style="color:#49717E">Qiān lǐ zhī xíng, shǐ yú zú xià.</div><div><i>Hành trình ngàn dặm bắt đầu từ một bước chân.</i></div><br><div>Thân mến,</div><div><b>Chí Quang Vy</b></div><div><a href="https://guangyuhanyu.github.io" style="color:#49717E">Guangyu Hanyu · 光余汉语</a></div><div>Zalo: 0358 840 411</div><br><img src="${DAU_MAIL}" alt="Guangyu Hanyu" width="84" style="width:84px;height:auto;display:block"></div>`;
const mailHtml = nd => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#222">${esc(thanMail(nd)).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').split('\n').map(d => `<div>${d || '<br>'}</div>`).join('')}</div><br>${KY_HTML}`;
function chepMail(nd) {
  let ok = false; const html = mailHtml(nd), chu = `${thanMail(nd)}\n\n${KY_MAIL}`;
  const ghi = e => { e.preventDefault(); e.clipboardData.setData('text/html', html); e.clipboardData.setData('text/plain', chu); ok = true; };
  const o = document.createElement('div'); o.contentEditable = 'true'; o.innerHTML = html; o.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(o);   // Safari cần có vùng chọn thật
  try { const r = document.createRange(), sl = getSelection(); r.selectNodeContents(o); sl.removeAllRanges(); sl.addRange(r); document.addEventListener('copy', ghi, true); document.execCommand('copy'); sl.removeAllRanges(); } catch (e) { }
  document.removeEventListener('copy', ghi, true); o.remove();
  if (!ok) chepNgay(chu); return ok;
}
function moGmail(den, tde, nd) {
  const ok = chepMail(nd), q = encodeURIComponent;
  if (!ok) toast('Máy chưa chép được logo, chỉ chép phần chữ', 'canh');
  if (laMayTinh()) window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${q(den)}&su=${q(tde)}`, '_blank');
  else location.href = `mailto:${den}?subject=${q(tde)}`;
  if (ok) toast(laMayTinh() ? 'Đã chép thư kèm logo ✓ Trong Gmail bấm vào ô nội dung rồi ⌘V' : 'Đã chép thư kèm logo ✓ Trong app Mail giữ ô nội dung → Dán');
}
const tinTheoId = id => TIN.find(x => x.id === id);
/* tin cho người chưa học: giữ cách xưng của lớp đang chọn, gọi chung Anh/chị/bạn */
const ctxNguoiMoi = (T, c) => T.lop === false ? { X: c.X, Xh: c.Xh, G: 'Anh/chị/bạn', Gh: 'Anh/chị/bạn', g: 'Anh/chị/bạn', gh: 'Anh/chị/bạn', HS: 'Anh/chị/bạn', hs: 'Anh/chị/bạn', hsh: 'Anh/chị/bạn', ten_lop: '' } : c;

function tinHocPhi(c, nhom, them = '') {
  const t = c.t, conChu = t ? (t.conLai > 0 ? `chỉ còn ${luongChu(t, t.conLai)} nữa là hoàn thành rồi ạ` : 'đã hoàn thành rồi ạ') : 'chỉ còn 1 buổi nữa là hoàn thành rồi ạ';
  const ck = `${ckChu()}\n   Nội dung: ${c.nhom || nhom ? c.ten_lop : (c.h && typeof cachGoi === 'function' ? cachGoi(c.h).ten : c.ten_lop)} ${c.trinh_do && c.trinh_do !== c.ten_lop ? c.trinh_do : ''}`.trimEnd();
  return `Chào ${nhom ? (c.nhom ? c.G : 'cả nhóm') : c.G} 🌿\n\nKhóa ${nhom ? 'hiện tại của lớp' : 'học hiện tại'} ${conChu}. ${c.Xh} ${nhom ? 'gửi thông tin khóa tiếp theo để' : 'nhắn trước để'} ${nhom ? c.g : c.g} tiện sắp xếp${nhom ? '' : ' cho khóa tiếp theo'}:\n\n📚 Khóa: ${c.trinh_do || '[…]'} – ${c.luong_moi}${them}\n💰 Học phí${nhom ? ' cả lớp' : ''}: ${c.hp_moi ? tien(c.hp_moi) : '[…]'}\n📅 Hạn đóng: trước ngày ${tm(c.han)}\n🏦 Thông tin chuyển khoản: ${ck}\n\n${nhom ? `${hoa(c.g)} chia học phí với nhau rồi nhờ một bạn đại diện chuyển tổng cho ${c.X} giúp nhé. Cảm ơn ${c.nhom ? c.G : 'cả nhóm'} đã đồng hành cùng ${c.X}! 🎋` : `Nếu muốn đổi lịch học hay có gì cần trao đổi thêm, ${c.g} cứ nhắn ${c.X} nhé. Cảm ơn ${c.g} đã đồng hành cùng ${c.X}! 🎋`}\n${KY}`;
}
function offSap(ten) {
  const hn = homNay();
  return (caiDat('ngay_off', []) || []).filter(o => o.den >= hn && (ten == null || /tết/i.test(o.ten || '') === ten)).sort((a, b) => a.tu.localeCompare(b.tu))[0];
}
function tinNghi(c, tet) {
  const o = offSap(tet ? true : null) || offSap(null);
  const sau = o && c.L ? S.buoi_hoc.filter(b => b.lop_id === c.L.id && b.trang_thai === 'du_kien' && b.ngay > o.den).sort(soBuoi)[0] : null;
  if (tet) return `Chào ${c.g} 🌸\n\n${c.Xh} xin thông báo lịch nghỉ Tết của lớp:\n🧧 Nghỉ từ: ngày ${o ? ngayNgan(o.tu) : '[…/…]'} đến hết ngày ${o ? ngayNgan(o.den) : '[…/…]'}\n📚 Học lại: ${sau ? ngayDep(sau.ngay) : '[Thứ…, ngày …/…]'}, giờ học như cũ\n\nCác buổi nghỉ không tính vào khóa học. Nếu ${c.g} muốn học tiếp trong thời gian này, cứ nhắn ${c.X} để sắp xếp nhé.\n${KY}`;
  return `Chào ${c.g} 🌿\n\nNhân dịp ${o ? o.ten : '[lễ …]'}, lớp mình nghỉ ${o ? (o.tu === o.den ? `buổi ${ngayDep(o.tu)}` : `từ ngày ${ngayNgan(o.tu)} đến hết ngày ${ngayNgan(o.den)}`) : 'buổi [Thứ…, ngày …/…]'} ạ. Buổi học này sẽ được [dời sang … / giữ nguyên, không tính vào khóa].\n\nChúc ${c.g} kỳ nghỉ vui vẻ, hẹn gặp lại vào ${sau ? THU_DAI_TM[s2d(sau.ngay).getDay()] + ' (' + ngayNgan(sau.ngay) + ')' : '[Thứ…]'} nhé!\n${KY}`;
}
function khungGoiY(c) {
  if (typeof khungTrongNgay !== 'function') return '🕐 [Thứ…, … giờ]\n🕐 [Thứ…, … giờ]';
  const tl = (c.k && c.k.thoi_luong_phut) || 90, ds = [], hn = homNay();
  for (let i = 1; i <= 10 && ds.length < 3; i++) {
    const n = congNgay(hn, i), k = khungTrongNgay(n);
    const kh = k.trong.find(([a, b]) => b - a >= tl);
    if (kh) ds.push(`🕐 ${THU_DAI_TM[s2d(n).getDay()]} (${ngayNgan(n)}), ${pad(Math.floor(kh[0] / 60))}:${pad(kh[0] % 60)}`);
  }
  return ds.length ? ds.join('\n') : '🕐 [Thứ…, … giờ]\n🕐 [Thứ…, … giờ]';
}
function namAmMoi() {
  try { const hn = homNay(); for (let i = 0; i < 400; i++) { const n = congNgay(hn, i), a = AL.cua(n); if (a.ngay === 1 && a.thang === 1) { const nam = s2d(n).getFullYear(), cc = AL.canChi && a.nam ? AL.canChi(a.nam) : ''; return cc && !/undefined/.test(cc) ? `${cc} ${nam}` : String(nam); } } } catch (e) { }
  return '';
}

/* ---------- đánh dấu đã gửi ---------- */
const daGui = () => caiDat('tin_da_gui', {}) || {};
async function danhDauGui(key) {
  if (!key) return; const d = { ...daGui(), [key]: homNay() };
  const han = congNgay(homNay(), -120); Object.keys(d).forEach(k => { if (d[k] < han) delete d[k]; });
  await luuCaiDat('tin_da_gui', d);
}

/* ---------- hộp soạn tin ---------- */
function moTin(id, lopId, hvId, key) {
  const T = tinTheoId(id); if (!T) return;
  const L = lopId ? lopTheoId(lopId) : null, hv = hvId ? hvTheoId(hvId) : null;
  const c = ctxNguoiMoi(T, ctxTin(L, hv)), txt = (typeof ndThay === 'function' ? ndThay(T.f(c)) : T.f(c)), sdt = (hv && hv.sdt) || c.sdt || '';
  moHop({
    tieuDe: `💬 ${T.id} ${T.ten}${L ? ' · ' + esc(L.ten) : ''}`, rong: true,
    noiDung: `<p class="mo nho">Đã điền sẵn từ dữ liệu lớp${L ? ` · xưng "${esc(c.X)}", gọi "${esc(c.G)}"` : ''}. Chỗ […] Thầy điền thêm; sửa thẳng trong ô được.</p>
      <textarea class="o-tin tm-o" rows="16">${esc(txt)}</textarea>`,
    nut: [
      ...(key ? [{ chu: '✓ Đã gửi', trai: true, bam: async () => { await danhDauGui(key); toast('Đã đánh dấu đã gửi'); ve(); } }] : []),
      { chu: '⧉ Chép', bam: async n => { chepNgay($('.tm-o', n).value); if (key) await danhDauGui(key); toast('Đã chép – dán vào Zalo nhé ✓'); ve(); } },
      { chu: sdt ? `💬 Gửi Zalo · ${esc(hv ? hv.ten_goi || hv.ho_ten : 'học viên')}` : '💬 Chép & mở Zalo', kieu: 'chinh', bam: n => { guiZalo($('.tm-o', n).value, sdt); if (key) danhDauGui(key).then(() => ve()); } }],
  });
}

/* ---------- gợi ý tin nên gửi hôm nay ---------- */
function goiYTin() {
  const hn = homNay(), mai = congNgay(hn, 1), gui = daGui(), ds = [], now = new Date(), phut = now.getHours() * 60 + now.getMinutes();
  const them = (key, id, L, hv, ly) => { if (!gui[key]) ds.push({ key, id, L, hv, ly }); };
  const lops = S.lop.filter(L => L.dang_hoat_dong !== false);
  lops.forEach(L => {
    const bs = S.buoi_hoc.filter(b => b.lop_id === L.id && b.trang_thai !== 'huy').sort(soBuoi);
    const day = bs.filter(b => b.trang_thai === 'da_day');
    const dau = bs.filter(b => b.trang_thai !== 'nghi')[0];
    if (dau && !day.length && dau.trang_thai === 'du_kien') {          // khai giảng
      const d = Math.round((s2d(dau.ngay) - s2d(hn)) / 864e5);
      if (d >= 2 && d <= 7) them(`2.4:L${L.id}`, '2.4', L, null, `Gửi thông tin khai giảng (gộp 1 tin) · khai giảng ${ngayNgan(dau.ngay)}`);
      if (d >= 2 && d <= 3) them(`2.1:L${L.id}`, '2.1', L, null, `Khai giảng ${ngayNgan(dau.ngay)}`);
      if (d === 1) them(`2.2:L${L.id}`, '2.2', L, null, 'Khai giảng ngày mai');
      if (d === 0) them(`2.3:L${L.id}`, '2.3', L, null, 'Khai giảng hôm nay');
    }
    bs.filter(b => b.ngay === hn).forEach(b => {
      const bd = b.gio_bat_dau ? gio2phut(b.gio_bat_dau) : null;
      if (b.trang_thai === 'du_kien' && bd != null && phut >= bd - 60 && phut <= bd + 20 && day.length) them(`3.1:b${b.id}`, '3.1', L, null, `Học lúc ${b.gio_bat_dau.slice(0, 5)}`);
      if (b.trang_thai === 'da_day') them(`3.2:b${b.id}`, '3.2', L, null, 'Vừa dạy xong buổi hôm nay');
    });
    const toiMai = bs.find(b => b.ngay === mai && b.trang_thai === 'du_kien'), vua = day[day.length - 1];
    if (toiMai && vua && vua.bai_tap) them(`3.3:b${toiMai.id}`, '3.3', L, null, `Mai học, bài tập: ${vua.bai_tap.slice(0, 40)}`);
    const qua = bs.filter(b => b.ngay <= hn && b.trang_thai !== 'du_kien').slice(-2);
    if (qua.length === 2 && qua.every(b => b.trang_thai === 'nghi') && qua[1].ngay >= congNgay(hn, -14)) them(`3.6:b${qua[1].id}`, '3.6', L, null, 'Vắng 2 buổi liền');
    const k = khoaHienTai(L.id), t = k ? tk(k) : null;
    if (k && !k.ket_thuc && t && t.conLai > 0 && t.conLai <= nguongGiaHan() && t.daHoc > 0 && !khoaCuaLop(L.id).some(x => x.id > k.id)) {
      const nhom = L.loai === 'nhom' || hvCuaLop(L.id).length > 1;
      them(`${nhom ? '4.2' : '4.1'}:k${k.id}`, nhom ? '4.2' : '4.1', L, null, `Còn ${luongChu(t, t.conLai)}`);
    }
    const tts = (S.thanh_toan || []).filter(x => x.lop_id === L.id && x.ngay === hn);
    tts.forEach(x => { const dau1 = khoaCuaLop(L.id).length <= 1 && !day.length; them(`${dau1 ? '1.5' : '4.4'}:tt${x.id}`, dau1 ? '1.5' : '4.4', L, null, `Vừa nhận ${tien(x.so_tien)}`); });
  });
  // khoá vừa kết thúc mà không học tiếp → 4.8 (trong 30 ngày)
  S.lop.forEach(L => {
    const ks = khoaCuaLop(L.id); if (!ks.length) return; const k = ks[ks.length - 1];
    if (!k.ket_thuc || ks.some(x => !x.ket_thuc)) return;
    const cuoi = S.buoi_hoc.filter(b => b.khoa_id === k.id && b.trang_thai === 'da_day').sort(soBuoi).pop();
    if (cuoi && cuoi.ngay >= congNgay(hn, -30)) them(`4.8:k${k.id}`, '4.8', L, null, 'Khoá đã đóng, không học tiếp');
  });
  // sinh nhật hôm nay
  S.hoc_vien.forEach(h => { if (h.ngay_sinh && typeof sinhNhatSap === 'function' && sinhNhatSap(h) === 0) { const L = (typeof lopCuaHv === 'function' ? lopCuaHv(h.id) : [])[0]; them(`5.2:h${h.id}:${hn.slice(0, 4)}`, '5.2', L || null, h, `Sinh nhật ${h.ten_goi || h.ho_ten}`); } });
  // ngày off sắp tới (trong 7 ngày) → thông báo nghỉ cho các lớp có buổi bị ảnh hưởng
  (caiDat('ngay_off', []) || []).filter(o => o.tu >= hn && o.tu <= congNgay(hn, 7)).forEach(o => {
    const tet = /tết/i.test(o.ten || '');
    lops.filter(L => S.buoi_hoc.some(b => b.lop_id === L.id && b.ngay >= o.tu && b.ngay <= o.den)).forEach(L => them(`${tet ? '5.3' : '5.4'}:o${o.tu}:L${L.id}`, tet ? '5.3' : '5.4', L, null, `Nghỉ ${o.ten || ''} ${ngayNgan(o.tu)}`));
  });
  // Tết âm lịch trong 3 ngày tới → chúc Tết
  try { for (let i = 0; i <= 3; i++) { const n = congNgay(hn, i), a = AL.cua(n); if (a.ngay === 1 && a.thang === 1) { lops.forEach(L => them(`5.1:${n}:L${L.id}`, '5.1', L, null, `Mùng 1 Tết ${ngayNgan(n)}`)); break; } } } catch (e) { }
  return ds;
}
function tinHomNay() {
  const ds = goiYTin(); if (!ds.length) return '';
  return `<section class="the-giay tm-hn"><div class="dau-muc"><h2 class="co-icon">${ICON['tin-mau'] || ''}Tin nên gửi hôm nay <span class="dem-nho">${ds.length}</span></h2><a href="#/tin-mau">Tất cả →</a></div>
    <ul class="tm-ds">${ds.slice(0, 12).map(x => `<li><button class="tm-mo" data-act="tm-mo" data-id="${x.id}" data-lop="${x.L ? x.L.id : ''}" data-hv="${x.hv ? x.hv.id : ''}" data-key="${esc(x.key)}">
      <b>${esc(x.L ? x.L.ten : (x.hv ? x.hv.ten_goi || x.hv.ho_ten : ''))}</b><span>${x.id} ${esc(tinTheoId(x.id).ten)}</span><small>${esc(x.ly)}</small></button>
      <button class="nut-tron nho" title="Bỏ qua" data-act="tm-bo" data-key="${esc(x.key)}">×</button></li>`).join('')}</ul></section>`;
}

/* ---------- trang Tin nhắn mẫu ---------- */
const TM = { lop: null, hv: null, chon: '4.1', tab: 'tin' };
function vTinMau() {
  if (typeof napTinRieng === 'function') napTinRieng();
  const lops = S.lop.filter(L => L.dang_hoat_dong !== false).sort((a, b) => a.ten.localeCompare(b.ten));
  if (TM.lop && !lopTheoId(TM.lop)) TM.lop = null;
  const L = TM.lop ? lopTheoId(TM.lop) : null, hvs = L ? hvCuaLop(L.id) : [];
  if (TM.hv && !hvs.some(h => h.id === TM.hv)) TM.hv = null;
  const T = tinTheoId(TM.chon) || TIN[0], x = xhLop(L);
  const c = ctxNguoiMoi(T, ctxTin(L, TM.hv ? hvTheoId(TM.hv) : null));
  const nhoms = [...new Set(['Email', ...TIN.map(t => t.nhom)])];   /* Email để đầu cho dễ thấy */
  const tabs = `<header class="dau-trang gon"><div><p class="mat-tren">Tin nhắn & ảnh PNG</p><h1>${ICON['tin-mau'] || ''} Mẫu</h1></div></header>
  <div class="tk-loc"><button class="nut ${TM.tab !== 'png' ? 'chinh' : ''}" data-act="tm-tab" data-tab="tin"><span class="co-icon">${ICON['tin-mau'] || ''}Tin nhắn mẫu</span></button><button class="nut ${TM.tab === 'png' ? 'chinh' : ''}" data-act="tm-tab" data-tab="png"><span class="co-icon">${ICON['png'] || ''}PNG mẫu</span></button></div>`;
  if (TM.tab === 'png') return tabs + vPngMau(lops, L);
  return tabs + `
  <div class="tm-luoi">
    <aside class="the-giay tm-trai">
      <button class="nut chinh nho" data-act="tm-them" style="width:100%;margin-bottom:8px">＋ Thầy tự thêm tin</button>
      ${nhoms.map(n => `<h4>${n}</h4>${TIN.filter(t => t.nhom === n).map(t => `<button class="tm-muc ${t.id === T.id ? 'on' : ''}" data-act="tm-chon" data-id="${t.id}"><i>${t.id}</i>${esc(t.ten)}</button>`).join('')}`).join('')}
    </aside>
    <section class="the-giay tm-phai">
      <div class="tm-cd">
        <label>Lớp<select data-act-change="tm-lop"><option value="">— Không chọn lớp (gửi người mới) —</option>${lops.map(l => `<option value="${l.id}" ${L && l.id === L.id ? 'selected' : ''}>${esc(l.ten)}</option>`).join('')}</select></label>
        ${hvs.length > 1 ? `<label>Gửi riêng cho<select data-act-change="tm-hv"><option value="">Cả lớp</option>${hvs.map(h => `<option value="${h.id}" ${TM.hv === h.id ? 'selected' : ''}>${esc(h.ten_goi || h.ho_ten)}</option>`).join('')}</select></label>` : ''}
        ${L ? `<label>Thầy tự xưng<select data-act-change="tm-xh" data-k="tu">${TU_CHON.map(([v, t]) => `<option value="${v}" ${x.tu === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>Gọi học viên<select data-act-change="tm-xh" data-k="goi">${GOI_CHON.map(([v, t]) => `<option value="${v}" ${x.goi === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}
      </div>
      ${T.lop === false && L ? '<p class="mo nho">Tin này dành cho người chưa học, nên chỉ lấy cách xưng của lớp, không điền dữ liệu lớp.</p>' : ''}
      ${!L && T.lop !== false ? '<p class="mo nho">Chọn lớp để web tự điền tên, lịch, link, học phí…</p>' : ''}
      <h3 class="tm-tieu">${T.id} ${esc(T.ten)}${T.rieng ? ` <button class="nut nho" data-act="tm-sua-rieng" data-rid="${T.rid}">✎ Sửa tin này</button>` : ` <button class="nut nho" data-act="tm-sua-goc" data-id="${T.id}">✎ Sửa tin này</button>${T.daSua ? ' <span class="the canh">Thầy đã sửa</span>' : ''}`}</h3>
      ${T.mail ? `<div class="tm-cd tm-mail"><label>Gửi đến<input id="tm-den" type="email" value="${esc((c.h && c.h.email) || '')}" placeholder="Gmail học viên"></label><label>Tiêu đề<input id="tm-tde" value="${esc(T.tde(c))}"></label></div>` : ''}
      <textarea class="o-tin tm-o" id="tm-o" rows="${T.mail ? 14 : 18}">${esc((t => T.mail ? thanMail(t) : t)(typeof ndThay === 'function' ? ndThay(T.f(c)) : T.f(c)))}</textarea>
      ${T.mail ? `<div style="background:#fff;border:1px solid var(--vien);border-radius:12px;padding:12px 15px;margin:0 0 12px"><p class="mo nho" style="margin:0 0 6px">Chữ ký tự kèm cuối thư</p>${KY_HTML}</div><p class="mo nho">Bấm <b>Mở Gmail</b>, rồi dán (⌘V) vào ô nội dung: thư và logo vào cùng lúc.</p>` : ''}
      <div class="nhom-nut"><button class="nut" data-act="tm-chep">⧉ Chép</button>${T.mail ? '<button class="nut chinh" data-act="tm-gmail">✉ Mở Gmail</button>' : ''}${T.mail ? '' : `<button class="nut chinh" data-act="tm-zalo" data-sdt="${esc(c.sdt || '')}">💬 ${c.sdt ? 'Gửi Zalo' : 'Chép & mở Zalo'}</button>`}</div>
    </section>
  </div>`;
}
/* tab PNG mẫu: mọi mẫu xuất PNG + ảnh mẫu Thầy tự thêm */
function vPngMau(lops, L) {
  const mo = { '01': 'Gửi khi lớp mới khai giảng', '02': 'Báo buổi đã học, học phí', '03': 'Xác nhận đã nhận học phí', '04': 'Thông báo nghỉ, đổi lịch…', '05': 'Chứng nhận hoàn thành khoá', '06': 'Bảng học phí kèm 1-1', '07': 'Hướng dẫn cho học viên mới', '08': 'Bảng học phí lớp nhóm', '09': 'Thiệp sinh nhật học viên', '10': 'Phiếu ưu đãi / voucher' };
  return `<section class="the-giay">
    <div class="tm-cd"><label>Lớp<select data-act-change="tm-lop"><option value="">— Chọn lớp để web tự điền dữ liệu —</option>${lops.map(l => `<option value="${l.id}" ${L && l.id === L.id ? 'selected' : ''}>${esc(l.ten)}</option>`).join('')}</select></label></div>
    <div class="png-luoi">${(typeof MAU_PNG !== 'undefined' ? MAU_PNG : []).map(m => `<button class="png-the co-anh" data-act="png-mau" data-mau="${m.id}"><span class="png-anh"><img src="templates/anh/xem/m${m.id}.jpg" alt="" loading="lazy"></span><i>${m.id}</i><b>${esc(m.ten)}</b><small>${mo[m.id] || ''}</small></button>`).join('')}
      <button class="png-the rieng" data-act="anh-rieng"><i>＋</i><b>Ảnh mẫu của Thầy</b><small>Thầy tự thêm, chép, tải</small></button></div>
    <div class="nhom-nut" style="margin-top:12px"><button class="nut" data-act="chu-han">🖼 Ảnh story mỗi tuần</button><button class="nut" data-act="anh-le">🎉 Ảnh story chúc mừng lễ</button></div><p class="mo nho" style="margin-top:10px">Bấm vào mẫu Thầy cần, rồi chọn lớp để web tự điền, hoặc tự nhập thông tin. Chữ trên ảnh bấm vào là sửa được.</p></section>`;
}
const HD_TM = {
  'tm-tab': el => { TM.tab = el.dataset.tab; ve(); },
  'png-mau': el => moChonMau(el.dataset.mau),
  'tm-lop-mo': el => { TM.lop = Number(el.dataset.lop); TM.hv = null; location.hash = '#/tin-mau'; },
  'tm-mo': el => moTin(el.dataset.id, Number(el.dataset.lop) || null, Number(el.dataset.hv) || null, el.dataset.key),
  'tm-bo': async el => { await danhDauGui(el.dataset.key); ve(); },
  'tm-chon': el => { TM.chon = el.dataset.id; ve(); },
  'tm-gmail': () => moGmail($('#tm-den').value.trim(), $('#tm-tde').value, $('#tm-o').value),
  'tm-zalo': el => guiZalo($('#tm-o').value, el.dataset.sdt),
  'tm-chep': async () => { if ((tinTheoId(TM.chon) || {}).mail) { const ok = chepMail($('#tm-o').value); toast(ok ? 'Đã chép thư kèm logo – dán vào Gmail nhé ✓' : 'Chỉ chép được phần chữ', ok ? '' : 'canh'); return; } await navigator.clipboard.writeText($('#tm-o').value); toast('Đã chép – dán vào Zalo nhé ✓'); },
};
const HD_TM_DOI = {
  'tm-lop': el => { TM.lop = Number(el.value) || null; TM.hv = null; ve(); },
  'tm-hv': el => { TM.hv = Number(el.value) || null; ve(); },
  'tm-xh': async el => { const L = lopTheoId(TM.lop); if (!L) return; const all = { ...(caiDat('xung_ho', {}) || {}) }; all[L.id] = { ...xhLop(L), [el.dataset.k]: el.value }; await luuCaiDat('xung_ho', all); toast('Đã lưu xưng hô cho lớp ✓'); ve(); },
};
if (typeof ICON !== 'undefined' && !ICON['tin-mau']) ICON['tin-mau'] = ICON['den-long'] || ICON['cong-viec'] || '';

/* chọn mẫu PNG: xem ảnh mẫu → điền theo lớp hoặc tự nhập */
function moChonMau(mau) {
  const m = MAU_PNG.find(x => x.id === mau); if (!m) return;
  const lops = (S.lop || []).filter(l => typeof lopDangHoc !== 'function' || lopDangHoc(l)).sort((a, b) => String(a.ten).localeCompare(String(b.ten), 'vi'));
  const ds = lops.length ? lops : (S.lop || []);
  const { nen, dong } = moHop({
    tieuDe: `Mẫu ${m.id} · ${esc(m.ten)}`,
    noiDung: `<div class="chon-mau">
      <img class="chon-mau-anh" src="templates/anh/xem/m${m.id}.jpg" alt="">
      <div class="chon-mau-ben">
        <label>Điền theo lớp<select data-cm-lop><option value="">— Chọn lớp —</option>${ds.map(l => `<option value="${l.id}" ${TM.lop === l.id ? 'selected' : ''}>${esc(l.ten)}</option>`).join('')}</select></label>
        <button class="nut chinh" data-cm="lop" style="width:100%">Mở với lớp này</button>
        <p class="mo nho" style="text-align:center;margin:12px 0">hoặc</p>
        <button class="nut" data-cm="tu" style="width:100%">✍ Tự nhập thông tin</button>
        <p class="mo nho" style="margin-top:8px">Tự nhập: mở mẫu trống (không theo lớp nào), bấm vào chữ trên ảnh để gõ, xong tải hoặc chép ảnh.</p>
      </div></div>`
  });
  nen.addEventListener('click', e => {
    const b = e.target.closest('[data-cm]'); if (!b) return;
    if (b.dataset.cm === 'lop') {
      const id = Number($('[data-cm-lop]', nen).value);
      if (!id) { toast('Thầy chọn lớp trước nhé', 'canh'); $('[data-cm-lop]', nen).focus(); return; }
      TM.lop = id; dong(); moXuatPNG(id, mau);
    } else { dong(); moTuNhap(mau); }
  });
}
/* xuất PNG tự nhập: mở mẫu trống, sửa thẳng trên ảnh */
function moTuNhap(mau) {
  const m = MAU_PNG.find(x => x.id === mau); if (!m) return;
  const coZh = !['07', '08', '09', '10'].includes(mau);
  const st = { lang: 'vi', loai: 'le', nen: '', kho: '' };
  const MAU_NEN = [['', 'Theo loại (mặc định)'], ['#425961', 'Xám xanh'], ['#7F2015', 'Đỏ son'], ['#2B3F5C', 'Lam chàm'], ['#2E5B4F', 'Ngọc bích'], ['#5B3D2A', 'Nâu trà'], ['#4A3956', 'Tím mực'], ['#4D5636', 'Xanh rêu'], ['#2A2E30', 'Mực đen'], ['kem', 'Kem sáng']];
  const { nen } = moHop({
    tieuDe: `Tự nhập – Mẫu ${m.id} · ${esc(m.ten)}`, rong: true,
    noiDung: `<div class="xuat-png">
      <aside class="xp-ben">
        ${coZh ? '<div class="phan-doan rong"><button data-tn="lang" data-v="vi" class="on">Tiếng Việt</button><button data-tn="lang" data-v="zh">中文 + tiếng Việt</button></div>' : ''}
        ${mau === '04' ? `<label>Loại thông báo<select data-tn-in="loai"><option value="le">Nghỉ lễ</option><option value="tet">Nghỉ Tết</option><option value="doi">Đổi lịch học</option><option value="kt">Lịch kiểm tra</option></select></label>
        <label>Khổ ảnh<select data-tn-in="kho"><option value="">Bài đăng 4:5</option><option value="story">Story 9:16 (Zalo, Facebook)</option></select></label>
        <label>Màu nền<select data-tn-in="nen">${MAU_NEN.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>` : ''}
        <p class="mo nho">Bấm thẳng vào chữ trên ảnh để gõ thông tin. Ô nào bỏ trống sẽ không in ra.</p>
        <div class="nhom-nut" style="flex-direction:column;align-items:stretch"><button class="nut chinh" data-tn="tai">⬇ Tải ảnh PNG</button><button class="nut" data-tn="chep">⧉ Chép ảnh (dán vào Zalo)</button></div>
        <p class="mo nho" id="tn-tt"></p>
      </aside>
      <div class="xp-xem"><iframe id="tn-khung" class="tn-khung" title="Xem trước"></iframe></div></div>`
  });
  const khung = $('#tn-khung', nen);
  const dinhCo = () => { try { const w = khung.contentWindow, vo = khung.parentElement, rong = (w.GY_RONG || 800) + 32; khung.style.width = rong + 'px'; const cao = w.document.documentElement.scrollHeight; khung.style.height = cao + 'px'; const ti = Math.min(1, (vo.clientWidth - 32) / rong); khung.style.transformOrigin = 'top left'; khung.style.transform = `scale(${ti})`; khung.style.marginBottom = `${-(1 - ti) * cao}px`; khung.style.marginRight = `${-(1 - ti) * rong}px`; } catch (e) { } };
  const apDung = () => { const w = khung.contentWindow; if (!w) return; if (mau === '04') { if (typeof w.dat === 'function') try { w.dat(st.loai); } catch (e) { } if (w.datNen) w.datNen(st.nen); if (w.datKho) w.datKho(st.kho); } setTimeout(dinhCo, 250); };
  const nap = () => { khung.onload = () => { apDung(); setTimeout(dinhCo, 800); }; khung.src = `templates/m${mau}${st.lang === 'zh' && coZh ? 'z' : ''}.html?v=10.96`; };
  nap();
  nen.addEventListener('change', e => { const i = e.target.closest('[data-tn-in]'); if (!i) return; st[i.dataset.tnIn] = i.value; apDung(); });
  nen.addEventListener('click', async e => {
    const b = e.target.closest('[data-tn]'); if (!b) return; const a = b.dataset.tn;
    if (a === 'lang') { st.lang = b.dataset.v; $$('[data-tn=lang]', nen).forEach(x => x.classList.toggle('on', x === b)); nap(); return; }
    const tt = $('#tn-tt', nen); b.disabled = true; tt.textContent = 'Đang tạo ảnh…';
    try {
      const ten = `${m.file}${mau === '04' ? '-' + st.loai : ''}${st.kho === 'story' ? '-story' : ''}${st.lang === 'zh' && coZh ? '-zh' : ''}.png`;
      if (a === 'tai') { const blob = await khung.contentWindow.chupAnh(); taiFile(blob, ten, 'image/png'); tt.textContent = 'Đã tải ảnh ✓'; }
      else { const hua = khung.contentWindow.chupAnh().then(x => new Blob([x], { type: 'image/png' })); await navigator.clipboard.write([new ClipboardItem({ 'image/png': hua })]); tt.textContent = 'Đã chép ảnh – mở Zalo và dán ✓'; }
    } catch (er) { tt.textContent = 'Chưa tạo được ảnh, Thầy thử lại nhé'; console.error(er); }
    b.disabled = false;
  });
}
