// Câu chữ buổi 3 "Đoàn tàu phân cảnh", theo giáo án và slide buổi 3. Chín hoạt động là chín ga của một chuyến tàu: Pai và
// Mai đưa phim của em về làng trước giao thừa. Kết quả của ga trước là đầu vào của ga sau, đúng tám món ở chân slide.
// Mọi chữ của buổi 3 nằm ở tệp này (tiếng Anh: tu_dien_en_b3.js); screens/b3/ chỉ dựng màn, buoi3.js đọc và lưu bài.

// trang: các trang slide đi cùng; nen: hình nền của màn; mon: món hành trang nhận được khi xong (HANH_TRANG_B3, đếm từ 0);
// ga: tên ngắn trên bản đồ khi tên trên slide quá dài; ngan: tên hai, ba tiếng cho bản đồ điện thoại và đầu cột ở Sổ lớp;
// noi: câu nối sang hoạt động sau.
export const HOAT_DONG_B3 = [
  { id: 'rap', ten: 'Rạp chiếu thử', ngan: 'Rạp chiếu', phu: 'Xem lại phim của em, tìm chỗ người xem chưa hiểu', trang: [4, 4], nen: 'b2n/nen_rap', mon: [],
    noi: 'Muốn người xem không bị lạc, em phải cho họ biết đang ở đâu.' },
  { id: 'ho-chieu', ten: 'Hộ chiếu hành trình', ngan: 'Hộ chiếu', phu: 'Đóng dấu những nơi nhân vật đã đi qua', trang: [5, 7], nen: 'nen_ban', mon: [0],
    noi: 'Biết họ ở đâu rồi. Khi nào thì câu chuyện sang cảnh mới?' },
  { id: 'tinh-mat', ten: 'Đạo diễn tinh mắt', ngan: 'Tinh mắt', phu: 'Quay tiếp hay cắt?', trang: [8, 13], nen: 'nen_truong_quay', mon: [1],
    noi: 'Em có đủ hai khẩu lệnh rồi. Dùng thử trên một bộ phim Tết nhé.' },
  { id: 'tau-mau', ten: 'Tàu mẫu', phu: 'Cắt phim Tết thành từng toa', trang: [14, 18], nen: 'nen_ray', mon: [2, 3],
    noi: 'Tàu của Pai và Mai xong rồi. Tới tàu của em!' },
  { id: 'doan-tau', ten: 'Đoàn tàu của em', ngan: 'Tàu của em', phu: 'Chia câu chuyện thành 4 đến 6 toa', trang: [19, 20], nen: 'nen_xuong', mon: [4],
    noi: 'Tàu đủ toa rồi. Xem ai đi trên tàu nào!' },
  { id: 'hanh-khach', ten: 'Ai đi trên đoàn tàu?', ga: 'Hành khách', phu: 'Chọn nhân vật chính, mời bạn xem tàu', trang: [22, 22], nen: 'nen_ga', mon: [5],
    noi: 'Em khoanh được một toa rồi. Giờ em vẽ nơi trong toa ấy.' },
  { id: 'boi-canh', ten: 'Xưởng thiết kế bối cảnh', ga: 'Bối cảnh', phu: 'Vẽ nơi trong toa em vừa khoanh', trang: [23, 25], nen: 'nen_xuong_canh', mon: [6],
    noi: 'Đưa cả đoàn tàu tới trạm để thầy kiểm tra nhé.' },
  { id: 'kiem-dinh', ten: 'Trạm kiểm định đoàn tàu', ga: 'Trạm kiểm định', ngan: 'Kiểm định', phu: 'Bật sáng năm đèn, chờ thầy đóng dấu', trang: [26, 26], nen: 'nen_tram', mon: [7],
    noi: 'Tàu qua trạm rồi. Em trả lời nốt vé ra cửa là tàu chạy về làng.' },
  { id: 've-ra-cua', ten: 'Vé ra cửa', phu: 'Trả lời 5 câu, đưa tàu về làng', trang: [27, 27], nen: 'nen_ga_dem', mon: [],
    noi: 'Hẹn em ở buổi 4: Xưởng thiết kế nhân vật.' },
];

export const HANH_TRANG_B3 = ['Hộ chiếu đủ dấu', 'Mắt đạo diễn', 'Bốn câu hỏi', 'Tàu mẫu', 'Tàu của em', 'Hành khách', 'Bối cảnh', 'Dấu kiểm định'];

export const CHUNG_B3 = {
  ten_tau: 'Đoàn tàu phân cảnh',
  vao: 'Lên tàu thôi', tiep: 'Đi tiếp', xem: 'Xem đường tàu', ve_tau: 'Đi tiếp trên đường tàu', bo_qua: 'Bỏ qua', xem_ngay: 'Xem ngay', nghe: 'Nghe đọc',
  het: 'Tàu của em đã về làng!',
  het_loi: (mon) => (mon === 8 ? 'Em có đủ 8 món hành trang. Em nhớ làm bài về nhà nhé.' : `Em có ${mon} món hành trang. Em nhớ làm bài về nhà nhé.`),
  cho_thay: 'Thầy sẽ mở hoạt động này khi cả lớp tới nơi. Em chờ một chút nhé.',
  chua_toi: 'Em làm xong hoạt động trước rồi mới tới đây nhé.',
  thay_mo: 'Thầy vừa mở hoạt động mới!',
  thay_moi: 'Thầy mời cả lớp tới ga', di_cung: (so) => `Vào ga ${so} cùng lớp`, lam_not: (so) => `Làm tiếp ga ${so}`, // em còn dở ga trước
  tiep_theo: 'Hoạt động tiếp theo',
  hanh_trang: 'Hành trang của em',
  em_co_them: 'Em có thêm',
  xem_anh: 'Em xem lại ảnh nhé. Nếu có tên thật, địa chỉ hoặc ảnh mặt thì chụp lại.', // cạnh ảnh tờ giấy em vừa chụp
  chuyen: 'Pai và Mai muốn đưa phim của em về làng trước giao thừa. Đầu tàu có rồi, còn thiếu các toa.', // lần đầu mở bản đồ
};

