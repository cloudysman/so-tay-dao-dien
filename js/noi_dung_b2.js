// Câu chữ buổi 2 "Ngọn núi câu chuyện", theo giáo án và slide buổi 2. Chín hoạt động trong app đi cùng slide: kết quả của
// hoạt động trước là đầu vào của hoạt động sau, đúng tám món trong thanh hành trang ở chân slide.
// Mọi chữ của buổi 2 nằm ở tệp này; screens/b2/ chỉ dựng màn, buoi2.js đọc và lưu bài.

// trang: các trang slide đi cùng; nen: hình nền của màn; mon: món hành trang nhận được khi xong (HANH_TRANG, đếm từ 0);
// noi: câu nối sang hoạt động sau.
export const HOAT_DONG_B2 = [
  { id: 'du-doan', ten: 'Dự đoán', phu: 'Đoán chuyện khi phim dừng', trang: [4, 4], nen: 'nen_rap', mon: [0],
    noi: 'Em nhớ phim rồi. Giờ em xếp lại câu chuyện nhé.' },
  { id: 'xep', ten: 'Xếp lại câu chuyện', phu: 'Xếp 4 thẻ rồi chiếu thử', trang: [5, 8], nen: 'nen_bang', mon: [1, 2],
    noi: 'Hôm nay em tập kể chuyện theo 4 chặng này. Giờ em tìm chuyện cho phim của mình.' },
  { id: 'hat-giong', ten: 'Hạt giống câu chuyện', phu: 'Chọn hoạt động Tết và nhân vật', trang: [10, 12], nen: 'nen_chau', mon: [3],
    noi: 'Giờ em viết hạt giống này thành 4 dòng.' },
  { id: 'viet', ten: 'Viết 4 dòng', phu: 'Viết bản nháp theo 4 chặng', trang: [14, 15], nen: 'nen_so', mon: [4],
    noi: 'Trợ lý AI sẽ đọc bản nháp rồi hỏi em vài câu.' },
  { id: 'tro-ly', ten: 'Trợ lý AI', phu: 'Nghe AI hỏi, em chốt kịch bản', trang: [16, 16], nen: 'nen_nui_ngay', mon: [5],
    noi: 'Nghỉ một chút, rồi em vẽ mỗi chặng thành một khung tranh.' },
  { id: 'khung', ten: '4 khung tranh', phu: 'Vẽ 4 chặng thành 4 khung', trang: [18, 18], nen: 'nen_chau', mon: [6],
    noi: 'Em chọn một khung để làm phim thử.' },
  { id: 'phim-thu', ten: 'Phim thử', phu: 'Chọn khung, chiếu phim 4 khung', trang: [19, 19], nen: 'nen_may', mon: [7],
    noi: 'Giờ em xem lại phim như một đạo diễn.' },
  { id: 'giu-doi-dung', ten: 'Giữ, Đổi, Đừng', phu: 'Xem lại phim và quyết định', trang: [20, 20], nen: 'nen_man', mon: [],
    noi: 'Còn 3 câu hỏi nữa là em có vé tàu.' },
  { id: 've-ra-cua', ten: 'Vé ra cửa', phu: 'Trả lời 3 câu để lấy vé tàu', trang: [21, 23], nen: 'nen_ga', mon: [],
    noi: 'Hẹn em ở buổi 3: Đoàn tàu phân cảnh.' },
];

export const HANH_TRANG = ['Phim đã xem', '4 thẻ đúng thứ tự', '4 chặng', 'Hạt giống', 'Bản nháp', 'Bản chốt', '4 khung', 'Phim thử'];

// Bốn chặng của câu chuyện (slide trang 8): tên, câu hỏi, màu cờ như trên slide. content.js gọi là PHAN.
export const CHANG = {
  p1: { ten: 'Bắt đầu', hoi: 'Ai? Muốn gì?', nen: '#2EC4B6', nhat: '#D6F5F2', chu: '#102A43', icon: 'flag' },
  p2: { ten: 'Ôi không!', hoi: 'Gặp khó khăn gì?', nen: '#F2668B', nhat: '#FFE0E8', chu: '#102A43', icon: 'bolt' },
  p3: { ten: 'Giải quyết', hoi: 'Nhân vật làm gì?', nen: '#FFD166', nhat: '#FFF3D1', chu: '#102A43', icon: 'key' },
  p4: { ten: 'Kết thúc', hoi: 'Cuối cùng ra sao?', nen: '#FF9A52', nhat: '#FFE4C7', chu: '#102A43', icon: 'star' },
};

