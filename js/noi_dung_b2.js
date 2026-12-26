// Câu chữ, tranh và đáp án của ba trò buổi 2: Máy chiếu chuyện (slide trang 7 tới 10), Cứu diều (trang 13, 17, 21),
// Câu này ở phần mấy? (trang 22). Chữ trên thẻ, chữ trên nút giống hệt slide để trẻ thấy trang slide "sống dậy" ở máy mình.
// Tranh ở img/b2 là tranh minh hoạ tạo bằng AI (GPT), cắt bằng cong_cu/dung_hinh_b2.py; nguồn ghi ở README.

// Số mở khoá in ở góc trên các trang slide. Trẻ nhìn lên màn hình của thầy, gõ hai chữ số là mở đúng phần đang học.
// Số không phải bí mật: chỉ để cả lớp cùng đi một nhịp. Đổi số ở đây thì phải đổi trên slide và trong giáo án.
// Thứ tự các số là thứ tự trong buổi học: gõ số sau thì các phần trước mở theo (mat_ma.js).
export const SO_MO = {
  chuyen_1: '38', // trang 7: xếp 4 thẻ theo trí nhớ
  chuyen_2: '72', // trang 9: sửa thứ tự, chọn thẻ lo nhất
  chuyen_3: '45', // trang 10: xem phim đúng thứ tự
  dieu_1: '56', // trang 13: chọn chuyện khó
  dieu_2: '91', // trang 17: xét ba gợi ý của AI
  tho: '65', // trang 22: đưa thỏ về nhà
  ve_nha: '24', // không có trên slide: bài về nhà tự mở khi gõ số trang 22 hoặc bấm link thầy gửi; số này cho máy khác ở nhà
};

// Trang slide in số đó, để mục Dành cho bố mẹ, thầy ghi rõ.
export const TRANG_SO_MO = { chuyen_1: 7, chuyen_2: 9, chuyen_3: 10, dieu_1: 13, dieu_2: 17, tho: 22 };

export const VIEC_SO_MO = {
  chuyen_1: 'Máy chiếu chuyện, xếp 4 thẻ', chuyen_2: 'Máy chiếu chuyện, sửa thẻ và chọn thẻ lo nhất', chuyen_3: 'Máy chiếu chuyện, xem đáp án',
  dieu_1: 'Cứu diều, chọn chuyện khó', dieu_2: 'Cứu diều, xét gợi ý của AI', tho: 'Câu này ở phần mấy?', ve_nha: 'Bài về nhà, 4 khung truyện tranh',
};

export const HOAT_DONG_B2 = [
  { id: 'may-chieu', ten: 'Máy chiếu chuyện', phu: 'Xếp 4 thẻ rồi bấm Chiếu thử', khoa: 'chuyen_1' },
  { id: 'cuu-dieu', ten: 'Cứu diều', phu: 'Em làm đạo diễn, khủng long diễn thật', khoa: 'dieu_1' },
  { id: 'cau-nay', ten: 'Câu này ở phần mấy?', phu: 'Đưa thỏ con về nhà', khoa: 'tho' },
];

export const CHUNG = {
  hoi_so: 'Nhìn lên màn hình của thầy. Số nào hiện ở góc trên?',
  sai_so: 'Chưa đúng số. Em nhìn lại góc trên màn hình của thầy nhé.',
  nghi_tay: 'Em nghỉ tay một chút, nhìn kỹ số trên màn hình của thầy rồi gõ lại nhé.',
  cho_ve_nha: 'Mục này em làm ở nhà, sau khi học xong buổi 2 nhé.',
  dang_nap: 'Đang dựng sân khấu…',
  chua_nap: 'Chưa mở được tranh. Em nhờ thầy hoặc bố mẹ xem lại mạng rồi bấm Thử lại nhé.',
  tranh_ai: 'Tranh minh hoạ tạo bằng AI',
};