// Bốn câu hỏi của một cảnh (slide trang 8, 15, 20). chua: câu ghi cho thầy ở Sổ lớp; ro: lời khen khi em làm rõ.
export const BON_HOI = [
  { id: 'o', ten: 'Ở đâu?', hinh: 'hoi_o', chua: 'Chưa rõ ở đâu', ro: (toa) => `Toa ${toa} đã rõ ở đâu. Người xem không bị lạc nữa!` },
  { id: 'khi', ten: 'Khi nào?', hinh: 'hoi_khi', chua: 'Chưa rõ lúc nào', ro: (toa) => `Toa ${toa} đã rõ lúc nào. Người xem theo kịp rồi!` },
  { id: 'ai', ten: 'Có ai?', hinh: 'hoi_ai', chua: 'Chưa rõ có ai', ro: (toa) => `Toa ${toa} đã rõ có ai. Người xem nhận ra rồi!` },
  { id: 'lam', ten: 'Làm gì?', hinh: 'hoi_lam', chua: 'Chưa rõ làm gì', ro: (toa) => `Toa ${toa} đã rõ làm gì. Người xem hiểu chuyện rồi!` },
];

// ----- 1. Rạp chiếu thử (slide 4) -----
export const RAP = {
  moi: 'Rạp sắp chiếu lại phim của em. Em xem như một người lạ nhé.',
  chieu: 'Kéo màn', chieu_lai: 'Xem lại phim',
  cua_em: 'Phim 4 khung của em', cua_pai: 'Chuyện của Pai',
  hoi: 'Đoạn nào người xem chưa hiểu?', hoi_nhac: 'Em chạm vào một khung.',
  hoi_thieu: (i) => `Khung ${i} còn thiếu điều gì?`, con_thieu: 'Còn thiếu:',
  ghim: 'Ghim chỗ này', ro_ca: 'Khung nào cũng rõ rồi',
  chua_co: 'Máy này chưa có phim buổi 2 của em. Em chọn một cách để đi tiếp nhé.',
  muon: 'Mượn chuyện của Pai', muon_phu: 'Có sẵn 4 tranh và 4 câu, em đổi sau cũng được.',
  moi_toanh: 'Em nghĩ chuyện mới', moi_phu: 'Bốn toa trống, em điền dần.',
  thay_tau: 'Thay đoàn tàu đang có?', thay_tau_loi: 'Các toa em đã điền sẽ mất.', thay_tau_nut: 'Thay tàu mới',
  xong: 'Em đã ghim chỗ cần làm rõ!',
  xong_loi: 'Ghim đỏ đi cùng em tới Đoàn tàu của em. Làm rõ chỗ ấy thì ghim đổi sang xanh.',
  xong_ro: 'Em đã xem lại phim!', xong_ro_loi: 'Lắp tàu xong, em mời bạn xem thử xem có rõ thật không nhé.',
  xong_moi: 'Bốn toa trống đã sẵn sàng!', xong_moi_loi: 'Em sẽ điền từng toa ở Đoàn tàu của em.',
};

// ----- 2. Hộ chiếu hành trình (slide 5 đến 7): bốn tranh vẽ gợi ý bốn nơi trong phim Mr. Indifferent -----
export const HO_CHIEU = {
  noi: [
    { id: 'thang_may', ten: 'Thang máy', hinh: 'hc_thang_may', viec: 'Một cô vội chạy tới' },
    { id: 'duong_pho', ten: 'Đường phố', hinh: 'hc_duong_pho', viec: 'Bé gái và quả bóng' },
    { id: 'do_xe', ten: 'Chỗ đỗ xe', hinh: 'hc_do_xe', viec: 'Xe đẩy hàng lăn đi' },
    { id: 'vach', ten: 'Vạch sang đường', hinh: 'hc_vach', viec: 'Giúp một bà cụ' },
  ],
  nhu: [{ id: 'truong', ten: 'Trường học' }, { id: 'bien', ten: 'Bãi biển' }],
  nhac: 'Nơi nào? Em chọn con dấu rồi đóng lên đúng tranh.',
  dung: ['Cộp! Đúng nơi rồi.', 'Đúng rồi!', 'Em nhớ giỏi lắm.', 'Đủ bốn dấu!'],
  sai: 'Em nhìn lại tranh nhé. Xung quanh ông ấy có gì?',
  nhac_viec: 'Ở mỗi nơi, việc gì xảy ra? Em đặt từng thẻ vào đúng tranh.',
  sai_viec: 'Em nhìn xem trong tranh có ai nhé.',
  goi_y: 'Tranh vẽ gợi ý, không phải hình trong phim',
  xong: 'Hộ chiếu đủ bốn dấu!', chot: 'Mỗi nơi có một đoạn chuyện.', them_viec: 'Ghép việc vào từng nơi',
};

// ----- 3. Đạo diễn tinh mắt (slide 8 đến 13) -----
export const TINH_MAT = {
  moi: 'Hai hình này là một cảnh, hay đã sang cảnh mới?',
  lenh: { quay: 'Quay tiếp!', cat: 'Cắt! Cảnh mới!' },
  cau: [
    { id: 'c1', hoi: 'Góc nhìn đổi. Cảnh có đổi không?', dung: 'quay', ly_do: 'cung', vi: 'Cùng thang máy, cùng một lúc.',
      hinh: [['hc_thang_may', 'Nhìn rộng'], ['hc_thang_may_gan', 'Nhìn gần khuôn mặt']] },
    { id: 'c2', hoi: 'Quay tiếp hay sang cảnh mới?', hoi_sau: 'Từ thang máy ra đường phố, điều gì thay đổi?', dung: 'cat', ly_do: 'noi', vi: 'Vì ông ấy đã sang nơi khác.',
      hinh: [['hc_thang_may', 'Trong thang máy'], ['hc_duong_pho', 'Trên đường phố']] },
    { id: 'c3', hoi: 'Cùng căn nhà ấy. Thời điểm có đổi không?', dung: 'cat', ly_do: 'luc', vi: 'Vì đã sang một đêm khác.',
      hinh: [['mat_nha_toi', 'Tối 28 Tết: xếp bánh'], ['mat_giao_thua', 'Đêm giao thừa: ăn bánh']] },
  ],
  ly_do: [{ id: 'cung', ten: 'Cùng nơi, cùng lúc' }, { id: 'noi', ten: 'Đổi nơi' }, { id: 'luc', ten: 'Đổi thời điểm' }],
  dung: 'Đúng rồi! Vì sao em biết?', vi_sao: 'Vì sao?', canh_moi: 'Cảnh mới',
  thu_lai: 'Khoan đã! Em xem lại nơi và thời điểm nhé.',
  ly_do_sai: 'Em so hai hình thêm một lần nữa nhé.',
  tiep: 'Câu tiếp theo', het_cau: 'Xem điều em tìm ra',
  chot: 'Đổi nơi hoặc đổi thời điểm: thường cần cảnh mới.', chot_1: 'Đổi góc nhìn mà vẫn cùng nơi, cùng lúc thì quay tiếp.',
  xong: 'Mắt em tinh lắm!', cau_so: (i, n) => `Câu ${i}/${n}`,
};