export const CHUNG = {
  ten_nui: 'Ngọn núi câu chuyện',
  vao_nui: 'Leo núi thôi',
  leo_tiep: 'Leo tiếp', xem_nui: 'Xem ngọn núi',
  nui_xong: 'Em đã lên tới đỉnh núi!',
  nui_xong_loi: (mon) => (mon === 8 ? 'Ba lô của em đủ 8 món. Em nhớ làm bài về nhà nhé.' : `Ba lô của em có ${mon} món. Em nhớ làm bài về nhà nhé.`),
  cho_thay: 'Thầy sẽ mở hoạt động này khi cả lớp tới nơi. Em chờ một chút nhé.',
  chua_toi: 'Em làm xong hoạt động trước rồi mới tới đây nhé.',
  thay_mo: 'Thầy vừa mở hoạt động mới!',
  tiep_theo: 'Hoạt động tiếp theo',
  ve_nui: 'Leo tiếp lên núi', len_dinh: 'Lên đỉnh núi',
  hanh_trang: 'Hành trang của em',
  em_co_them: 'Em có thêm',
  tranh_ai: 'Tranh minh hoạ tạo bằng AI',
  em_viet: 'Em viết',
  ai_gop_y: 'AI góp ý',
  mai_hoi: 'Mai hỏi',
};

// ----- 1. Dự đoán (slide 4): phim The Present dừng hai lần, đoán không chấm đúng sai -----
export const DU_DOAN = {
  c1: { hoi: 'Trong hộp có gì?', nhac: 'Phim vừa dừng. Em đoán xem trong hộp có gì?',
    chon: [
      { id: 'bong', ten: 'Quả bóng', hinh: 'dd_bong' }, { id: 'robot', ten: 'Robot', hinh: 'dd_robot' },
      { id: 'may', ten: 'Máy chơi game', hinh: 'dd_may' }, { id: 'cho', ten: 'Một con vật', hinh: 'dd_cho' },
    ] },
  c2: { hoi: 'Vì sao cậu bé đẩy chú chó ra?', nhac: 'Phim dừng lần hai. Em nghĩ vì sao?',
    chon: [
      { id: 'choi', ten: 'Cậu bé muốn chơi tiếp', hinh: 'dd_choi' }, { id: 'buon', ten: 'Cậu bé đang buồn', hinh: 'dd_buon' },
      { id: 'la', ten: 'Cậu bé bất ngờ', hinh: 'dd_la' },
    ] },
  y_khac: 'Ý khác của em', o_y_khac: 'Em viết vài chữ…',
  da_doan: 'Em đã đoán. Xem tiếp để biết nhé!',
  dung_2: 'Phim dừng lần hai rồi',
  xem_het: 'Em đã xem hết phim',
  xong: 'Em đã xem phim như một biên kịch!', lan: (so) => `Phim dừng lần ${so}`, lan_doan: (so) => `Lần ${so} em đoán`,
};

// ----- 2. Xếp lại câu chuyện (slide 5 đến 8) -----
// vui: cậu bé vui tới đâu ở thẻ đó (0 buồn, 4 rất vui), để vẽ đường vui buồn; chang: chặng của thẻ trong phim.
export const THE = [
  { id: 'A', chu: 'Cậu bé dần vui khi nhìn chú chó chơi.', hinh: 'canh_a', phu: 'dd_bong', vui: 3, chang: 'p3', tieng: 'bup' },
  { id: 'B', chu: 'Mẹ tặng cậu bé một chú chó.', hinh: 'canh_b', phu: 'dd_hop', vui: 2, chang: 'p1', tieng: 'vui' },
  { id: 'C', chu: 'Cậu bé và chú chó ra ngoài chơi.', hinh: 'canh_c', phu: 'cua', vui: 4, chang: 'p4', tieng: 'chim' },
  { id: 'D', chu: 'Cậu bé không thích chú chó lúc đầu.', hinh: 'canh_d', phu: 'cho_buon', vui: 0, chang: 'p2', tieng: 'buon' },
];
export const THU_TU_PHIM = ['B', 'D', 'A', 'C'];
export const XEP = {
  dau: 'Em xếp 4 thẻ theo thứ tự trong phim. Kéo thẻ, hoặc chạm thẻ rồi chạm ô.',
  du: 'Đủ 4 thẻ rồi. Chiếu thử xem chuyện chạy ra sao nhé!',
  chieu_thu: 'Chiếu thử',
  da_chieu: 'Đây là đường vui buồn của cậu bé theo cách em xếp. Em thấy chuyện hợp lý chưa?',
  vui: 'Vui', buon: 'Buồn', em_chot: 'Thứ tự em chốt', cham_truoc: 'Em chạm một thẻ trước, rồi chạm ô này.',
  xep_lai: 'Em xếp lại', chot: 'Em chốt thứ tự này',
  cho_thay: 'Em chốt rồi! Chờ thầy chữa trên màn hình lớn nhé.',
  thay_chua: 'Thầy chữa rồi',
  trong_phim: (thu_tu) => `Trong phim, thứ tự là ${thu_tu}. Em kéo để đổi chỗ thử.`,
  thu: 'Thử phá câu chuyện',
  thu_bo: 'Cất thẻ A đi rồi chiếu lại',
  bo_hoi: 'Nếu bỏ đoạn chú chó vui chơi, em có hiểu vì sao cậu bé thay đổi không?',
  bo_co: 'Em vẫn hiểu', bo_khong: 'Em không hiểu nữa',
  bo_co_loi: 'Em kể cho bạn nghe em hiểu nhờ chỗ nào nhé.',
  bo_khong_loi: 'Đúng thế. Thẻ A cho mình thấy cậu bé vui lên từ từ.',
  doi_hoi: 'Nếu đổi chỗ hai thẻ, chuyện có còn hợp lý không?',
  doi_nut: 'Đổi chỗ hai thẻ rồi chiếu lại',
  len_nui: 'Đưa 4 thẻ lên núi', nui_xong: 'Bốn thẻ đã lên tới đỉnh núi!',
  nui: 'Bốn thẻ đứng ở bốn chặng của ngọn núi. Phim của em cũng sẽ leo qua 4 chặng này.',
};