// ---------- Máy chiếu chuyện ----------
// Bốn thẻ của phim Not Today, chữ và thứ tự A tới D như slide. phan: thẻ đó là phần mấy của câu chuyện.
export const MAY_CHIEU = {
  the: [
    { id: 'A', chu: 'Chú đi xe máy tới kéo ông lão ra.', anh: 'nt_keo_ra', phan: 3, tieng: 'keo' },
    { id: 'B', chu: 'Ông lão đi xe máy gần đường ray.', anh: 'nt_di_xe', phan: 1, tieng: 'xe_may' },
    { id: 'C', chu: 'Ông lão đã an toàn.', anh: 'nt_an_toan', phan: 4, tieng: 'chim' },
    { id: 'D', chu: 'Ông lão ngã, tàu đang lao tới!', anh: 'nt_nga', phan: 2, tieng: 'tau' },
  ],
  dung: ['B', 'D', 'A', 'C'],
  noi: ['Đầu tiên', 'nhưng', 'thế là', 'cuối cùng'],
  bai_hoc: 'Giúp người đúng lúc có thể cứu một mạng người.',
  loi_xep: 'Em nhớ phim Not Today chứ? Kéo 4 thẻ vào cuộn phim theo thứ tự em nhớ.',
  da_chon: 'Giờ em chạm vào ô muốn đặt trên cuộn phim.',
  chua_chon: 'Em kéo thẻ vào ô này, hoặc chạm thẻ trước rồi chạm ô.',
  du_the: 'Đủ 4 ô rồi! Bấm Chiếu thử để xem phim theo ý em.',
  da_khoa: 'Máy đã lưu cách em xếp lần đầu.',
  cho_phim: 'Mình cùng xem lại phim Not Today trên màn hình của thầy. Xem xong, em gõ số mới để sửa phim của em.',
  loi_sua: 'Em muốn đổi thẻ nào không? Kéo thẻ này lên thẻ kia để đổi chỗ.',
  da_chon_doi: 'Giờ em chạm vào thẻ muốn đổi chỗ với thẻ này.',
  loi_lo: 'Thẻ nào làm em lo nhất? Chạm vào thẻ đó, thẻ sẽ bay lên đỉnh núi.',
  da_chot: 'Em chốt xong rồi. Đáp án ở trang sau trên màn hình của thầy.',
  da_cat: 'Máy đã lưu phim em vừa sửa và thẻ em lo nhất.',
  loi_dap_an: 'Phim đúng thứ tự đây. Em so với hai lần xếp của mình nhé.',
  loi_dap_an_muon: 'Phim đúng thứ tự đây. Em bấm Chiếu phim để xem nhé.',
  lo_giong: 'Em thấy thẻ D lo nhất. Thẻ D đứng đúng trên đỉnh núi!',
  ket: 'Thẻ càng cao, người xem càng lo. Thẻ cao nhất là phần Cao trào.',
};

// ---------- Cứu diều ----------
export const CUU_DIEU = {
  mo_dau: 'Khủng long muốn thả diều thật cao',
  // Trang 13: ba chuyện khó. canh: tên cảnh trong canh_dieu.js; cau: câu nối sau chữ "nhưng".
  kho: [
    { id: 'cay', chu: 'Diều mắc trên cây?', canh: 'mac_cay', cau: 'diều mắc trên ngọn cây' },
    { id: 'mua', chu: 'Trời đổ mưa to?', canh: 'mua', cau: 'trời đổ mưa to' },
    { id: 'ban', chu: 'Gặp một bạn mới?', canh: 'ban_moi', cau: 'bạn ấy gặp một bạn mới' },
  ],
  loi_kho: 'Em là đạo diễn. Chạm một thẻ để khủng long diễn thử chuyện đó.',
  hoi_kho: 'Khủng long có gặp khó không?',
  xem_them: 'Em cho khủng long diễn thử các thẻ còn lại nhé.',
  nhan_da_xem: 'Đã xem',
  chon_kho: 'Em chọn chuyện nào làm khó khủng long cho phim của lớp?',
  nut_chon_kho: 'Lấy chuyện này',
  hoi_ban: 'Hai bạn đang vui mà. Có chuyện gì làm khủng long gặp khó chưa?',
  da_kho: 'Em đã chọn xong chuyện khó cho phim.',
  da_kho_mua: 'Mưa to cũng làm khó khủng long. Hôm nay lớp mình làm phim diều mắc trên cây trước nhé.',
  cho_goi_y: 'Lát nữa AI sẽ gợi ý cách giải quyết. Giờ em để máy sang bên, lấy giấy bút ra vẽ nhé.',
  // Trang 17: ba gợi ý của AI. kq: dòng kết quả hiện sau khi diễn, giống slide.
  cau_lenh: 'Khủng long muốn thả diều thật cao nhưng diều mắc trên ngọn cây. Gợi ý 3 cách giải quyết cho truyện thiếu nhi.',
  goi_y: [
    { id: 'chim', so: 1, chu: 'Khủng long nhờ chim bay lên gỡ diều.', canh: 'chim', kq: 'Chim gỡ được diều!', gon: 'chim bay lên gỡ diều giúp', ket: 'hai bạn cùng thả diều',
      doi: { chu: 'Khủng long nhờ bạn cổ dài với lấy diều.', canh: 'doi_chim', gon: 'bạn cổ dài với lấy diều giúp', ket: 'hai bạn cùng thả diều' } },
    { id: 'sieu', so: 2, chu: 'Khủng long hoá siêu nhân, bay ra khỏi công viên.', canh: 'sieu', kq: 'Bay đi rồi, diều vẫn mắc!', gon: 'khủng long hoá siêu nhân, bay ra khỏi công viên', ket: 'diều vẫn mắc trên cây', hut: true,
      doi: { chu: 'Khủng long hoá siêu nhân, gỡ diều rồi bay xuống.', canh: 'doi_sieu', gon: 'khủng long hoá siêu nhân, gỡ được diều', ket: 'diều lại bay thật cao' } },
    { id: 'huc', so: 3, chu: 'Khủng long húc đổ cây để lấy diều.', canh: 'huc', kq: 'Lấy được diều, nhưng cây đổ!', gon: 'khủng long húc đổ cây', ket: 'có diều, nhưng cây không còn', hut: true,
      doi: { chu: 'Khủng long rung nhẹ cành cho diều rơi xuống.', canh: 'doi_huc', gon: 'khủng long rung nhẹ cành cho diều rơi', ket: 'cây vẫn đứng, diều lại bay' } },
  ],
  loi_goi_y: 'AI đưa ra 3 gợi ý. Em đừng tin ngay, chạm từng thẻ xem khủng long diễn đã.',
  dang_dien: 'Em xem khủng long diễn nhé.',
  hoi_xet: 'Em giữ, đổi hay đừng?',
  hoi_1: 'Có gỡ được chuyện khó không?',
  hoi_2: 'Có hợp với bạn ấy không?',
  xet: {
    giu: { chu: 'Giữ', icon: 'thumb_up', loi: 'Em giữ gợi ý này.' },
    doi: { chu: 'Đổi', icon: 'repeat', loi: 'Em muốn đổi gợi ý này.' },
    dung: { chu: 'Đừng', icon: 'thumb_down', loi: 'Em bỏ gợi ý này.' },
  },
  hoi_doi: 'Em sửa gì để giúp bạn ấy? Em nói ý của mình ra nhé.',
  nut_nghi_xong: 'Em nghĩ xong',
  doi_khac: 'Đây là một cách đổi khác:',
  du_xet: 'Em xét đủ 3 gợi ý rồi. Giờ em chọn một cách cho phim của em.',
  nut_sang_chon: 'Chọn cách cho phim',
  loi_chon: 'Em lấy cách nào cho phim? Chạm vào cách đó rồi bấm Chiếu phim.',
  bo_ca_ba: 'Em bỏ cả 3 gợi ý của AI. Đây là 3 cách khác, em chọn một cách nhé.',
  da_phim: 'Em chọn xong cách cho phim rồi! Giờ em để máy sang bên, nhìn lên màn hình của thầy nhé.',
  hoi_cuoi: 'Phim muốn nói gì?',
  chon_lai: 'Chuyện khó vẫn còn. Em chọn cách khác, hay để phim kết như vậy?',
};