// ----- 4. Tàu mẫu (slide 14 đến 18) -----
// tu: giây bắt đầu cảnh trong phim rút gọn www/phim/li_xi_*.mp4.
export const TAU_MAU = {
  nhac: 'Một toa cần bốn thông tin. Em đặt mỗi thẻ vào đúng câu hỏi.',
  toa: { o: 'Sân nhà', khi: 'Chiều 28 Tết', ai: 'Bé và bà', lam: 'Cùng gói bánh chưng' },
  dung: ['Đúng câu hỏi rồi!', 'Đèn thứ hai sáng rồi.', 'Còn một thẻ nữa thôi.', 'Đủ bốn thông tin!'],
  sai: 'Thẻ này trả lời câu hỏi khác. Em thử lại nhé.',
  du: 'Nhìn vào toa, em biết cảnh này cần quay gì.',
  sang_phim: 'Xem phim Tết của Pai và Mai',
  phim_moi: 'Hô "Cắt!" khi phim sang nơi khác hoặc sang lúc khác.', theo_tranh: 'Lắp toa theo tranh',
  chieu: 'Chiếu phim', cat: 'Cắt!', xem_lai: 'Xem lại phim', dong_phim: 'Đóng phim',
  loi_phim: 'Máy chưa chiếu được phim. Em chia cảnh bằng năm tranh này nhé.',
  cung_thay: 'Xem cùng thầy', theo_thay: 'Em xem phim ở màn hình của thầy. Mỗi lần thầy hô Cắt!, em bấm một lần.', thoi_theo: 'Thôi', // xem qua cuộc gọi, hình và tiếng tới trễ
  bat: 'Cắt đúng lúc! Thêm một toa.', chua_doi: 'Vẫn cùng một cảnh, phim quay tiếp.', con: 'Em lắp nốt các toa còn lại nhé.',
  du_toa: 'Đủ toa rồi! Em đếm lại từng toa nhé.', dem: 'Em đếm được mấy cảnh?', dem_dung: 'Năm cảnh, năm toa.', dem_lai: 'Em đếm lại các toa nhé.',
  canh: [
    { noi: 'Sân nhà', viec: 'Pai mở bao lì xì quá sớm', hinh: 'phim_1', tu: 0 },
    { noi: 'Chợ hoa', viec: 'Bao lì xì chạy trốn', hinh: 'phim_2', tu: 13 },
    { noi: 'Bậc đá', viec: 'Pai vồ hụt', hinh: 'phim_3', tu: 22 },
    { noi: 'Đỉnh núi', viec: 'Trước giao thừa, hai bạn ngồi đợi', hinh: 'phim_4', tu: 32 },
    { noi: 'Đỉnh núi', viec: 'Giao thừa, lời chúc bay về làng', hinh: 'phim_5', tu: 40 },
  ],
  tach_hoi: 'Toa 5: lời chúc bay từ núi về làng. Giữ một toa hay tách hai?', tach_nhac: 'Em chọn một cách.',
  tach: [
    { id: 'giu', ten: 'Giữ một toa', vi: 'Giữ một toa nếu chỉ kể lời chúc bay đi.' },
    { id: 'tach', ten: 'Tách hai toa', vi: 'Tách hai toa nếu em kể thêm chuyện xảy ra ở làng.' },
  ],
  toa_6: { noi: 'Ngôi làng', viec: 'Lời chúc về tới từng nhà' },
  tach_chot: 'Cách nào cũng được, nếu người xem hiểu.',
  lap_xong: 'Lắp xong tàu mẫu', xong: 'Em đã lắp xong tàu mẫu!',
};