// ----- 3. Hạt giống câu chuyện (slide 10 đến 12) -----
// la_gi: hoạt động đó là gì, hiện khi em chọn (lớp online có bạn chưa từng ăn Tết); muon: ý gợi khi em bí (viết tiếp sau chữ "muốn").
export const TET = [
  { id: 1, ten: 'Dọn dẹp, trang trí nhà', la_gi: 'Trước Tết, cả nhà lau dọn rồi bày hoa cho đẹp.',
    muon: ['tự tay trang trí nhà đón Tết', 'tìm lại món đồ chơi cũ', 'treo cành đào ở chỗ đẹp nhất'] },
  { id: 2, ten: 'Đi chợ hoa, sắm Tết', la_gi: 'Ở chợ hoa có cành đào, cành mai và cây quất.',
    muon: ['mua cành đào đẹp nhất chợ', 'chọn cây quất cho ông bà', 'đi chợ hoa cùng cả nhà'] },
  { id: 3, ten: 'Gói bánh chưng, bánh tét', la_gi: 'Bánh làm từ gạo nếp, đậu xanh và thịt, gói bằng lá rồi luộc nhiều giờ.',
    muon: ['gói một chiếc bánh thật vuông', 'thức canh nồi bánh cùng ông', 'tặng bà chiếc bánh tự gói'] },
  { id: 4, ten: 'Tiễn ông Công ông Táo', la_gi: 'Ông Công ông Táo trông bếp cho cả nhà. Trước Tết, các ông cưỡi cá chép về trời.',
    muon: ['thả cá chép xuống hồ', 'nhờ cá chép chở lời chúc', 'cưỡi cá chép bay lên trời'] },
  { id: 5, ten: 'Cơm tất niên', la_gi: 'Bữa cơm cuối năm, cả nhà ngồi ăn cùng nhau.',
    muon: ['nấu một món cho bữa tất niên', 'chờ bố về ăn cơm tất niên', 'mời bạn mới cùng ăn cơm'] },
  { id: 6, ten: 'Giao thừa, pháo hoa', la_gi: 'Giao thừa là nửa đêm, lúc năm cũ hết và năm mới tới.',
    muon: ['xem pháo hoa ở chỗ cao nhất', 'thức tới giao thừa', 'tặng mẹ một bông pháo hoa'] },
  { id: 7, ten: 'Xông đất', la_gi: 'Người đầu tiên bước vào nhà trong năm mới được tin là mang may mắn tới.',
    muon: ['là người xông đất đầu tiên', 'mang điều vui đến nhà bạn', 'chúc cả xóm một năm vui'] },
  { id: 8, ten: 'Chúc Tết, lì xì', la_gi: 'Mọi người chúc nhau điều tốt đẹp. Trẻ em nhận tiền mừng tuổi trong bao đỏ.',
    muon: ['nói một lời chúc thật hay', 'tự làm bao lì xì tặng em bé', 'biết trong bao lì xì có gì'] },
  { id: 9, ten: 'Đi chùa, xin chữ', la_gi: 'Đầu năm, nhiều nhà đi chùa rồi xin một chữ đẹp mang về treo.',
    muon: ['xin một chữ thật đẹp', 'tự viết chữ tặng mẹ', 'đi chùa cùng bà'] },
  { id: 10, ten: 'Thăm người thân', la_gi: 'Mấy ngày Tết, cả nhà tới thăm ông bà, cô chú.',
    muon: ['về quê thăm ông bà', 'làm quà tặng cô chú', 'gặp lại người bạn ở quê'] },
];
export const NHAN_VAT = [
  { id: 'de', ten: 'Dê con' }, { id: 'meo', ten: 'Mèo con' }, { id: 'tho', ten: 'Thỏ con' }, { id: 'gau', ten: 'Gấu con' },
  { id: 'vit', ten: 'Vịt con' }, { id: 'ca', ten: 'Cá chép' }, { id: 'banh', ten: 'Bánh chưng nhỏ' }, { id: 'bao', ten: 'Bao lì xì' },
];
export const HAT = {
  tet_hoi: 'Chọn một hoạt động Tết em yêu thích.', tet_chon: (ten) => `Phim của em có: ${ten}.`,
  tet_y: 'Ý riêng của em', tet_o: 'Ví dụ: chơi ô ăn quan ngày Tết',
  nv_hoi: 'Ai sẽ là nhân vật chính?', nv_y: 'Nhân vật khác', nv_o: 'Tên nhân vật của em',
  nv_nhac: 'Bạn nào cũng làm nhân vật chính được.', nv_cu: 'Nhân vật em đã vẽ', dat_ten: 'Em đặt tên cho bạn ấy, hoặc giữ tên này:',
  muon_hoi: (ten) => `${ten} muốn làm gì?`, muon_o: 'Viết tiếp: muốn…', muon: 'muốn',
  muon_nhac: (viec) => `Em nhớ có ${viec} trong mong muốn nhé.`,
  muon_chung: ['làm một món quà bất ngờ', 'rủ cả nhà cùng chơi', 'giúp một người bạn mới'],
  bi: 'Em bí rồi', bi_loi: 'Chạm một ý, rồi sửa theo ý em.',
  kho_hoi: (ten) => `${ten} sẽ gặp khó khăn gì?`,
  kho_loi: 'Chỉ nghĩ trong đầu thôi, chưa cần viết. Nhắm mắt lại, tưởng tượng chuyện bất ngờ xảy ra.',
  kho_xong: 'Em nghĩ ra rồi', kho_giu: 'Em giữ trong đầu',
  chau: ['Nhân vật', 'Mong muốn', 'Khó khăn'],
  xong: 'Hạt giống của em đã nảy mầm!',
  tiep: 'Tiếp', quay_lai: 'Quay lại',
};

