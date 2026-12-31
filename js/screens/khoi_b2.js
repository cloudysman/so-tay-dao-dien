// Các khối của bài về nhà buổi 2 (slide trang 22):
//   phim_4     xem lại phim 4 khung và bốn khung tranh
//   clip       lời gợi ý để em kể trong 60 đến 90 giây, lấy từ bài em đã làm (khung chung: khoi_clip.js)
//   thu_thach  việc làm thêm nếu thích
import { VE_NHA, CHANG, XET } from '../noi_dung_b2.js';
import { lay } from '../db.js';
import { h, icon, nut } from '../ui.js';
import { dich, cuaEm } from '../dich.js';
import { khoaKhoi } from '../tien_do.js';
import { CHANG_4, KHOA_KHUNG, cauCua, coCham, docHat, docTT, luuTT, soKhung } from '../buoi2.js';
import { khoiClip } from './khoi_clip.js';
import { bonKhung } from './b2/khung_tranh.js';
import { chieuPhim4Khung } from './b2/phim_thu.js';

// Phần em chọn Đổi ở lớp (hoạt động Giữ, Đổi, Đừng) và lý do, để bài về nhà nối tiếp; chưa chọn thì là hai chuỗi rỗng.
function doiOLop() {
  const { cai, vi } = docTT('giu-doi-dung').doi || {};
  return [dich(XET.cai.find((x) => x.id === cai)?.ten || ''), coCham(String(vi || '').trim())];
}

// ctx: xem screens/hoat_dong.js.
export function khoiBuoi2(ctx) {
  const { buoi, hd } = ctx;

  const khoiPhim4 = () => {
    const [phan, vi] = doiOLop();
    const nho = phan || vi ? h('p', { class: 'n2-loi-giua', text: VE_NHA.o_lop(phan === 'Tết' ? phan : phan.toLowerCase(), vi) }) : null;
    if (!soKhung()) { // máy của bố mẹ có thể chưa tới hoạt động 6: bấm nút là mở luôn, chụp xong quay về đây
      return h('section', { class: 'the khoi-phim-4 rong' }, h('p', { class: 'nhac' }, icon('alert_triangle', { co: 22 }), h('span', { text: VE_NHA.chua_tranh })),
        h('div', { class: 'hang-nut' }, h('a', { class: 'nut nut-phu', href: '#/b2/khung/ve-nha', on: { click: () => luuTT('khung', { mo: true }) } }, icon('camera'), h('span', { text: VE_NHA.them_tranh }))));
    }
    const ban_ghi = []; // nạp sẵn để bấm là phim chạy ngay (tiếng cần chạy trong lúc bấm)
    KHOA_KHUNG.forEach((khoa, i) => ctx.napAnhNho(h('img'), khoa).then((x) => { ban_ghi[i] = x; }));
    return h('section', { class: 'the khoi-phim-4 rong' }, bonKhung(ctx),
      h('div', { class: 'hang-nut' }, nut(VE_NHA.xem_phim, { bieu_tuong: 'player_play', kieu: 'chinh', lop: 'nut-to', on: () => chieuPhim4Khung(ban_ghi) })), nho);
  };

  // Lời gợi để em kể, lấy từ bài em đã làm: [câu hỏi, chữ của em nếu có].
  const khoiKe = (k) => {
    const x = docHat();
    const doan = [
      [VE_NHA.y_tuong, x.ten ? [x.ten, dich(x.ten_tet)].filter(Boolean).join(', ') : dich(VE_NHA.y_tuong_goi)],
      [VE_NHA.bon_chang, ''],
      [VE_NHA.ai_giup, dich(VE_NHA.ai_giup_goi)],
      [VE_NHA.muon_sua, String(lay('b2.ve_nha.sua') || '').trim() || doiOLop().filter(Boolean).join(': ') || dich(VE_NHA.muon_sua_goi)],
    ];
    return khoiClip(ctx, k, doan.map(([ten, goi], i) => h('li', {}, h('b', { text: ten }),
      i === 1 ? h('ul', {}, CHANG_4.map((p) => h('li', { style: { '--mau': CHANG[p].nen } }, cauCua(p) ? cuaEm(cauCua(p)) : CHANG[p].hoi))) : h('span', {}, cuaEm(goi)))));
  };

  const khoiThuThach = (k) => h('section', { class: 'the khoi-thu-thach rong' }, h('h3', {}, icon('star', { co: 24, to_mau: true }), h('span', { text: VE_NHA.thu_thach })),
    h('p', { text: VE_NHA.thu_thach_loi }), ctx.oChu(khoaKhoi(buoi.so, hd, k), VE_NHA.thu_thach, VE_NHA.thu_thach_o));

  return { phim_4: khoiPhim4, clip: khoiKe, thu_thach: khoiThuThach };
}