// ----- 5. Đoàn tàu của em (slide 19, 20) -----
export const NOI = [
  { id: 'san_nha', ten: 'Sân nhà' }, { id: 'phong_khach', ten: 'Phòng khách' }, { id: 'bep', ten: 'Gian bếp' }, { id: 'cho_hoa', ten: 'Chợ hoa' },
  { id: 'duong_lang', ten: 'Đường làng' }, { id: 'san_chua', ten: 'Sân chùa' }, { id: 'dinh_nui', ten: 'Đỉnh núi' }, { id: 'bo_ho', ten: 'Bờ hồ' },
  { id: 'vuon_cay', ten: 'Vườn cây' }, { id: 'tren_troi', ten: 'Trên trời' }, { id: 'san_ga', ten: 'Sân ga' }, { id: 'cong_vien', ten: 'Công viên' },
];
export const LUC = [
  { id: 'sang_som', ten: 'Sáng sớm' }, { id: 'trua', ten: 'Buổi trưa' }, { id: 'chieu', ten: 'Buổi chiều' },
  { id: 'toi', ten: 'Buổi tối' }, { id: 'giao_thua', ten: 'Đêm giao thừa' }, { id: 'mung_1', ten: 'Sáng mùng 1 Tết' },
];
export const NGUOI = [
  { id: 'ong', ten: 'Ông' }, { id: 'ba', ten: 'Bà' }, { id: 'bo', ten: 'Bố' }, { id: 'me', ten: 'Mẹ' }, { id: 'em_be', ten: 'Em bé' }, { id: 'cho', ten: 'Chú chó' },
];
export const VIEC = [
  { id: 'chay_toi', ten: 'chạy tới' }, { id: 'duoi_theo', ten: 'đuổi theo' }, { id: 'di_tim', ten: 'đi tìm' }, { id: 'nhat', ten: 'nhặt lên' },
  { id: 'trao_qua', ten: 'trao quà' }, { id: 'goi_banh', ten: 'gói bánh' }, { id: 'nap', ten: 'nấp đi' }, { id: 'giat_minh', ten: 'giật mình' },
  { id: 'buon', ten: 'ngồi buồn' }, { id: 'ngoi_doi', ten: 'ngồi đợi' }, { id: 'om', ten: 'ôm nhau' }, { id: 'reo_mung', ten: 'reo mừng' },
];
export const DOAN_TAU = {
  dau: 'Bốn khung tranh thành bốn toa rồi. Em bật đủ bốn đèn cho từng toa nhé.',
  dau_moi: 'Bốn toa còn trống. Em bật đủ bốn đèn cho từng toa nhé.', viet_ly_do: (i) => `Vì sao có chuyện ở toa ${i}? Em viết tiếp: vì…`,
  toa: (i) => `Toa ${i}`, toa_sau: 'Toa sau',
  hoi: { o: 'Toa này ở đâu?', khi: 'Chuyện xảy ra khi nào?', ai: 'Trong toa có ai?', lam: 'Nhân vật làm gì?', tranh: 'Tranh của toa này' },
  khac: { o: 'Nơi khác', khi: 'Lúc khác', ai: 'Người khác' }, khac_go: { o: 'Em gõ tên nơi', khi: 'Em gõ lúc nào', ai: 'Em gõ tên' },
  lam_goi: 'Một câu ngắn, nhìn là vẽ được.', the_viec: 'Chạm một việc để viết nhanh', chon_xong: 'Xong, đi tiếp',
  chon_nv: 'Nhân vật chính của em là ai?', ten_nv: 'Tên nhân vật',
  du_bon: 'Cạch! Toa này sáng đủ bốn đèn.', du_ca: 'Toa nào cũng sáng đủ bốn đèn. Em cho tàu chạy thử nhé!',
  cat_doi: 'Cắt đôi', ghep: 'Ghép toa', doi_cho: 'Đổi chỗ', sang_trai: 'Chuyển toa sang trái', sang_phai: 'Chuyển toa sang phải',
  hoan_lai: 'Quay lại bước trước', bo_toa: 'Bỏ toa này', them_toa: 'Thêm toa', thoi: 'Thôi',
  da_cat: 'Có thêm một toa. Ở toa mới, nhân vật làm gì?', da_them: 'Có thêm một toa trống. Em bật bốn đèn cho toa ấy nhé.', da_ghep: 'Hai toa đã ghép làm một.',
  da_doi: 'Đã đổi chỗ.', da_bo: 'Đã bỏ toa. Muốn lấy lại, em bấm Quay lại bước trước.', da_lui: 'Đã quay lại bước trước.',
  // nút tạm nghỉ: nói rõ vì sao
  nghi_cat: 'Tàu đã đủ 6 toa. Muốn cắt, em ghép hai toa khác trước nhé.', nghi_ghep: 'Tàu cần ít nhất 4 toa. Muốn ghép, em cắt một toa khác trước nhé.',
  nghi_trai: 'Toa này đang đứng đầu rồi.', nghi_phai: 'Toa này đang đứng cuối rồi.', nghi_lui: 'Em chưa đổi gì để quay lại.',
  // xem trước kết quả
  cat_hoi: 'Cắt toa này làm hai?', cat_lam: 'Cắt luôn', lam_trong: 'Em sẽ viết việc của toa này.',
  ghep_hoi: 'Ghép hai toa này làm một?', ghep_khac: 'Em muốn giữ hai toa, hay chọn nơi và lúc cho toa mới?', giu_hai: 'Giữ hai toa', ghep_theo: 'Nơi và lúc của toa mới', ghep_voi: 'Ghép với', ghep_lam: 'Ghép lại', bo_hoi: 'Bỏ toa này khỏi tàu?', bo_lam: 'Bỏ toa',
  tranh: 'Tranh của toa', chup: 'Chụp tranh giấy',
  giu_tranh: 'Giữ 4 tranh cũ. Chỉ phác thêm cảnh còn thiếu.',
  tren_giay: 'Làm trên giấy', chup_giay: 'Chụp tờ giấy vẽ tàu', chup_giay_lai: 'Chụp lại tờ giấy',
  tren_giay_loi: 'Em vẽ 4 đến 6 ô toa lên giấy trắng, mỗi toa ghi nơi, lúc, ai, làm gì. Xong thì chụp lại cho thầy xem.',
  chay_thu: 'Chạy thử', dung_tau: 'Dừng tàu',
  con_thieu: (n) => `Còn ${n} đèn chưa sáng`, con_thieu_loi: 'Em đi tiếp cũng được, rồi quay lại điền sau.', di_tiep: 'Đi tiếp', dien_not: 'Điền nốt',
  ghim: 'Chỗ người xem chưa hiểu', ro_chua: 'Giờ đã rõ chưa?', ro_roi: 'Rõ rồi', sua_them: 'Em sửa thêm', doc_lai: 'Em đọc lại câu vừa sửa rồi chọn "Rõ rồi" nhé.',
  viec_con: { o: (i) => `Chọn nơi cho toa ${i}`, khi: (i) => `Chọn lúc cho toa ${i}`, ai: (i) => `Chọn người cho toa ${i}`, lam: (i) => `Viết việc cho toa ${i}` }, // nút chính khi tàu còn thiếu
  xong_nut: 'Em lắp xong tàu', xong: 'Đoàn tàu của em sẵn sàng!',
  ke: 'Em kể từng toa. Các toa có nối với nhau không?',
};