// ----- 4. Viết 4 dòng (slide 14, 15) -----
export const MAU_PAI = {
  p1: 'Pai muốn xem lời chúc. Mai dặn đợi giao thừa.',
  p2: 'Pai mở bao quá sớm. Bao hắt xì rồi bỏ chạy.',
  p3: 'Pai thôi đuổi, ngồi đợi và nhường góc chăn.',
  p4: 'Đúng giao thừa, lời chúc bay lên thành pháo hoa.',
};
// Câu hỏi gợi khi em bí, và cũng là câu Mai hỏi khi chưa có góp ý của AI. {ten}: tên nhân vật của em.
export const HOI_BI = {
  p1: ['{ten} đang ở đâu trong ngày Tết đó?', '{ten} muốn điều gì nhất?'],
  p2: ['Chuyện gì bất ngờ xảy ra với {ten}?', 'Có món đồ nào bị hỏng, bị mất hay chạy đi không?', 'Vì sao {ten} chưa có được điều mình muốn?'],
  p3: ['{ten} tự làm gì để vượt qua?', '{ten} nhờ ai giúp, và bạn ấy giúp thế nào?', 'Cách đầu tiên không được, {ten} thử cách nào?'],
  p4: ['{ten} có được điều mình muốn không?', 'Lúc cuối, {ten} thấy thế nào?', 'Cảnh cuối có gì của ngày Tết?'],
};
export const VIET = {
  loi: { p1: 'Bắt đầu nhé! Câu này lấy từ hạt giống của em, em sửa được.', p2: 'Ôi không! Chuyện gì xảy ra vậy?', p3: 'Rồi sao nữa? Nhân vật làm gì?', p4: 'Sắp tới đỉnh núi rồi! Cuối cùng ra sao?' },
  o: { p1: 'Ai? Muốn gì?', p2: 'Gặp khó khăn gì?', p3: 'Nhân vật làm gì?', p4: 'Cuối cùng ra sao?' },
  ngan: 'Viết ngắn cũng được.', noi: 'Muốn nói thay vì gõ, em bấm nút micro trên bàn phím.',
  xem_mau: 'Xem câu của Pai và Mai', bi: 'Em bí rồi', bi_dau: 'Bí thì hỏi: rồi sao nữa?',
  tiep: 'Chặng tiếp theo', xem_lai: 'Xem cả 4 chặng',
  bon: 'Kịch bản 4 chặng của em', bon_nhac: 'Chặng nào muốn đổi, em bấm Sửa.',
  thu_tet: 'Thử bỏ Tết đi: chuyện còn như cũ không?',
  van: 'Vẫn như cũ', khac: 'Khác hẳn',
  van_loi: 'Vậy Tết mới chỉ để trang trí. Em để việc ngày Tết gây ra khó khăn, hoặc giúp nhân vật giải quyết nhé.',
  khac_loi: 'Hay lắm. Tết nằm ngay trong câu chuyện của em.',
  sua: 'Sửa', nop: 'Em viết xong bản nháp',
  xong: 'Bản nháp đầu tiên của em!',
  da_nop: 'Bản nháp được giữ nguyên. Lát nữa em so với bản chốt xem đã đổi gì.',
  chup: 'Em viết trên giấy rồi, chụp tờ nháp', da_chup: 'Đã có ảnh tờ nháp', chup_lai: 'Chụp lại',
};

