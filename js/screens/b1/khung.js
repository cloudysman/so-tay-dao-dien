// Khung chung của các trò chơi trong giờ học: đầu trang (về trang chủ, tên hoạt động, nút tắt tiếng),
// ô lời nhắc có Pai hoặc Mai, màn kết có câu nối sang hoạt động sau, và ngôi sao khi làm xong.
// Trò buổi 1 mở thẳng bằng địa chỉ #/b1/<mã> được cả khi em chưa có biệt danh; sao chỉ lưu khi đã có hồ sơ.
import { HOAT_DONG_B1 } from '../../noi_dung_b1.js';
import { lay, datNgay } from '../../db.js';
import { h, icon, nut, hinhNhanVat, datHinhNhanVat, thongBao } from '../../ui.js';
import { chuanBiTieng, nutTieng, keu, dungDoc } from '../../am_thanh.js';
import { phaoGiay } from '../../hieu_ung.js';
import { khoaXong } from '../../tien_do.js';

// so: buổi; ds: danh sách trò của buổi đó (mỗi trò có id, ten).
export function khungTro(so, id, ds) {
  const thu_tu = ds.findIndex((x) => x.id === id);
  const hd = ds[thu_tu];
  const don = new Set(); // việc dọn khi rời màn (dừng hẹn giờ, dừng đọc)
  const than = h('div', { class: 'b1-than' });
  const el = h('main', { class: `man man-b1 b${so}-${id}` },
    h('header', { class: 'dau b1-dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' },
        h('p', { class: 'dau-phu', text: `Buổi ${so} · Hoạt động ${thu_tu + 1}/${ds.length}` }),
        h('h1', { class: 'tieu-de', tabindex: '-1', text: hd.ten })),
      nutTieng()),
    than);
  chuanBiTieng();

  // Làm xong: lưu sao (nếu đã có hồ sơ), mừng một lần. im_lang: em đã rời màn, chỉ lưu sao.
  const xong = ({ im_lang = false } = {}) => {
    const khoa = khoaXong(so, id);
    if (!lay('ho_so') || lay(khoa) === true) return;
    datNgay(khoa, true);
    if (!im_lang) thongBao('Giỏi quá! Em được một ngôi sao.', { hinh: 'pai_cuoi_lon' });
  };

  return {
    el,
    than,
    don,
    xong,
    don_dep: () => {
      don.forEach((fn) => fn());
      dungDoc();
    },
  };
}

export const khungB1 = (id) => khungTro(1, id, HOAT_DONG_B1);

// Ô lời nhắc: hình Pai hoặc Mai và một câu. kieu: '' (nhắc), 'dung', 'sai'.
export function oLoiNhac(hinh, chu) {
  const anh = hinhNhanVat(hinh, 'b1-nhac-hinh');
  const loi = h('p', { class: 'b1-nhac-chu' });
  const el = h('div', { class: 'b1-nhac', role: 'status', 'aria-live': 'polite' }, anh, h('div', { class: 'b1-nhac-bong' }, loi));
  const hien = (ten_hinh, cau, kieu = '') => {
    datHinhNhanVat(anh, ten_hinh);
    loi.replaceChildren(kieu ? icon(kieu === 'dung' ? 'check' : 'alert_triangle', { co: 24, lop: 'b1-nhac-dau' }) : '', h('span', { text: cau }));
    el.dataset.kieu = kieu;
    el.classList.remove('moi');
    void el.offsetWidth; // chạy lại hiệu ứng hiện ra
    el.classList.add('moi');
  };
  hien(hinh, chu);
  return { el, hien };
}

// Nút sang hoạt động sau (thẻ a, mở bằng địa chỉ #/...).
export const nutTiep = (chu, href) => h('a', { class: 'nut nut-chinh nut-to', href }, h('span', { text: chu }), icon('chevron_right'));

// Màn kết: hình (hoặc minh_hoa thay cho hình), tiêu đề, phần riêng của hoạt động, câu nối, các nút.
// Có pháo giấy và tiếng mừng. Nửa giây đầu các nút chưa nhận chạm: màn kết hiện ngay dưới ngón tay bé
// (chạm đúp vào Xong, vào chỗ đặt thẻ cuối), lần chạm thứ hai không được thành Chơi lại hay Chơi tiếp.
export function manKet({ hinh = 'pai_cuoi_lon', minh_hoa = null, tieu_de, noi_dung = [], cau_noi, cac_nut = [] }) {
  const tieu = h('h2', { class: 'b1-ket-tieu-de', tabindex: '-1', text: tieu_de });
  const el = h('section', { class: `b1-ket vua-hien${minh_hoa ? ' co-minh-hoa' : ''}` },
    minh_hoa || hinhNhanVat(hinh, 'b1-ket-hinh'),
    h('div', { class: 'b1-ket-chu' },
      tieu,
      noi_dung,
      cau_noi ? h('p', { class: 'b1-cau-noi', text: cau_noi }) : null,
      h('div', { class: 'hang-nut' }, cac_nut)));
  requestAnimationFrame(() => {
    tieu.focus({ preventScroll: true });
    phaoGiay();
    keu('xong');
  });
  setTimeout(() => el.classList.remove('vua-hien'), 500);
  return el;
}

export const nutChoiLai = (on) => nut('Chơi lại', { bieu_tuong: 'repeat', kieu: 'phu', lop: 'nut-to', on });