// ----- 6. Ai đi trên đoàn tàu? (slide 22) -----
export const HANH_KHACH = {
  buoc: ['Nhân vật', 'Nơi chốn', 'Mời bạn xem', 'Khoanh toa'], tiep: 'Đi tiếp', thoi: 'Thôi',
  toa: (i) => `Toa ${i}`, o_toa: (ds, nhieu) => (nhieu ? `Có ở các toa ${ds}` : `Có ở toa ${ds}`), o_ca: (n) => `Có ở cả ${n} toa`,
  chua_tau: 'Em chưa có đoàn tàu. Em lắp tàu trước nhé.', chua_ai: 'Các toa chưa có ai. Em điền câu Có ai? ở Đoàn tàu của em nhé.', ve_tau: 'Mở Đoàn tàu của em',
  b1: 'Nhân vật chính: Ai muốn điều gì?', b1_nhac: 'Em đội vương miện cho nhân vật chính.', muon: 'muốn', muon_goi: 'Bạn ấy muốn gì?',
  b2: 'Nhân vật phụ: Ai giúp chuyện thay đổi?', b2_nhac: 'Chọn nhiều nhất một nhân vật phụ có việc để làm. Những bạn khác đứng làm nền.',
  dung_nen: 'Đứng làm nền', viec_phu: 'Có việc để làm',
  b3: 'Nơi chốn: Nơi nào dùng lại được?', b3_co: 'Nơi nào có mặt ở hai toa thì chỉ cần vẽ một lần.',
  b3_khong: 'Mỗi toa đang ở một nơi, em phải vẽ nhiều nơi. Toa nào quay về nơi cũ được không?', b3_chua: 'Các toa chưa ghi nơi nào. Em mở tàu để điền câu Ở đâu? nhé.',
  ve_mot_lan: 'Vẽ một lần', doi_mot_toa: 'Đổi nơi của một toa',
  dung_lai: (noi, so, luc) => `Dùng lại tranh ${noi}. Toa ${so} là ${luc} thì em đổi màu trời nhé.`, dung_lai_toi: (noi, so, luc) => `Dùng lại tranh ${noi}. Toa ${so} là ${luc} thì em đổi màu trời và thắp đèn nhé.`,
  // Mời bạn xem: máy ở tay bạn từ "khen" tới "tra", chữ "em" lúc ấy là bạn.
  moi: 'Mời bạn xem', moi_loi: 'Em kể chuyện theo từng toa, rồi mời bạn xem tàu.',
  cach: [
    { id: 'canh', ten: 'Bạn ngồi cạnh em', viec: 'Kể xong, em đưa máy cho bạn.', hinh: 'hai_ban_ngo' },
    { id: 'mang', ten: 'Bạn học qua mạng', viec: 'Em chia sẻ màn hình rồi chạm giúp bạn.', hinh: 'mai_bang' },
    { id: 'minh', ten: 'Em tự xem lại', viec: 'Em xem tàu như một người lạ.', hinh: 'pai_ngoi' },
  ],
  khen: 'Em thích toa nào nhất?', khen_nhac: 'Em đặt một ngôi sao vào toa ấy.',
  hoi: 'Em muốn bạn kể thêm chỗ nào?', hoi_nhac: 'Em chọn một toa.', hoi_gi: 'Em muốn biết rõ thêm điều gì?', ro_het: 'Toa nào cũng rõ rồi',
  tra: 'Trả máy cho bạn', tra_loi: 'Cảm ơn em đã xem tàu!',
  mang: { // học qua mạng: máy vẫn ở tay chủ tàu, chủ tàu hỏi rồi chạm giúp bạn
    khen: 'Bạn thích toa nào nhất?', khen_nhac: 'Em hỏi bạn, rồi đặt ngôi sao vào toa bạn chọn.',
    hoi: 'Bạn muốn nghe kể thêm chỗ nào?', hoi_nhac: 'Em hỏi bạn, rồi chạm vào toa ấy.', hoi_gi: 'Bạn muốn biết rõ thêm điều gì?',
    tra: 'Xem lời của bạn', tra_loi: 'Em nhớ cảm ơn bạn đã xem tàu nhé!',
  },
  // chủ tàu cầm lại máy
  sua: (i, hoi) => `Bạn muốn nghe rõ hơn ở toa ${i}: ${hoi}`, da_sua: (i) => `Em đã sửa toa ${i} theo lời bạn.`, khong_hoi: 'Em chọn toa em muốn vẽ nơi đẹp nhất.',
  mo_sua: (i) => `Sửa toa ${i}`, khoanh: 'Khoanh tròn toa em sẽ vẽ bối cảnh', khoanh_nhac: 'Toa được khoanh sẽ có tranh bối cảnh riêng.', sap_ve: (i) => `Em sắp vẽ bối cảnh toa ${i}`, // cả ở Xưởng bối cảnh
  xong: 'Hành khách lên tàu đủ rồi!',
};