// ----- 5. Trợ lý AI (slide 16) -----
export const TRO_LY = {
  la: 'AI là trợ lý. Em là biên kịch!',
  cho: 'Trợ lý AI đang đọc bản nháp của em…',
  cho_ghi: 'Trong lúc chờ, em trả lời câu hỏi của Mai nhé.',
  co: 'AI đã đọc xong. AI chỉ hỏi, em là người quyết định.',
  xem: 'Xem từng chặng. Em giữ câu của mình, hoặc sửa theo ý em.',
  giu: 'Giữ', sua: 'Sửa', da_sua: 'Đã sửa',
  chot: 'Em chốt kịch bản',
  vi_sao: 'Vì sao em chọn như vậy?',
  ly_do: [{ id: 'ro', ten: 'Chuyện dễ hiểu hơn' }, { id: 'vui', ten: 'Chuyện vui hơn' }, { id: 'dung_y', ten: 'Đúng ý em nhất' }, { id: 'tet', ten: 'Thấy rõ ngày Tết hơn' }],
  truoc: 'Bản nháp', sau: 'Bản chốt', xong: 'Kịch bản đã chốt!', vua_ve: 'AI đã đọc xong bản nháp của em.',
  an_toan: 'Em không ghi tên thật, địa chỉ.',
  thieu: 'Chặng này còn trống. Em viết thêm một câu nhé.',
  giay: 'Em xem câu hỏi, sửa thẳng lên tờ giấy bằng bút màu khác, rồi chụp bản chốt nhé.',
  chup_chot: 'Chụp bản chốt', chup_lai: 'Chụp lại', giay_xong: 'Em đã chốt kịch bản trên tờ giấy của mình.',
};

// ----- 6. 4 khung tranh (slide 18) -----
export const KHUNG = {
  loi: 'Vẽ 4 khung lên tờ giấy gấp tư. Nét đơn giản cũng được.', nhac: 'Khung 1 là chặng Bắt đầu, khung 4 là chặng Kết thúc.',
  ghi: 'Chụp tranh, không chụp mặt.',
  chup_ca: 'Chụp cả tờ giấy', chup_ghi: 'Đặt tờ giấy nằm ngang, khung 1 ở góc trên bên trái.',
  chon_anh: 'Chọn ảnh có sẵn', mau: 'Xem tranh mẫu của Pai', chup_khung: 'Chụp', ve: 'Vẽ ngay', cham_ve: 'Chạm để vẽ',
  du: 'Đủ 4 khung rồi!', con: (n) => `Còn ${n} khung nữa.`, xong: 'Em vẽ xong 4 khung',
  chua_co_cau: 'Chặng này chưa có câu', co_khung: (n) => (n === 4 ? 'Bốn khung tranh của em!' : `Em có ${n} khung tranh!`),
};

