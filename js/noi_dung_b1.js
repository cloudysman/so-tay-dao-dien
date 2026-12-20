// Nội dung 5 hoạt động của buổi 1, theo thứ tự câu chuyện của buổi học:
//   Đố vui (xem Not Today) -> Tầng nào đây? (5 tầng của Ngôi nhà phim) -> Ai làm việc này? (người hay AI)
//   -> Sách lật (AI nối tranh thành phim thế nào) -> Túi mù (lớp nghĩ ý tưởng, AI làm phim 8 giây, người soi lỗi).
// Mỗi hoạt động kết bằng một câu nối sang hoạt động sau. Tầng gọi theo mã trong TANG của content.js.
// hinh: emoji của phông hệ thống (chỉ tệp này được có emoji, xem cong_cu/kiem_tra.py); anh: hình trong www/img.

export const HOAT_DONG_B1 = [
  { id: 'do-vui', ten: 'Đố vui Not Today', phu: '4 câu đố về phim Not Today' },
  { id: 'tang-nao', ten: 'Tầng nào đây?', phu: 'Kéo thẻ vào đúng tầng của Ngôi nhà phim' },
  { id: 'ai-lam', ten: 'Ai làm việc này?', phu: 'Người làm, AI làm hay cùng làm?' },
  { id: 'sach-lat', ten: 'Sách lật', phu: 'Lật tranh cho quả bóng nảy' },
  { id: 'tui-mu', ten: 'Túi mù', phu: 'Bốc túi, nghĩ ý tưởng phim cho cả lớp' },
];

// Câu hỏi của từng tầng, đọc từ móng lên mái.
export const HOI_TANG = {
  kich_ban: 'Chuyện gì xảy ra?',
  nhan_vat: 'Ai có trong phim?',
  canh: 'Phim xảy ra ở đâu?',
  am_thanh: 'Em nghe thấy gì?',
  dung_phim: 'Nối tranh, nối cảnh thành phim',
};

// Câu dùng chung cho các trò chơi.
export const CHUNG = {
  dung: 'Đúng rồi!',
  sai: 'Chưa đúng.',
  xep_dung: (x, n) => `Em xếp đúng ${x}/${n} thẻ`,
};

// 1. Đố vui Not Today: mỗi câu một màn. nhieu: câu có nhiều đáp án đúng (bấm Kiểm tra mới chấm).
export const DO_VUI = {
  chon_mot: 'Chọn 1 đáp án đúng',
  chon_nhieu: 'Chọn tất cả đáp án đúng',
  cau: [
    {
      hoi: 'Phim kể về chuyện gì?',
      tang: 'kich_ban',
      dap_an: [
        { chu: 'Chú đi xe máy cứu ông lão ngã trên đường ray', hinh: '🏍️', dung: true },
        { chu: 'Ông lão dạy cậu bé đi xe đạp', hinh: '🚲' },
        { chu: 'Cậu bé đi tàu hỏa về quê', hinh: '🚆' },
        { chu: 'Chú lái tàu chạy đua với xe máy', hinh: '🏁' },
      ],
      giai_thich: 'Ông lão ngã trên đường ray khi tàu đang tới. Chú đi xe máy chở cậu bé dừng lại, kéo ông lão ra kịp lúc.',
    },
    {
      hoi: 'Ai có trong phim?',
      tang: 'nhan_vat',
      nhieu: true,
      dap_an: [
        { chu: 'Ông lão áo xanh', hinh: '👴', dung: true },
        { chu: 'Chú đi xe máy', hinh: '🧔', dung: true },
        { chu: 'Cậu bé học sinh', hinh: '👦', dung: true },
        { chu: 'Chú lái tàu', hinh: '🚂', dung: true },
        { chu: 'Thần Chết', hinh: '👻', dung: true },
        { chu: 'Cô tiên', hinh: '🧚' },
        { chu: 'Khủng long', hinh: '🦖' },
        { chu: 'Rô-bốt', hinh: '🤖' },
      ],
      giai_thich: 'Phim có 5 nhân vật: ông lão áo xanh, chú đi xe máy, cậu bé học sinh, chú lái tàu và Thần Chết.',
    },
    {
      hoi: 'Phim xảy ra ở đâu?',
      tang: 'canh',
      dap_an: [
        { chu: 'Đường ray giữa cánh đồng', hinh: '🛤️', dung: true },
        { chu: 'Bãi biển', hinh: '🏖️' },
        { chu: 'Trong lớp học', hinh: '🏫' },
        { chu: 'Trên mặt trăng', hinh: '🌙' },
      ],
      giai_thich: 'Phim xảy ra ở đường ray giữa cánh đồng, gần một con đường có rào chắn.',
    },
    {
      hoi: 'Em nghe thấy âm thanh gì?',
      tang: 'am_thanh',
      nhieu: true,
      dap_an: [
        { chu: 'Tiếng còi tàu', hinh: '🚂', dung: true },
        { chu: 'Nhạc nền', hinh: '🎵', dung: true },
        { chu: 'Tiếng sóng biển', hinh: '🌊' },
        { chu: 'Tiếng mèo kêu', hinh: '🐱' },
        { chu: 'Tiếng pháo hoa', hinh: '🎆' },
      ],
      giai_thich: 'Phim có nhạc nền và tiếng còi tàu.',
    },
  ],
  // Chưa nhắc Ngôi nhà phim: trang slide ngay sau đố vui mới mở ngôi nhà từng tầng.
  ket: {
    tieu_de: 'Em đã trả lời xong 4 câu về phim Not Today',
    cau_noi: 'Muốn làm một phim như Not Today, mình cần những gì? Cùng nhìn lên màn hình nhé.',
    tiep: 'Chơi tiếp: Tầng nào đây?',
  },
};