// ----- 7. Xưởng thiết kế bối cảnh (slide 23 đến 25) -----
export const DO_VAT = [
  { id: 'canh_dao', ten: 'Cành đào' }, { id: 'chau_quat', ten: 'Chậu quất' }, { id: 'mam_qua', ten: 'Mâm quả' }, { id: 'banh_chung', ten: 'Bánh chưng' },
  { id: 'bao_li_xi', ten: 'Phong bao lì xì' }, { id: 'hoa_cuc', ten: 'Lọ hoa cúc' }, { id: 'ban', ten: 'Bàn gỗ' }, { id: 'ghe', ten: 'Ghế gỗ' },
  { id: 'am_chen', ten: 'Bộ ấm chén' }, { id: 'hop_mut', ten: 'Hộp mứt' }, { id: 'den_ban', ten: 'Đèn bàn' }, { id: 'cua_so', ten: 'Cửa sổ có rèm' },
];
export const MAU_SAP = [
  { id: 'do', ten: 'Đỏ', ma: '#D93A2B' }, { id: 'hong', ten: 'Hồng', ma: '#F2799B' }, { id: 'vang', ten: 'Vàng', ma: '#F5B921' },
  { id: 'la', ten: 'Xanh lá', ma: '#3F9B4B' }, { id: 'duong', ten: 'Xanh dương', ma: '#2F74C9' }, { id: 'nau', ten: 'Nâu', ma: '#8A5A36' },
];
export const BOI_CANH = {
  buoc: ['Phác nơi ấy', 'Soi tranh AI', 'Ảnh của em'],
  // phác nơi trong toa
  phac_nhac: 'Vẽ nơi ấy và vài đồ vật, ghi màu bên cạnh. Chưa cần vẽ nhân vật.', phac_cach: 'Em vẽ trên máy, hoặc vẽ ra giấy trắng rồi chụp lại.', ten_phac: 'Bản phác bối cảnh',
  ve_may: 'Vẽ trên máy', chup: 'Chụp bản phác giấy', chup_lai: 'Chụp lại', ve_giay: 'Em đã vẽ trên giấy', da_giay: 'Bản phác ở trên giấy', tiep_y: 'Chọn bốn ý',
  // bốn ý
  mo_ta: 'Mô tả bối cảnh cho AI', dep: 'Vẽ một căn phòng đẹp.', dep_hoi: 'Đẹp là thế nào nhỉ?', dep_nhac: 'Em nhìn bản phác, chọn bốn ý của em nhé.', lay_toa: (i) => `Đã lấy nơi và lúc từ toa ${i}. Em chọn 2 đến 4 đồ vật rồi chọn màu.`,
  y: { noi: 'Nơi', luc: 'Lúc', do: 'Đồ vật', mau: 'Màu' },
  do_nhac: 'Chọn 2 đến 4 đồ vật.', do_nhieu: 'Bốn đồ vật là đủ rồi. Muốn thêm, em bỏ bớt một món nhé.', do_khac: 'Đồ vật khác', chua_dien: 'Chưa điền', chon_mau: 'Chọn màu',
  mau_nhac: 'Chạm một đồ vật rồi chọn màu cho nó.', mau_thieu: 'Em chọn màu cho ít nhất hai đồ vật nhé.', du_y: 'Đủ bốn ý! Giờ AI hiểu em muốn gì rồi.',
  goi: 'Gói bốn ý lại', cau: 'Lời mô tả bốn ý', sua_y: 'Sửa bốn ý',
  phong_cach: 'Tết cổ truyền Việt Nam, tranh sáp màu như của trẻ em, nét đơn giản, không có người, không có con vật.',
  rieng: 'Không đưa tên thật, địa chỉ, ảnh mặt, giọng nói cho AI.',
  gui: 'Gửi bản phác và lời mô tả', gui_loi: 'Gửi thầy lời mô tả', gui_lai: 'Gửi lại lời mới', // bản phác ở trên giấy thì chỉ gửi được lời
  khong_ai: 'Dùng tranh em vẽ', khong_ai_loi: 'Bản phác của em là bối cảnh của toa. Em vẫn tập soi tranh mẫu nhé.', co_ai: 'Em muốn thầy tạo ảnh',
  // soi cặp tranh mẫu
  soi: 'So hai tranh. AI vẽ đúng ý chưa?', soi_nhan: 'Tập soi tranh mẫu', soi_nhac: 'Rê kính lúp, chạm vào ba chỗ AI vẽ khác ý bạn ấy.', soi_tiep: 'Giữ, đổi hay đừng?', bo_qua_soi: 'Bỏ qua',
  soi_muon: 'Bạn trong ví dụ muốn…', muon_y: 'Sáng mùng 1 Tết, bao lì xì trên bàn, ghế vàng.', soi_ten: { thong: 'Đồ Giáng sinh', ghe: 'Ghế sai màu', tuyet: 'Tuyết ngoài cửa' }, da_sua: 'Tranh đã sửa', luc_dau: 'Lúc đầu',
  soi_dung: ['Đúng rồi! Phòng Tết này không có cây thông.', 'Tinh mắt quá! Bạn ấy muốn ghế vàng cơ mà.', 'Đúng rồi! Bạn ấy không xin AI vẽ tuyết.'],
  soi_sai: 'Chỗ này đúng ý rồi. Em soi chỗ khác nhé.', soi_du: 'Đủ ba chỗ! Giờ em quyết định.',
  ba: [
    { id: 'giu', ten: 'Giữ', hoi: 'Giữ gì?', chon: 'Bao lì xì trên bàn' }, { id: 'doi', ten: 'Đổi', hoi: 'Đổi gì?', chon: 'Ghế xanh dương thành ghế vàng' },
    { id: 'dung', ten: 'Đừng', hoi: 'Đừng vẽ gì?', chon: 'Cây thông, hộp quà, tuyết' },
  ],
  ba_nhac: 'Đặt mỗi thẻ vào đúng chỗ.', ba_sai: 'Em nhìn lại hai tranh nhé.', ba_dung: ['Đúng chỗ rồi!', 'Còn một thẻ nữa thôi.', 'Đủ ba thẻ! AI vẽ lại rồi đây.'],
  quyet: 'AI có thể hiểu sai. Em là người quyết định.', xem_cua_em: 'Tới ảnh của em',
  // ảnh AI vẽ theo lời của em
  cho: 'Ảnh của em đang được tạo', cho_loi: 'Em cứ đi tiếp, ảnh tới thì máy báo.', cho_gui: 'Em gửi lời mô tả thì thầy mới tạo ảnh được.', ve_mo_ta: 'Mở lời mô tả', de_sau: 'Đi tiếp, xem ảnh sau',
  gui_tt: { dang: 'Đang gửi lời mô tả tới thầy…', may: 'Lời mô tả chưa gửi được, đã lưu trên máy. Có mạng thì máy tự gửi.', nhan: 'Thầy đã nhận lời mô tả.' }, nhan_ca_phac: 'Thầy đã nhận bản phác và lời mô tả.',
  toi: 'Bao lì xì của em tới rồi!', xe: 'Em kéo ngang mép bao để xé.', xe_nut: 'Mở bao', nhan_bao: 'Nhận bao lì xì',
  chon: 'Giữ gì? Đổi gì? Đừng vẽ gì?', chon_truoc: 'Em chọn Giữ, Đổi hoặc Đừng trước nhé.', chon_goi: 'Ghi một điều em chọn.', vi_sao: 'Vì sao?', vi_sao_goi: 'Vì…',
  vi_san: ['Đúng lời em tả', 'Khác lời em tả', 'Ngày Tết không có'], // thẻ chạm nhanh của ô Vì sao?
  phac_em: 'Bản phác của em', anh_ai: 'Ảnh mới AI vẽ', giu_phac: 'Giữ bản phác', dung_moi: 'Dùng ảnh mới', chon_tranh: (i) => `Ảnh mới của toa ${i} tới rồi! Em chọn tranh cho toa nhé.`, // hai tranh, em chọn một
  nho_lai: 'Nhờ thầy tạo lại', da_treo: 'Ảnh đã treo lên cửa sổ toa.', da_nho: 'Thầy sẽ thấy lời nhờ của em ở Sổ lớp.',
  nham: 'Không phải ảnh của em', nham_da: 'Ảnh đã xoá khỏi máy em. Thầy sẽ gửi lại đúng ảnh của em.', // thầy gửi nhầm bé
  thoi_ai: 'Không dùng AI nữa', thoi_ai_hoi: 'Không nhờ AI vẽ nữa?', thoi_ai_loi: 'Bản phác của em sẽ là bối cảnh của toa. Ảnh thầy gửi sau cũng không vào máy này.', van_cho: 'Vẫn chờ ảnh', // gia đình đổi ý
  xong: 'Bối cảnh của em xong rồi!',
  // toa đang mang tranh nào
  dung_phac: 'Toa đang dùng bản phác của em', phac_giay: 'Bản phác của em ở trên giấy', tu_ve: 'Tranh trong toa là tranh em tự vẽ.', cho_moi: 'Thầy đang tạo ảnh mới. Ảnh tới thì em chọn giữ bản phác hay dùng ảnh mới.',
  toi_loi: 'Toa vẫn đang dùng bản phác của em. Em mở bao xem ảnh mới rồi chọn nhé.', con_phac: (i) => `Toa ${i} đang dùng bản phác của em. Ảnh mới tới thì em chọn nhé.`,
  anh_moi: 'Ảnh bối cảnh của em tới rồi. Em mở ga Bối cảnh để xem nhé.', // báo khi em đang ở màn khác
};