// ----- 7. Phim thử (slide 19) -----
export const PHIM_THU = {
  chon: 'Em chọn một khung để AI làm phim thử.', chon_nhac: 'Khung có nhân vật đang làm gì đó thì dễ thành phim.',
  bao_thay: (i) => `Em chọn khung ${i}. Máy đã báo cho thầy, thầy sẽ nhờ AI làm phim.`,
  chi_thay: (i) => `Em chọn khung ${i}. Em chỉ cho thầy khung này nhé.`,
  doan_hoi: 'Khi xem phim AI làm, em muốn kiểm tra chỗ nào?',
  doan: [{ id: 'nv', ten: 'Nhân vật' }, { id: 'tay', ten: 'Tay, chân' }, { id: 'do', ten: 'Đồ ngày Tết' }, { id: 'cd', ten: 'Chuyển động' }],
  cho: 'Trong lúc chờ, em chiếu phim ghép từ 4 khung tranh của mình.',
  chieu: 'Chiếu phim 4 khung', ke: 'Em kể',
  xong: 'Em xem phim xong rồi',
  chua_tranh: 'Em chưa có khung tranh nào. Em chụp hoặc vẽ trước nhé.', toi_khung: 'Mở 4 khung tranh',
  xong_ten: 'Bộ phim đầu tiên của em!',
  thu_dau: 'Đây là phim 4 khung của em. Phim thử do AI làm, thầy chiếu trên màn hình lớn.',
  xem_thu: 'Xem phim thử của em', xem_moi: 'Xem phim thử mới của em', co_thu: 'Phim thử của em có rồi. Em bấm nút để xem nhé.',
  loi_thu: 'Máy chưa chiếu được phim. Em xem cùng cả lớp trên màn hình của thầy nhé.',
  // dòng trạng thái trong hộp lưu phim, khi phim 4 khung cũng gửi cho thầy
  gui: {
    dang: (n) => `Đang gửi phim cho thầy: ${n}%`, xong: 'Thầy đã nhận phim của em.', hong: 'Chưa gửi được phim cho thầy.',
    nhieu: 'Em đã gửi nhiều phim rồi. Em chờ một lúc rồi gửi tiếp nhé.', lai: 'Gửi lại',
  },
};

// ----- 8. Giữ, Đổi, Đừng (slide 20) -----
// vung: chỗ AI vẽ sai trên hình mẫu (tâm x, y và bán kính, theo tỉ lệ khung hình).
export const XET = {
  soi_loi: 'Kịch bản ghi: bao lì xì có hai chân. Em kéo kính lúp tìm chỗ AI vẽ sai, rồi chạm vào đó.',
  soi_dung: 'Tinh mắt quá! AI vẽ bốn chân. Chỗ này cần Đổi.',
  soi_sai: 'Chỗ này đúng rồi. Em soi chỗ khác nhé.',
  soi_nhac: 'Em đếm chân của bao lì xì xem.',
  bo_qua: 'Bỏ qua phần soi',
  phim_em: 'Giờ tới phim của em',
  chua_co: 'Phim AI chưa xong thì em xét phim 4 khung nhé.',
  co_phim: 'Em xem lại phim thử, rồi chọn giữ gì, đổi gì, đừng làm gì nhé.',
  ba: [
    { id: 'giu', ten: 'Giữ', hoi: 'Chi tiết nào đúng ý em?', tay: 'tay_giu', nen: '#2EC4B6', nhat: '#D6F5F2' },
    { id: 'doi', ten: 'Đổi', hoi: 'Em muốn sửa chi tiết nào?', tay: 'tay_doi', nen: '#FFD166', nhat: '#FFF3D1' },
    { id: 'dung', ten: 'Đừng', hoi: 'Chi tiết nào cần bỏ hẳn?', tay: 'tay_dung', nen: '#F2668B', nhat: '#FFE0E8' },
  ],
  cai: [{ id: 'nv', ten: 'Nhân vật' }, { id: 'hd', ten: 'Hành động' }, { id: 'tet', ten: 'Tết' }, { id: 'canh', ten: 'Cảnh, màu sắc' }],
  khong: 'Không có gì', o: 'Vì sao em chọn vậy?',
  xong: 'Em quyết định xong', la_nguoi_chon: 'Em là người chọn!',
};

