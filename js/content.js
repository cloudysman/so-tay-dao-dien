// Câu chữ của app. Câu hỏi lấy từ lesson plan khoá phim hoạt hình P-AI (buổi 1-3) và slide buổi 1
// (trang 6, 8, 11, 13, 18, 21, 22); chỗ đổi "con" thành "em" là để app gọi trẻ thống nhất là "em".
// 5 trò chơi đầu buổi 1 nằm riêng ở noi_dung_b1.js, chín hoạt động buổi 2 ở noi_dung_b2.js.
import { HOAT_DONG_B1 } from './noi_dung_b1.js';
import { HOAT_DONG_B2, CHANG } from './noi_dung_b2.js';
import { ngonNgu } from './dich.js';

// Phiên bản app: hiện ở cuối mục bố mẹ, thầy và gửi kèm kết quả cho thầy. Đổi cùng PHIEN_BAN (tệp ở gốc dự án).
export const PHIEN_BAN = '2.1.1';
export const NGAY_PHIEN_BAN = '29/12/2026';

// Năm tầng của Ngôi nhà phim, đọc từ móng lên mái (màu, biểu tượng theo bộ slide). ten_en: tên tầng bằng tiếng Anh khi khác
// cách dịch thường của chữ đó (tầng Characters, Scenes; ở chỗ khác "Nhân vật" là Character, "Cảnh" là Scene).
export const TANG = {
  kich_ban: { ten: 'Kịch bản', nen: '#102A43', chu: '#FFFFFF', icon: 'pencil' },
  nhan_vat: { ten: 'Nhân vật', ten_en: 'Characters', nen: '#FF7A21', chu: '#102A43', icon: 'user' },
  canh: { ten: 'Cảnh', ten_en: 'Scenes', nen: '#2EC4B6', chu: '#102A43', icon: 'photo' },
  am_thanh: { ten: 'Âm thanh', nen: '#FFD166', chu: '#102A43', icon: 'music' },
  dung_phim: { ten: 'Dựng phim', nen: '#EF476F', chu: '#102A43', icon: 'movie' },
};
export const tenTang = (id) => (ngonNgu() === 'en' && TANG[id]?.ten_en) || TANG[id]?.ten || id;

// Bốn chặng của kịch bản (buổi 2, slide trang 8), dùng cho bốn khung tranh, ảnh bài làm và Sổ lớp.
export const PHAN = CHANG;

// Sáu hình đại diện: mỗi hình một màu.
export const AVATAR = [
  { id: 'meo', ten: 'Mèo', icon: 'cat', nen: '#FF7A21', net: '#102A43' },
  { id: 'ca', ten: 'Cá', icon: 'fish', nen: '#2EC4B6', net: '#102A43' },
  { id: 'may_quay', ten: 'Máy quay', icon: 'video', nen: '#102A43', net: '#FFFFFF' },
  { id: 'micro', ten: 'Micro', icon: 'microphone', nen: '#EF476F', net: '#102A43' },
  { id: 'bang_mau', ten: 'Bảng màu', icon: 'palette', nen: '#FFD166', net: '#102A43' },
  { id: 'tai_nghe', ten: 'Tai nghe', icon: 'headphones', nen: '#C8102E', net: '#FFFFFF' },
];

export const LINK_VE_NHA = 'https://www.youtube.com/watch?v=D6pdm8OTdvE';