// ----- 8. Trạm kiểm định đoàn tàu (slide 26) -----
// goi: câu gợi ý dưới mỗi tiêu chí; ngan: tên ngắn cạnh đèn; sua: việc cần sửa có sẵn để thầy bấm một chạm ở Sổ lớp. Tên tiêu chí giữ
// đúng chữ trên slide.
export const KIEM_DINH = {
  dau: 'Cùng thầy kiểm tra trước khi sang buổi 4.',
  tieu_chi: [
    { id: 'chang', ten: 'Đủ 4 chặng câu chuyện', ngan: '4 chặng', goi: 'Bắt đầu, Ôi không!, Giải quyết, Kết thúc.', sua: 'Thêm một toa cho chặng còn thiếu.' },
    { id: 'noi', ten: 'Các toa nối với nhau rõ ràng', ngan: 'Nối rõ', goi: 'Kể liền từ toa đầu đến toa cuối, không bị hẫng.', sua: 'Ghi rõ toa này ở đâu, khi nào.' },
    { id: 'tet', ten: 'Bỏ Tết đi thì chuyện đổi khác', ngan: 'Có Tết', goi: 'Toa nào có việc chỉ Tết mới có?', sua: 'Cho một việc của ngày Tết vào toa này.' },
    { id: 'viec', ten: 'Hành động vẽ được, làm phim được', ngan: 'Vẽ được', goi: 'Nhìn thấy được, như chạy, nhặt, trao.', sua: 'Viết lại câu Làm gì? cho nhìn là vẽ được.' },
    { id: 'suc', ten: 'Số nơi, số nhân vật vừa sức em', ngan: 'Vừa sức', goi: 'Ít nơi, nhiều nhất hai nhân vật có việc để làm.', sua: 'Cho toa này quay về một nơi đã có.' },
  ],
  du: 'Đủ rồi', sua: 'Sửa ngay', chon_tet: 'Em chạm vào toa có Tết.',
  so_chang: (n, toa) => `Tàu có ${toa} toa, ${n}/4 chặng.`, den_thieu: (ds, nhieu) => (nhieu ? `Các toa ${ds} còn đèn chưa sáng.` : `Toa ${ds} còn đèn chưa sáng.`),
  noi_hoi: (i) => `Vì sao có chuyện ở toa ${i}? Em chạm vào toa ${i} để viết lý do nhé.`, noi_du: (i) => `Toa ${i} có lý do rồi. Người xem không bị hẫng nữa!`,
  suc: (noi, nv) => `${noi} nơi, ${nv} nhân vật có việc để làm.`, tet_o: (ds, nhieu) => (nhieu ? `Tết ở các toa ${ds}.` : `Tết ở toa ${ds}.`),
  viec_nhac: 'Em chạm vào từng toa để đọc lại.', viec_trong: (ds, nhieu) => (nhieu ? `Các toa ${ds} chưa có việc.` : `Toa ${ds} chưa có việc.`),
  du_nam: 'Đủ năm đèn! Mời thầy ra trạm nào.', gui: 'Mời thầy kiểm tra', da_gui: 'Tàu đang chờ ở trạm. Thầy sắp xem tới tàu của em.', ke_cho: 'Em tập kể một toa trong lúc chờ nhé.', di_tiep: 'Đi tiếp trong lúc chờ',
  gui_tt: { dang: 'Đang gửi tàu tới thầy…', may: 'Tàu chưa gửi được, đã lưu trên máy. Em cứ tập kể trước nhé.', nhan: 'Thầy đã nhận tàu.', ngoai: 'Máy chưa vào lớp. Em nhờ thầy xem ngay trên máy này.' },
  cho_ke: 'Em tập kể một toa', xem_goi_y: 'Xem câu gợi ý', toa_khac: 'Kể toa khác', nghe_ke: 'Em kể xong rồi',
  duyet: 'Đã duyệt: Sẵn sàng cho buổi 4.', con_viec: 'Còn một việc cần sửa', toi_sua: 'Đi sửa toa này', toi_sua_chung: 'Mở Đoàn tàu của em', gui_lai: 'Em sửa xong, mời thầy xem lại',
  khoa: 'Thầy đã duyệt tàu này nên các toa được giữ nguyên. Muốn đổi, em nhờ thầy mở khoá.', mo_khoa: 'Thầy đã mở khoá tàu cho em sửa. Sửa xong, em mời thầy xem lại nhé.',
  tai_cho: 'Thầy đóng dấu tại đây khi máy mất mạng hoặc khi ngồi cạnh em.', tai_cho_giu: 'Thầy nhấn giữ 2 giây',
  ve_nha: 'Chưa kịp thì em sửa ở nhà, thầy xem sau.', xong: 'Tàu của em qua trạm rồi!', xong_nha: 'Tàu đang chờ thầy đóng dấu!', noi_cho: 'Em cứ đi tiếp tới Vé ra cửa. Thầy đóng dấu thì máy báo.',
  thay_duyet: 'Thầy đã duyệt đoàn tàu của em!', thay_sua: 'Thầy vừa ghi một việc cần sửa cho tàu của em.', // báo khi em đang ở màn khác
};