// ----- 9. Vé ra cửa (slide 21 đến 23) -----
export const VE = {
  c1: 'Kịch bản có 4 chặng nào? Chạm theo thứ tự.', c1_nhac: 'Em nhớ lại lúc bốn thẻ bay lên núi nhé.', c1_dung: 'Đúng rồi! Bốn chặng theo đúng thứ tự.', c1_sai: 'Chưa tới chặng đó. Em nhớ lại ngọn núi nhé.',
  c2: 'Tết ở đâu trong phim của em?', c2_loi: 'Chạm vào từng chặng có hoạt động Tết.',
  c3: 'AI giúp gì? Ai quyết định?', c3_loi: 'Chạm những việc AI đã giúp.',
  ai_giup: [{ id: 'hoi', ten: 'Hỏi em để câu chuyện rõ hơn' }, { id: 'phim', ten: 'Làm phim thử từ tranh của em' }, { id: 'chua', ten: 'AI chưa giúp gì' }],
  quyet: 'Người quyết định là', em: 'Em', ai: 'AI',
  quyet_dung: 'Đúng rồi. AI là trợ lý, em là biên kịch.', quyet_sai: 'Em nhớ lại xem ai đã chốt kịch bản nhé.',
  co_ve: 'Em có vé rồi!', nhan_ve: 'Nhận vé tàu', ten_ve: 'Vé tàu buổi 3', ga: 'Đoàn tàu phân cảnh', khach: 'Đạo diễn',
  mang: 'Em mang tờ giấy 4 khung và ghi chú của em.',
};

// ----- Bài về nhà (slide 22) -----
export const VE_NHA = {
  chua_tranh: 'Máy này chưa có 4 khung tranh em vẽ ở lớp. Em chụp tờ giấy 4 khung rồi xem phim nhé.', them_tranh: 'Chụp 4 khung tranh',
  xong_tranh: 'Có tranh rồi. Mình làm tiếp bài về nhà nhé.', lam_tiep: 'Làm tiếp bài về nhà',
  xem_phim: 'Xem lại phim 4 khung',
  loi_clip: 'Em nhìn vào đây mà kể',
  y_tuong: 'Phim của em kể về ai?', y_tuong_goi: 'Tên nhân vật và hoạt động Tết em chọn.',
  bon_chang: 'Bốn chặng của câu chuyện',
  ai_giup: 'AI giúp em việc gì?', ai_giup_goi: 'Em giữ câu nào, sửa câu nào? Vì sao?',
  muon_sua: 'Em muốn sửa chỗ nào?', muon_sua_goi: 'Chỗ em muốn sửa ở bài 1.',
  o_lop: (phan, vi) => (!phan ? `Ở lớp, em muốn đổi chỗ này: ${vi}` : vi ? `Ở lớp, em muốn đổi phần ${phan}: ${vi}` : `Ở lớp, em muốn đổi phần ${phan}.`),
  bat_dong_ho: 'Bật đồng hồ', dung_dong_ho: 'Dừng đồng hồ',
  quay_xong: 'Em quay xong rồi', da_quay: 'Đã quay xong',
  dong_y_hoi: 'Bố mẹ có gửi clip cho thầy xem không?',
  dong_y: [{ id: 'co', ten: 'Bố mẹ đồng ý gửi' }, { id: 'khong', ten: 'Giữ clip ở nhà' }],
  clip_o_nha: 'Clip nằm trong máy của bố mẹ, trang này không tải clip lên. Bố mẹ gửi clip cho thầy qua Zalo.',
  // Bài 1: chỉ vào chỗ muốn sửa trước khi viết
  chon_khung: 'Chạm vào khung em muốn sửa.', chon_chang: 'Chạm vào chặng em muốn sửa.', ca_phim: 'Cả phim',
  sua_the_nao: 'Em muốn sửa thế nào?', sua_cau: 'Sửa câu', sua_hinh: 'Sửa hình', sua_ca_hai: 'Sửa câu và hình', sua_khung_nay: 'Sửa khung này', sua_phim_nay: 'Sửa phim này',
};