// 2. Tầng nào đây?: kéo thẻ vào đúng tầng. Thẻ xáo lại mỗi lần chơi.
export const TANG_NAO = {
  loi_dau: 'Kéo thẻ vào đúng tầng của ngôi nhà. Hoặc chạm vào thẻ, rồi chạm vào tầng.',
  da_chon: 'Giờ em chạm vào tầng đúng.',
  chua_chon: 'Em chạm vào thẻ trước, rồi chạm vào tầng.',
  // Đặt sai thì nhắc câu hỏi của tầng đúng.
  goi_y: {
    kich_ban: 'Thẻ này trả lời câu “Chuyện gì xảy ra?”',
    nhan_vat: 'Thẻ này trả lời câu “Ai có trong phim?”',
    canh: 'Thẻ này trả lời câu “Phim xảy ra ở đâu?”',
    am_thanh: 'Thẻ này trả lời câu “Em nghe thấy gì?”',
    dung_phim: 'Thẻ này nói về việc nối tranh, nối cảnh thành phim.',
  },
  the: [
    { chu: 'Ông lão ngã trên đường ray', tang: 'kich_ban' },
    { chu: 'Chú kéo ông lão ra kịp lúc', tang: 'kich_ban' },
    { chu: 'Thần Chết lặng lẽ bỏ đi', tang: 'kich_ban' },
    { chu: 'Ông lão áo xanh', tang: 'nhan_vat' },
    { chu: 'Chú đi xe máy', tang: 'nhan_vat' },
    { chu: 'Cậu bé học sinh', tang: 'nhan_vat' },
    { chu: 'Chú lái tàu', tang: 'nhan_vat' },
    { chu: 'Đường ray giữa cánh đồng', tang: 'canh' },
    { chu: 'Con đường gần đường ray', tang: 'canh' },
    { chu: 'Chỗ có rào chắn', tang: 'canh' },
    { chu: 'Tiếng còi tàu', tang: 'am_thanh' },
    { chu: 'Nhạc nền hồi hộp', tang: 'am_thanh' },
    { chu: 'Nối cảnh ông lão ngã với cảnh tàu lao tới', tang: 'dung_phim' },
  ],
  ket: {
    cau_noi: 'Phim có 5 tầng. Tầng nào do người làm, tầng nào AI giúp?',
    tiep: 'Chơi tiếp: Ai làm việc này?',
  },
};

