// Câu chữ của app. Câu hỏi lấy từ lesson plan khoá phim hoạt hình P-AI (buổi 1-3) và slide buổi 1
// (trang 6, 8, 11, 13, 18, 21, 22); chỗ đổi "con" thành "em" là để app gọi trẻ thống nhất là "em".

// Năm tầng của Ngôi nhà phim, đọc từ móng lên mái (màu, biểu tượng theo bộ slide).
export const TANG = {
  kich_ban: { ten: 'Kịch bản', nen: '#102A43', chu: '#FFFFFF', icon: 'pencil' },
  nhan_vat: { ten: 'Nhân vật', nen: '#FF7A21', chu: '#102A43', icon: 'user' },
  canh: { ten: 'Cảnh', nen: '#2EC4B6', chu: '#102A43', icon: 'photo' },
  am_thanh: { ten: 'Âm thanh', nen: '#FFD166', chu: '#102A43', icon: 'music' },
  dung_phim: { ten: 'Dựng phim', nen: '#EF476F', chu: '#102A43', icon: 'movie' },
};

// Bốn phần của kịch bản (buổi 2) và câu hỏi chìa khoá của từng phần.
// Màu, nền nhạt, biểu tượng giống bộ slide: cờ xuất phát, ngọn núi, chìa khoá, bóng đèn.
export const PHAN = {
  p1: { ten: 'Câu chuyện bắt đầu', hoi: 'Nhân vật của em là ai? Ở đâu? Bạn ấy muốn gì?', nen: '#FF7A21', nhat: '#FFE4C7', chu: '#102A43', icon: 'flag' },
  p2: { ten: 'Cao trào', hoi: 'Chuyện gì xảy ra làm bạn ấy gặp khó? Lúc nào hồi hộp nhất?', nen: '#2EC4B6', nhat: '#D6F5F2', chu: '#102A43', icon: 'mountain' },
  p3: { ten: 'Giải quyết', hoi: 'Bạn ấy làm gì để vượt qua?', nen: '#FFD166', nhat: '#FFF3D1', chu: '#102A43', icon: 'key' },
  p4: { ten: 'Bài học', hoi: 'Cuối phim bạn ấy (và người xem) học được gì?', nen: '#EF476F', nhat: '#FFE0E8', chu: '#102A43', icon: 'bulb' },
};

// Sáu hình đại diện: mỗi hình một màu.
export const AVATAR = [
  { id: 'meo', ten: 'Mèo', icon: 'cat', nen: '#FF7A21', net: '#102A43' },
  { id: 'ca', ten: 'Cá', icon: 'fish', nen: '#2EC4B6', net: '#102A43' },
  { id: 'may_quay', ten: 'Máy quay', icon: 'video', nen: '#102A43', net: '#FFFFFF' },
  { id: 'micro', ten: 'Micro', icon: 'microphone', nen: '#EF476F', net: '#102A43' },
  { id: 'bang_mau', ten: 'Bảng màu', icon: 'palette', nen: '#FFD166', net: '#102A43' },
  { id: 'tai_nghe', ten: 'Tai nghe', icon: 'headphones', nen: '#C8102E', net: '#FFFFFF' },
];

// Bốn câu của Phiếu xem phim. Câu 3 hỏi phim xảy ra ở đâu (đếm cảnh để buổi 3, khi lớp đã biết khi nào có cảnh
// mới); mã "3o" khác mã của câu hỏi số cảnh ở bản 1.1.0, để máy đã dùng bản đó không hiện câu trả lời cũ dưới câu mới.
const BON_CAU = [
  ['1', '1. Phim kể chuyện gì?'],
  ['2', '2. Có những nhân vật nào?'],
  ['3o', '3. Phim xảy ra ở đâu?'],
  ['4', '4. Em nghe thấy âm thanh gì?'],
];
const bonO = (tien_to) => BON_CAU.map(([ma, hoi]) => ({ loai: 'o', id: `${tien_to}${ma}`, hoi }));