// Mỗi buổi: số, tên (theo lộ trình 10 buổi). Buổi đã mở có danh sách hoạt động; mỗi hoạt động là các khối,
// trừ trò chơi buổi 1, buổi 2 (tro_choi: true, mở ở #/b1/<mã>, #/b2/<mã>, màn riêng trong screens/b1/, screens/b2/).
// Khối có khoa thì lưu ở khoá đó thay cho b<buổi>.<mã hoạt động>.<mã khối>; khong_dem: không tính vào ngôi sao.
// Loại khối: muc (tiêu đề nhỏ), o (câu hỏi: gõ chữ + vẽ), ve (bảng vẽ lớn), link,
// goi_y (ô gõ ngắn kèm thẻ gợi ý; them_tu: khoá có tên nhân vật em đặt trước đó, làm thẻ gợi ý đầu tiên);
// buổi 2: phim_4 (xem lại phim 4 khung), clip (kịch bản nói và việc quay clip kể chuyện), thu_thach (việc làm thêm nếu thích);
// buổi 3: anh_phieu (ảnh tờ phiếu), so_canh, cao_trao, bang_nv (bảng Nhân vật × Cảnh), anh_nv (ảnh tranh dọc),
// cau_mau (câu giới thiệu), dong_ho (đếm ngược), ve_nv (vẽ từng nhân vật);
// bài về nhà (screens/bai_ve_nha.js): nv_moi (tên và ảnh tranh nhân vật mới), nop_bai (nút Nộp bài cho thầy).
export const BUOI = [
  {
    so: 1,
    ten: 'Phim hoạt hình được làm ra thế nào?',
    hoat_dong: [
      ...HOAT_DONG_B1.map((hd) => ({ ...hd, tro_choi: true })),
      {
        id: 've_nha',
        ten: 'Bài về nhà',
        phu: 'Trả lời 5 câu hỏi, vẽ 1 nhân vật mới',
        hinh: 'pai_vui_chao',
        loi: 'Em xem phim cùng bố mẹ, làm 2 bài rồi nộp cho thầy nhé.',
        khoi: [
          { loai: 'link', href: LINK_VE_NHA, nhan: 'Mở phim Ý nghĩa của tình bạn', ghi: 'Nguồn: kênh YouTube Hạt Giống Tâm Hồn' },
          { loai: 'muc', ten: 'Bài 1: Ngôi nhà phim 5 tầng', ghi: 'Em xem phim rồi trả lời từng tầng.' },
          { loai: 'o', id: 'kich_ban', tang: 'kich_ban', hoi: 'Phim kể chuyện gì? Bạn cừu muốn gì?' },
          { loai: 'o', id: 'nhan_vat', tang: 'nhan_vat', hoi: 'Phim có những nhân vật nào?' },
          { loai: 'o', id: 'canh', tang: 'canh', hoi: 'Phim xảy ra ở đâu?' },
          { loai: 'o', id: 'am_thanh', tang: 'am_thanh', hoi: 'Em nghe thấy âm thanh gì?' },
          { loai: 'o', id: 'dung_phim', tang: 'dung_phim', hoi: 'Đầu phim, giữa phim, cuối phim có cảnh gì?' },
          { loai: 'muc', ten: 'Bài 2: Nhân vật mới của em', ghi: 'Em nghĩ ra 1 nhân vật mới cho phim của em, đặt tên rồi vẽ ra giấy.' },
          { loai: 'nv_moi', id: 'nv_moi', nhan: 'Nhân vật mới của em' },
          { loai: 'nop_bai' },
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
    ],
  },
  {
    so: 2,
    ten: 'Ngọn núi câu chuyện',
    ban_do: true, // các hoạt động nằm trên bản đồ #/b/2, trang chủ chỉ có một thẻ lớn dẫn vào
    hoat_dong: [
      ...HOAT_DONG_B2.map((hd) => ({ ...hd, tro_choi: true })),
      {
        id: 've_nha',
        ten: 'Bài về nhà',
        phu: 'Tìm một chỗ muốn sửa, quay clip kể chuyện',
        hinh: 'pai_vui_chao',
        loi: 'Em xem lại phim của mình, làm 2 bài rồi nộp cho thầy nhé.',
        ghi: 'Bố mẹ chỉ giúp bấm máy và quay clip, không làm thay em.',
        khoi: [
          { loai: 'phim_4', id: 'phim_4' },
          { loai: 'muc', ten: 'Bài 1: Một chỗ em muốn sửa', ghi: 'Em xem lại phim thử, hoặc 4 khung tranh.' },
          { loai: 'o', id: 'sua', hoi: 'Em muốn sửa chỗ nào? Sửa thế nào?' },
          { loai: 'muc', ten: 'Bài 2: Clip 60 đến 90 giây', ghi: 'Em kể cho bố mẹ nghe, bố mẹ quay bằng điện thoại.' },
          { loai: 'clip', id: 'clip', giay: 90 },
          { loai: 'thu_thach', id: 'thu_thach' },
          { loai: 'nop_bai' },
        ],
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
          { loai: 'cao_trao', id: 'cao_trao', hoi: 'Chặng "Ôi không!" gồm những cảnh nào?', goi_y: 'Chặng "Ôi không!" cần ít nhất 2 cảnh.' },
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
        khoi: [{ loai: 've_nv', id: 'nv' }, { loai: 'nop_bai' }],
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

// Khoá lưu trong IndexedDB của bốn khung tranh và bản chốt kịch bản: phim 4 khung, buổi 3 đọc từ đây.
export const KHOA_PHIM = {
  nhan_vat: 'b2.kich_ban.nv',
  phan: ['p1', 'p2', 'p3', 'p4'].map((p) => `b2.kich_ban.${p}`),
  khung: ['k1', 'k2', 'k3', 'k4'].map((k) => `b2.khung.${k}`),
};

// Khoá dữ liệu buổi 3 mà nhiều hoạt động cùng đọc (số cảnh, cảnh của chặng "Ôi không!", bảng Nhân vật × Cảnh).
export const KHOA_B3 = {
  so_canh: 'b3.phan_canh.so_canh',
  cao_trao: 'b3.phan_canh.cao_trao',
  bang: 'b3.nhan_vat.bang',
};

// Địa chỉ mở một hoạt động: trò chơi buổi 1 là #/b1/<mã>, hoạt động khác là #/b/<buổi>/<mã>.
export const duongDan = (so, hd) => (hd.tro_choi ? `#/b${so}/${hd.id}` : `#/b/${so}/${hd.id}`);

export function timHoatDong(so, id) {
  const buoi = BUOI.find((b) => b.so === Number(so));
  const hd = buoi?.hoat_dong?.find((h) => h.id === id);
  return hd ? { buoi, hd } : null;
}