// 3. Ai làm việc này?: 3 ô Người, Cùng làm, AI. 15 thẻ theo slide đáp án trong giáo án của lớp;
// mỗi thẻ ghi tầng của việc đó và lý do ngắn hiện ra khi em đặt đúng.
export const AI_LAM = {
  loi_dau: 'Việc này ai làm? Kéo thẻ vào một ô. Hoặc chạm vào thẻ, rồi chạm vào ô.',
  da_chon: 'Giờ em chạm vào ô đúng.',
  chua_chon: 'Em chạm vào thẻ trước, rồi chạm vào ô.',
  o: [
    { id: 'nguoi', ten: 'Người', hinh: '🧒' },
    { id: 'cung', ten: 'Cùng làm', hinh: '🤝' },
    { id: 'ai', ten: 'AI', hinh: '🤖' },
  ],
  // Đặt sai thì gợi ý theo ô đúng.
  goi_y: {
    nguoi: 'Việc này cần ý tưởng, lựa chọn hoặc đôi tay của em.',
    cung: 'Việc này cần cả em và AI.',
    ai: 'Việc này AI làm được, người kiểm tra lại.',
  },
  the: [
    { chu: 'Nghĩ ra câu chuyện', tang: 'kich_ban', ai: 'nguoi', vi_sao: 'Câu chuyện là ý tưởng của em.' },
    { chu: 'Viết lời thoại', tang: 'kich_ban', ai: 'nguoi', vi_sao: 'Lời nhân vật nói là do em nghĩ ra.' },
    { chu: 'Sửa câu chữ cho lời thoại hay hơn', tang: 'kich_ban', ai: 'cung', vi_sao: 'AI gợi ý câu chữ, em chọn câu hợp ý.' },
    { chu: 'Nghĩ ra nhân vật và tính cách', tang: 'nhan_vat', ai: 'nguoi', vi_sao: 'Nhân vật và tính cách là do em tưởng tượng ra.' },
    { chu: 'Vẽ nhân vật', tang: 'nhan_vat', ai: 'nguoi', vi_sao: 'Em tự tay vẽ nhân vật trên giấy.' },
    { chu: 'Làm nhân vật cử động', tang: 'nhan_vat', ai: 'ai', vi_sao: 'AI vẽ thêm rất nhiều tranh để nhân vật cử động.' },
    { chu: 'Chọn câu chuyện xảy ra ở đâu', tang: 'canh', ai: 'nguoi', vi_sao: 'Em quyết định câu chuyện xảy ra ở đâu.' },
    { chu: 'Vẽ bối cảnh', tang: 'canh', ai: 'cung', vi_sao: 'Em tả, AI vẽ, em chọn hình hợp ý.' },
    { chu: 'Chọn nhạc hợp với cảnh', tang: 'am_thanh', ai: 'nguoi', vi_sao: 'Em biết cảnh nào vui, cảnh nào buồn nên em chọn nhạc.' },
    { chu: 'Lồng tiếng nhân vật', tang: 'am_thanh', ai: 'nguoi', vi_sao: 'Lớp mình tự đọc lời nhân vật.' },
    { chu: 'Tạo nhạc nền', tang: 'am_thanh', ai: 'ai', vi_sao: 'AI tạo bản nhạc theo lời em tả.' },
    { chu: 'Sắp xếp thứ tự cảnh', tang: 'dung_phim', ai: 'nguoi', vi_sao: 'Em sắp xếp các cảnh để câu chuyện dễ hiểu.' },
    { chu: 'Ghép cảnh, thêm chuyển cảnh', tang: 'dung_phim', ai: 'cung', vi_sao: 'Em chọn cách nối các cảnh, AI ghép giúp.' },
    { chu: 'Xem lại, kiểm tra phim', tang: 'dung_phim', ai: 'nguoi', vi_sao: 'AI làm xong, người kiểm tra lại.' },
    { chu: 'Đặt tên phim', tang: 'dung_phim', ai: 'nguoi', vi_sao: 'Phim của em thì em đặt tên.' },
  ],
  ket: {
    tom_tat: 'Tầng nào cũng có việc của người. AI làm nhân vật cử động và tạo nhạc nền. Ở tầng Kịch bản, Cảnh và Dựng phim, người và AI cùng làm.',
    cau_noi: 'AI làm nhân vật cử động bằng cách nào?',
    tiep: 'Chơi tiếp: Sách lật',
  },
};

// 4. Sách lật: 25 thẻ quả bóng nảy (www/img/sach_lat). 24 tranh của 1 giây phim thử (www/img/mot_giay) ở bước cuối Túi mù.
export const SACH_LAT = {
  so_the: 25,
  tranh_chinh: [1, 7, 13, 19, 25],
  chu_thich: 'Mỗi tranh đứng yên, chỉ khác tranh trước một chút. Lật thật nhanh, mắt mình thấy quả bóng nảy.',
  keo_mep: 'Em cũng có thể kéo mép phải của sách để lật.',
  // Chỉ nói bằng chữ và số; 24 tranh của phim thử xem ở bước cuối Túi mù, sau phần soi lỗi.
  so_tranh: '1 giây phim có 24 tranh. Phim 8 giây có 8 × 24 = 192 tranh.',
  ket: {
    cau_noi: 'Giờ lớp mình nghĩ ý tưởng, AI vẽ hộ 192 tranh.',
    tiep: 'Chơi tiếp: Túi mù',
  },
};