export const LINK_VE_NHA = 'https://www.youtube.com/watch?v=D6pdm8OTdvE';

// Mỗi buổi: số, tên (theo lộ trình 10 buổi). Buổi đã mở có danh sách hoạt động; mỗi hoạt động là các khối.
// Loại khối: muc (tiêu đề nhỏ), o (câu hỏi: gõ chữ + vẽ), chon (chọn 1 thẻ), ve (bảng vẽ lớn), link,
// goi_y (ô gõ ngắn kèm thẻ gợi ý), phan (phần kịch bản), khung (khung truyện tranh), phim (chiếu phim nháp);
// buổi 3: anh_phieu (ảnh tờ phiếu), so_canh, cao_trao, bang_nv (bảng Nhân vật × Cảnh), anh_nv (ảnh tranh dọc),
// cau_mau (câu giới thiệu), dong_ho (đếm ngược), ve_nv (vẽ từng nhân vật).
export const BUOI = [
  {
    so: 1,
    ten: 'Phim hoạt hình được làm ra thế nào?',
    hoat_dong: [
      {
        id: 'phieu',
        ten: 'Phiếu xem phim',
        phu: 'Xem phim như một đạo diễn',
        hinh: 'pai_ngac_nhien',
        loi: 'Mắt tinh, tai thính nhé!',
        khoi: [
          { loai: 'muc', ten: 'Phim 1: Not Today', ghi: 'Lần 1: chỉ xem. Lần 2: vừa xem vừa ghi.' },
          ...bonO('nt'),
          { loai: 'muc', ten: 'Phim 2: trailer Thế giới trần trụi' },
          ...bonO('tg'),
          {
            loai: 'chon',
            id: 'doan_tang_ai',
            hoi: 'Phim này có AI giúp. Em đoán AI giúp ở tầng nào?',
            lua_chon: Object.entries(TANG).map(([id, tang], i) => ({ id, phu: `Tầng ${i + 1}`, nhan: tang.ten })),
          },
        ],
      },
      {
        id: 'yeu_thich',
        ten: 'Phim hoạt hình em yêu thích',
        phu: 'Nói về phim theo Ngôi nhà phim 5 tầng',
        hinh: 'mai_mim_cuoi',
        loi: 'Em nghĩ về một phim hoạt hình em thích nhất nhé.',
        khoi: [
          { loai: 've', id: 'canh_nho', nhan: 'Vẽ cảnh em nhớ nhất' },
          { loai: 'o', id: 'kich_ban', tang: 'kich_ban', hoi: 'Phim kể chuyện gì?' },
          { loai: 'o', id: 'nhan_vat', tang: 'nhan_vat', hoi: 'Em thích ai?' },
          { loai: 'o', id: 'canh', tang: 'canh', hoi: 'Cảnh nào em nhớ nhất?' },
          { loai: 'o', id: 'am_thanh', tang: 'am_thanh', hoi: 'Nhạc nào em nhớ?' },
          { loai: 'o', id: 'dung_phim', tang: 'dung_phim', hoi: 'Em đoán phim có AI giúp không?' },
        ],
      },
      {
        id: 've_nha',
        ten: 'Bài về nhà',
        phu: 'Xem phim cùng bố mẹ',
        hinh: 'pai_vui_chao',
        loi: 'Trên lớp xem đoạn đầu, về nhà xem hết cùng bố mẹ.',
        khoi: [
          { loai: 'link', href: LINK_VE_NHA, nhan: 'Mở phim Ý nghĩa của tình bạn', ghi: 'Nguồn: kênh YouTube Hạt Giống Tâm Hồn' },
          { loai: 'muc', ten: 'Phân tích đoạn hoạt hình theo Ngôi nhà phim 5 tầng' },
          { loai: 'o', id: 'kich_ban', tang: 'kich_ban', hoi: 'Nhân vật muốn gì?' },
          { loai: 'o', id: 'nhan_vat', tang: 'nhan_vat', hoi: 'Phim kể về ai?' },
          { loai: 'o', id: 'canh', tang: 'canh', hoi: 'Em thích cảnh nào nhất?' },
          { loai: 'o', id: 'am_thanh', tang: 'am_thanh', hoi: 'Nhạc nền làm em thấy thế nào?' },
          { loai: 'o', id: 'dung_phim', tang: 'dung_phim', hoi: 'Em đoán phim có AI giúp không?' },
          { loai: 'muc', ten: 'Nghĩ trước cho buổi 2' },
          { loai: 'o', id: 'ke_ve_ai', hoi: 'Phim của em sẽ kể về ai?' },
        ],
      },
    ],
  },
  {
    so: 2,
    ten: 'Kịch bản là gì?',
    hoat_dong: [
      {
        id: 'kich_ban',
        ten: 'Kịch bản của em',
        phu: 'Câu chuyện bắt đầu, Cao trào, Giải quyết, Bài học',
        hinh: 'pai_co_y_tuong',
        loi: 'Kịch bản là câu chuyện được sắp xếp theo 4 phần.',
        khoi: [
          {
            loai: 'goi_y',
            id: 'nv',
            hoi: 'Nhân vật của em là ai?',
            o_goi_y: 'Nhân vật em nghĩ ra',
            nhac: 'Chưa có ý? Chọn một bạn rồi nghĩ tiếp:',
            hinh_nhac: 'pai_dang_nghi',
            goi_y: ['Chú mèo sợ nước', 'Cô robot bị mất pin', 'Cây nấm muốn đi du lịch'],
          },
          { loai: 'phan', id: 'p1', phan: 'p1' },
          { loai: 'phan', id: 'p2', phan: 'p2', goi_y: 'Bí ý? Thử nghĩ: nếu em là nhân vật, em sợ nhất chuyện gì?' },
          { loai: 'phan', id: 'p3', phan: 'p3' },
          { loai: 'phan', id: 'p4', phan: 'p4', goi_y: 'Phần này em có thể làm sau khi vẽ xong 4 khung.' },
        ],
      },
      {
        id: 'khung',
        ten: '4 khung truyện tranh',
        phu: 'Mỗi khung là 1 phần',
        hinh: 'mai_soi_kinh_lup',
        loi: 'Khung Cao trào: vẽ lúc hồi hộp nhất.',
        ghi: 'Em vẽ trên giấy rồi chụp lại. Tranh vẽ đơn giản là được.',
        khoi: ['p1', 'p2', 'p3', 'p4'].map((p, i) => ({ loai: 'khung', id: `k${i + 1}`, phan: p })),
      },
      {
        id: 'phim',
        ten: 'Chiếu phim nháp',
        phu: 'Ghép 4 khung tranh thành phim nháp',
        hinh: 'pai_cuoi_lon',
        loi: 'Phim nháp đầu tiên của em đây!',
        khoi: [{ loai: 'phim', id: 'da_xem' }],
      },
    ],
  },
  {
    so: 3,
    ten: 'Chia cảnh và nhân vật',
    hoat_dong: [
      {
        id: 'phan_canh',
        ten: 'Bảng phân cảnh của em',
        phu: 'Mỗi ô: Ở đâu? Ai? Làm gì?',
        hinh: 'mai_giai_thich',
        loi: 'Đổi nơi, đổi lúc hoặc có chuyện mới thì sang cảnh mới, ô mới.',
        ghi: 'Em vẽ trên giấy rồi chụp lại. Hình que là đủ.',
        khoi: [
          { loai: 'anh_phieu', id: 'anh', nhan: 'Ảnh bảng phân cảnh của em' },
          { loai: 'so_canh', id: 'so_canh', hoi: 'Phim của em có mấy cảnh?', tu: 5, den: 8, goi_y: 'Bạn 8-9 tuổi làm 5-6 ô, bạn 10-11 tuổi làm 6-8 ô.' },
          { loai: 'cao_trao', id: 'cao_trao', hoi: 'Cảnh nào là Cao trào?', goi_y: 'Cao trào ít nhất 2 cảnh.' },
        ],
      },
      {
        id: 'nhan_vat',
        ten: 'Ai có mặt trong phim em?',
        phu: 'Bảng Nhân vật × Cảnh',
        hinh: 'mai_soi_kinh_lup',
        loi: 'Ghi tên nhân vật, rồi đánh dấu tích vào cảnh có bạn ấy.',
        khoi: [{ loai: 'bang_nv', id: 'bang' }],
      },
      {
        id: 'phac_thao',
        ten: 'Phác thảo nhân vật chính',
        phu: 'Vẽ bằng bút chì, chưa cần đẹp.',
        hinh: 'pai_co_y_tuong',
        loi: 'Vẽ nhanh nhân vật chính trong 6 phút.',
        ghi: 'Em vẽ trên giấy rồi chụp lại.',
        khoi: [
          { loai: 'anh_nv', id: 'anh', nhan: 'Phác thảo nhân vật chính' },
          {
            loai: 'goi_y',
            id: 'tinh_cach',
            hoi: 'Chọn 1 từ tính cách',
            o_goi_y: 'Hoặc em tự gõ 1 từ',
            o_sau: true,
            dai: 20,
            goi_y: ['Dũng cảm', 'Nhút nhát', 'Tò mò', 'Vội vàng', 'Tốt bụng', 'Tinh nghịch'],
          },
        ],
      },
      {
        id: 'gioi_thieu',
        ten: 'Đạo diễn giới thiệu 20 giây',
        phu: 'Ngại nói thì em đọc từ đây cũng được.',
        hinh: 'pai_chao_lon',
        loi: 'Em đứng lên nói trong 20 giây theo mẫu nhé.',
        khoi: [{ loai: 'cau_mau', id: 'muon' }, { loai: 'dong_ho', id: 'da_noi', giay: 20 }],
      },
      {
        id: 've_nha',
        ten: 'Bài về nhà',
        phu: 'Mỗi nhân vật 1 hình, chưa cần đẹp, không vẽ theo mẫu có sẵn.',
        hinh: 'mai_cuoi_tit',
        loi: 'Vẽ tất cả nhân vật trong phim em.',
        ghi: 'Buổi 4 em mang tranh nhân vật và Phiếu Bảng phân cảnh đến lớp.',
        khoi: [{ loai: 've_nv', id: 'nv' }],
      },
    ],
  },
  { so: 4, ten: 'Nhân vật của em là ai?' },
  { so: 5, ten: 'Nhân vật nào xuất hiện ở cảnh nào?' },
  { so: 6, ten: 'Dựng phim không tiếng' },
  { so: 7, ten: 'Âm thanh làm phim hay hơn thế nào?' },
  { so: 8, ten: 'Lồng tiếng và nhạc nền cho phim của em' },
  { so: 9, ten: 'Kể lại hành trình làm phim' },
  { so: 10, ten: 'Liên hoan phim' },
];

// Khoá lưu trong IndexedDB của khung truyện tranh và phần kịch bản: phim nháp đọc từ đây.
export const KHOA_PHIM = {
  nhan_vat: 'b2.kich_ban.nv',
  phan: ['p1', 'p2', 'p3', 'p4'].map((p) => `b2.kich_ban.${p}`),
  khung: ['k1', 'k2', 'k3', 'k4'].map((k) => `b2.khung.${k}`),
};

// Khoá dữ liệu buổi 3 mà nhiều hoạt động cùng đọc (số cảnh, cảnh Cao trào, bảng Nhân vật × Cảnh).
export const KHOA_B3 = {
  so_canh: 'b3.phan_canh.so_canh',
  cao_trao: 'b3.phan_canh.cao_trao',
  bang: 'b3.nhan_vat.bang',
};

export function timHoatDong(so, id) {
  const buoi = BUOI.find((b) => b.so === Number(so));
  const hd = buoi?.hoat_dong?.find((h) => h.id === id);
  return hd ? { buoi, hd } : null;
}