// ---------- Câu này ở phần mấy? ----------
export const CAU_NAY = {
  the: [
    { id: 't1', chu: 'Thỏ mải đuổi bướm, lạc mất mẹ, trời tối dần.', anh: 'tho_lac', phan: 'p2' },
    { id: 't2', chu: 'Thỏ con theo mẹ đi hái nấm trong rừng.', anh: 'tho_hai_nam', phan: 'p1' },
    { id: 't3', chu: 'Về tới nhà, thỏ hiểu: vào rừng phải đi sát mẹ.', anh: 'tho_ve_nha', phan: 'p4' },
    { id: 't4', chu: 'Thỏ đi dọc bờ suối để tìm đường về nhà.', anh: 'tho_doc_suoi', phan: 'p3' },
  ],
  loi_dau: 'Thỏ con bị lạc. Câu này ở phần mấy? Chạm đúng phần thì thỏ nhảy gần nhà thêm một bước.',
  goi_y: {
    p1: 'Câu này kể thỏ là ai, đang ở đâu.',
    p2: 'Đọc câu này, em có lo cho thỏ không?',
    p3: 'Thỏ đang làm gì để về nhà?',
    p4: 'Qua chuyện này, thỏ hiểu ra điều gì?',
  },
  da_chon: 'Giờ em chạm vào phần em chọn.',
  dung: 'Đúng rồi! Thỏ nhảy thêm một bước.',
  goi_y_ai: 'Thỏ mọc cánh bay về nhà.',
  hoi_ai: 'Em giữ, đổi hay đừng?',
  hoi_vi_sao: 'Vì sao?',
  // Lý do để trẻ chạm chọn, theo từng nút, bám hai câu hỏi ở slide trang 17: có gỡ được chuyện khó không, có hợp không.
  // Không lý do nào bị coi là sai: thầy mời em giải thích.
  ly_do_khac: 'Em có lý do khác',
  ly_do: {
    giu: ['Có cánh thì thỏ về được nhà', 'Truyện này có phép màu'],
    doi: ['Giữ ý bay, nhưng nhờ bạn chim giúp', 'Thỏ tự tìm đường thì hợp hơn'],
    dung: ['Thỏ không có cánh', 'Dễ quá, thỏ không cần cố gắng'],
  },
  ket: 'Thỏ về nhà rồi! Em đã xếp đủ 4 phần của câu chuyện.',
  toi_nay: 'Mục 4 khung truyện tranh đã mở. Tối nay em làm cùng bố mẹ nhé.',
};