// ----- 9. Vé ra cửa (slide 27) -----
export const VE_B3 = {
  c1: 'Cảnh phim là gì?', c2: 'Phân cảnh giúp em làm gì?', c3: 'AI giúp em làm gì?', c4: 'Những thứ nào em không đưa cho AI?',
  c1_chon: [
    { id: 'goc', ten: 'Mỗi lần máy quay đổi góc nhìn' }, { id: 'dung', ten: 'Một đoạn câu chuyện ở một nơi, vào một thời điểm' }, { id: 'phim', ten: 'Cả bộ phim từ đầu đến cuối' },
  ],
  c1_nhac: 'Em chọn một câu.', c1_sai: 'Em nhớ lại lúc hô Cắt! Cảnh mới! nhé.', c1_dung: 'Đúng rồi! Đổi nơi hoặc đổi thời điểm là sang cảnh mới.',
  c2_chon: [{ id: 'viec', ten: 'Biết mỗi cảnh cần vẽ gì, quay gì' }, { id: 'ro', ten: 'Người xem không bị lạc' }, { id: 'dung_lai', ten: 'Biết nơi nào dùng lại được' }],
  c2_nhac: 'Em chọn những điều đúng với em.',
  c3_chon: [{ id: 've', ten: 'Vẽ thử bối cảnh theo lời em' }, { id: 'thu', ten: 'Cho em một bản để giữ, đổi, đừng' }, { id: 'chua', ten: 'AI chưa giúp gì' }],
  c4_the: [
    { id: 'ten', ten: 'Tên thật', hinh: 'kd_ten', cam: true }, { id: 'phac', ten: 'Bản phác', hinh: 'kd_phac' }, { id: 'nha', ten: 'Địa chỉ', hinh: 'kd_nha', cam: true },
    { id: 'mat', ten: 'Ảnh mặt', hinh: 'kd_mat', cam: true }, { id: 'bon_y', ten: 'Lời mô tả bốn ý', hinh: 'kd_bon_y' }, { id: 'giong', ten: 'Giọng nói', hinh: 'kd_giong', cam: true },
  ],
  c4_nhac: 'Em khoá lại bốn thứ chỉ giữ cho riêng mình.', c4_sai: 'Thứ này AI cần để vẽ, và không cho biết em là ai.', c4_dung: 'Giỏi lắm! Bốn thứ này em giữ cho riêng mình.',
  ke: 'Chọn một toa và kể: ở đâu, khi nào, có ai, làm gì?', ke_nhac: 'Kể xong một toa là em có vé.', cau_truoc: 'Câu trước', tiep: 'Đi tiếp', nhan_ve: 'Nhận vé',
  ten_ve: 'Vé về làng', ga: (toa) => `Đoàn tàu phân cảnh, ${toa}\u00a0toa`, khach: 'Đạo diễn', cho_thay: 'Chờ thầy đóng dấu', da_dong_dau: 'Thầy đã đóng dấu',
  bam: 'Bấm vé lên tàu', moi_bam: 'Vé của em đây. Bấm vé là tàu chạy!', cho_dau: 'Dấu của thầy sẽ hiện lên vé sau.',
  ve_lang: 'Đưa tàu về làng', xem_lai: 'Xem tàu về làng lần nữa', bo_qua: 'Bỏ qua', het: 'Cả làng đang chờ phim của em!', giao_thua: 'Giao thừa tới rồi!', xong: 'Tàu của em đã về làng!',
  lam_ro: 'Xem toa em đã làm rõ', lam_ro_ten: 'Toa em đã làm rõ', luc_dau: 'Lúc đầu', bay_gio: 'Bây giờ', // câu trước và sau khi sửa
  // ảnh kỷ niệm
  luu: 'Lưu ảnh đoàn tàu', luu_ten: 'Ảnh đoàn tàu của em', hoi_ten: 'Ghi tên em lên ảnh không?', hoi_ten_loi: 'Ảnh để trình chiếu hoặc đăng lên mạng thì nên bỏ tên.', co_ten: 'Ghi tên em', khong_ten: 'Bỏ tên',
  nhin_ky: 'Trước khi chiếu cho mọi người, em và bố mẹ nhìn kỹ: tranh em vẽ có tên thật, chữ ký hay địa chỉ không?', thay_tranh: 'Thay bằng tranh mẫu', lay_tranh: 'Lấy lại tranh em vẽ',
  dang_ve: 'Máy đang vẽ ảnh…', loi_ve: 'Máy chưa vẽ được ảnh. Em thử lại nhé.',
  ky_niem: (ten) => `Đoàn tàu của ${ten}`, ky_niem_khong_ten: 'Đoàn tàu phân cảnh', ky_niem_loi: 'Xưởng phim hoạt hình AI, buổi 3',
};

// ----- Bài về nhà (slide 28); tên các bài nằm ở content.js -----
export const VE_NHA_B3 = {
  chua_tau: 'Máy này chưa có đoàn tàu của em. Em mở máy đã dùng ở lớp, hoặc vẽ tàu ra giấy trắng rồi chụp lại.', chua_giay: 'Chưa có ảnh tờ giấy vẽ tàu',
  viec_thay: 'Việc thầy đã ghi', da_duyet: 'Thầy đã duyệt tàu của em rồi.', cho_duyet: 'Tàu đang chờ thầy xem.', xem_lai: 'Em xem lại từng toa cho đủ bốn thông tin nhé.',
  mo_tau: 'Mở tàu để sửa', xem_tau: 'Xem tàu',
  anh_toi: 'Ảnh bối cảnh của em đã về. Em chọn chỗ giữ hoặc sửa nhé.', xem_anh: 'Mở ảnh bối cảnh', cho_anh: 'Thầy đang tạo ảnh bối cảnh. Ảnh về tới máy thì em mở được ở đây.',
  ve_nv: 'Em vẽ trên máy, hoặc vẽ ra giấy rồi bố mẹ chụp giúp.',
  quay: [
    { hinh: 'vn_1', ten: 'Đặt tờ giấy vẽ tàu lên bàn. Máy chỉ quay tờ giấy.' }, { hinh: 'vn_3', ten: 'Em đứng sau máy, chỉ từng toa và kể.' },
    { hinh: 'vn_2', ten: 'Bố mẹ gửi clip riêng cho thầy, không gửi vào nhóm.' },
  ],
  quay_man: 'Tàu của em nằm trên máy thì bố mẹ quay màn hình ấy.',
};

// ----- Mục dành cho bố mẹ (slide 30) -----
export const BO_ME_B3 = {
  ten: 'Buổi 3: con làm gì, bố mẹ giúp gì',
  muc: [
    { ten: 'Con tự làm', loi: 'Con chia câu chuyện thành 4 đến 6 cảnh, mỗi cảnh ghi rõ ở đâu, khi nào, có ai, làm gì. Con vẽ phác một bối cảnh, tập tìm chỗ AI vẽ sai ý, rồi quyết định giữ gì, sửa gì.' },
    { ten: 'AI làm', loi: 'Bố mẹ đồng ý dùng AI thì thầy tạo ảnh từ lời mô tả của con rồi gửi về. Nếu không, con tập với tranh mẫu. AI chỉ nhận bản phác và lời mô tả, không nhận tên thật, địa chỉ, ảnh mặt hay giọng nói của con.' },
    { ten: 'Bố mẹ giúp', loi: 'Bố mẹ chụp tranh, quay clip và gửi riêng cho thầy, thầy không đăng công khai. Bố mẹ hỏi con một câu là đủ: nếu bỏ một toa, câu chuyện còn rõ không?' },
    { ten: 'Hai con dùng chung máy', loi: 'Ở bản đồ buổi 3, bấm Đổi tàu rồi Thêm một bạn. Mỗi con có sổ tay, đoàn tàu và phần nộp bài riêng.' },
  ],
};