// 5. Túi mù (thầy chiếu lên màn hình lớn). mo_ta: cách gọi nhân vật trong câu lệnh cho Flow,
// với Pai, Mai thì tả hình dáng và nhắc thêm ảnh mẫu trên Flow.
// Bước 24 tranh mở được sau khi soi lỗi xong: 24 tranh cắt từ phim thử dự phòng, xem sớm thì lớp thấy trước phim thử.
export const TUI_MU = {
  buoc: ['Chọn nhân vật', 'Làm gì', 'Ở đâu', 'Câu của lớp', 'Soi lỗi cùng Mai', '24 tranh'],
  nhan_vat: [
    { ten: 'Pai', anh: 'pai_chao_lon', mo_ta: 'chú sóc bay màu đỏ đeo khăn xanh than, giống hệt nhân vật trong ảnh mẫu', ghi: 'Thêm ảnh mẫu của Pai trên Flow' },
    { ten: 'Mai', anh: 'mai_cuoi_tit', mo_ta: 'chú rùa màu xanh ngọc đeo kính tròn, giống hệt nhân vật trong ảnh mẫu', ghi: 'Thêm ảnh mẫu của Mai trên Flow' },
    { ten: 'chú mèo mướp', hinh: '🐱' },
    { ten: 'chú voi con', hinh: '🐘' },
    { ten: 'bạn rô-bốt', hinh: '🤖' },
    { ten: 'bạn khủng long xanh', hinh: '🦕' },
    { ten: 'chú chim cánh cụt', hinh: '🐧' },
    { ten: 'bạn gấu trúc', hinh: '🐼' },
    { ten: 'chú cá heo', hinh: '🐬' },
    { ten: 'chú ếch xanh', hinh: '🐸' },
  ],
  lam_gi: [
    { ten: 'ăn bánh rán', hinh: '🍩' },
    { ten: 'trượt ván', hinh: '🛹' },
    { ten: 'thả diều', hinh: '🪁' },
    { ten: 'nhảy dây', ve: 'day_nhay' }, // không có emoji nhảy dây: app tự vẽ
    { ten: 'đá bóng', hinh: '⚽' },
    { ten: 'đánh trống', hinh: '🥁' },
  ],
  o_dau: [
    { ten: 'sân trường', hinh: '🏫' },
    { ten: 'bãi biển', hinh: '🏖️' },
    { ten: 'mặt trăng', hinh: '🌙' },
    { ten: 'đáy biển', hinh: '🐠' },
    { ten: 'rừng tre', hinh: '🎋' },
    { ten: 'công viên', hinh: '🎡' },
  ],
  loi_buoc: [
    'Bạn nào chọn một túi? Chạm vào túi để mở.',
    'Nhân vật của lớp sẽ làm gì? Chọn một túi.',
    'Chuyện xảy ra ở đâu? Chọn một túi.',
    'Dán câu lệnh vào Flow để AI làm phim 8 giây. Phim xong thì cả lớp cùng soi lỗi.',
    'Xem phim AI vừa làm. Mỗi câu, thầy chạm Đúng hoặc Chưa đúng.',
    'Đây là 24 tranh của 1 giây phim thử. Em tìm tranh AI vẽ chưa đúng.',
  ],
  // Câu của lớp, chia phần để tô màu ba chỗ bốc được: [nhân vật, ' đang ', làm gì, ' ở ', ở đâu, '.'].
  cau_lop: (nv, lam, o) => [`${nv.charAt(0).toUpperCase()}${nv.slice(1)}`, ' đang ', lam, ' ở ', o, '.'],
  // Phần tả nhân vật có dấu phẩy (Pai, Mai) thì thêm dấu phẩy trước "đang" cho dễ đọc.
  cau_lenh: (nv, lam, o) => `Phim hoạt hình dễ thương cho trẻ em: ${nv}${nv.includes(',') ? ',' : ''} đang ${lam} ở ${o}. `
    + 'Màu tươi sáng, máy quay đi theo nhân vật, giữ nhân vật ở giữa khung hình, không có chữ.',
  soi_loi: [
    (c) => `Đúng nhân vật chưa? (${c.nhan_vat})`,
    (c) => `Đúng việc chưa? (${c.lam_gi})`,
    (c) => `Đúng nơi chưa? (${c.o_dau})`,
    () => 'Có chỗ nào lạ không? (tay, chân, màu, chữ)',
  ],
  ket_mai: 'AI có thể làm chưa đúng ý mình. AI làm xong, người kiểm tra lại.',
  mot_giay: { so_hinh: 24, nguon: 'Hình cắt từ phim thử, minh hoạ tạo bằng AI' },
  ket: {
    cau_noi: 'Về nhà, em xem phim cùng bố mẹ. Buổi sau, em kể: phim kể về ai, nhân vật là gì?',
    tiep: 'Xem bài về nhà',
  },
};