// ----- Phim ở nhà -----
// Thử thách thêm của bài về nhà: em làm lại bốn bước như ở lớp cho một chuyện Tết mới. Mỗi bước là một phòng của ngôi nhà, xong bước nào thì
// phòng ấy sáng đèn. ngan: chữ trên biển tên phòng; nut: chữ trên nút đi sang bước này; hinh: biểu tượng.
export const BUOC_NHA = [
  { id: 'hat-giong', ten: 'Hạt giống câu chuyện', ngan: 'Hạt giống', phu: 'Chọn hoạt động Tết và nhân vật', nut: 'Chọn hạt giống', hinh: 'bulb',
    nen: 'nen_chau', mon: [], noi: 'Phòng 1 sáng rồi! Mình viết chuyện nào.' },
  { id: 'viet', ten: 'Viết 4 dòng', ngan: 'Viết 4 dòng', phu: 'Kể chuyện trong 4 dòng', nut: 'Viết 4 dòng', hinh: 'pencil',
    nen: 'nen_so', mon: [], noi: 'Phòng 2 sáng rồi! Đến lúc vẽ tranh.', xong: 'Em viết xong 4 dòng' },
  { id: 'khung', ten: '4 khung tranh', ngan: 'Vẽ 4 khung', phu: 'Mỗi dòng, em vẽ một tranh', nut: 'Vẽ 4 khung tranh', hinh: 'brush',
    nen: 'nen_chau', mon: [], noi: 'Phòng 3 sáng rồi! Chiếu phim thôi!' },
  { id: 'chieu', ten: 'Chiếu phim', ngan: 'Chiếu phim', phu: 'Mời cả nhà cùng xem', nut: 'Chiếu phim', hinh: 'movie', nen: 'nha_ngang', mon: [] },
];
export const PHIM_NHA = {
  ten: 'Phim ở nhà',
  // Thẻ ở trang bài về nhà
  thu_thach: 'Thử thách thêm', the_ten: 'Thử thách thêm: Phim ở nhà', loi: 'Em làm một phim Tết mới nhé!',
  nho: 'Nếu thích, em làm nhé. Mỗi hôm làm một chút cũng được.', loi_do: 'Em làm tiếp phim nhé!', da_luu: 'Máy này đã nhớ chỗ em dừng.',
  loi_xong: 'Phim ở nhà của em xong rồi!', nho_xong: 'Em chiếu cho cả nhà xem nhé.', ghi_cu: 'Lần trước em viết:',
  bat_dau: 'Bắt đầu làm phim', lam_tiep: (ten) => `Làm tiếp: ${ten}`,
  tu_lop: 'Làm từ phim ở lớp', con_nguyen: 'Phim ở lớp vẫn còn nguyên.', sua: 'Sửa phim', khac: 'Làm phim khác',
  hoi_khac: { tieu_de: 'Làm phim khác?', loi: 'Phim này sẽ mất. Muốn giữ, em bấm Chiếu phim rồi Lưu phim về máy trước nhé.' },
  hoi_chep: { tieu_de: 'Làm từ phim ở lớp?', loi: 'Phim em đang làm ở nhà sẽ mất.' },
  thay: 'Thay phim', giu: 'Giữ phim đang làm',
  // Ngôi nhà
  loi_nha: 'Xong một bước, một phòng sẽ sáng đèn.', du: 'Cả nhà sáng đèn rồi!', du_loi: 'Mời mọi người xem phim nào!',
  buoc: (i) => `Bước ${i}/4`, chua_toi: (so) => `Em làm xong phòng ${so} trước nhé.`,
  ve_nha: 'Về ngôi nhà', ve_bai: 'Quay lại bài về nhà', ve_nop: 'Về nộp bài',
  // Bốn bước. loi_viet: lời dẫn của dòng nào khác ở lớp
  loi_viet: { p4: 'Sắp xong rồi! Cuối cùng ra sao?' }, viet_xong: 'Chuyện của em xong rồi!',
  doi_hat: 'Em vừa đổi ý. Xem lại 4 dòng và 4 tranh nhé.', doc_nghe: 'Em thử đọc cho người nhà nghe. Chỗ nào chưa rõ, em bấm Sửa.',
  nhap_giay: 'Phim sẽ hiện tên từng chặng. Em có thể tự kể.', xem_nhap: 'Xem tờ nháp', goi_ve: 'Mỗi câu, em chọn một cảnh để vẽ nhé.',
  moi_xem: 'Cả nhà ơi, phim sắp chiếu!', con_thieu: (n) => `Còn ${n} khung nữa là chiếu được phim.`, xem_het: 'Em chiếu tới hết phim để phòng 4 sáng đèn nhé.',
  chieu: 'Chiếu phim', thu: 'Xem thử', ve_tiep: 'Vẽ tiếp',
  // Màn kết khi em quay lại sửa một bước đã xong
  xem_dong: 'Xem lại 4 dòng', noi_xem_dong: 'Mình xem lại 4 dòng nhé.', xem_tranh: 'Xem lại 4 tranh', noi_xem_tranh: 'Giờ em xem lại 4 tranh nhé.',
  sua_hinh: (so) => `Sửa hình khung ${so}`, noi_sua_hinh: (so) => `Giờ em sửa hình khung ${so} nhé.`, noi_chieu: 'Giờ mình chiếu phim nhé!',
  // Khi chiếu và khi lưu thành video
  tep: { nhan: 'Chiếu phim ở nhà', ten_tep: 'phim-o-nha-buoi-2', tieu_de_tep: 'Phim ở nhà của em', chu_ket: 'Phim ở nhà, buổi 2' },
};
