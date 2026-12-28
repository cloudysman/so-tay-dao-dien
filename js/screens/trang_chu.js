// Trang chủ: "Sổ tay của đạo diễn [biệt danh]", thẻ 10 buổi; buổi đang mở (mo_buoi.js) có danh sách hoạt động và
// ngôi sao, buổi chưa mở (thầy chưa mở, hoặc chưa có hoạt động) chỉ có tên và ổ khoá "Sắp mở".
import { BUOI, duongDan } from '../content.js';
import { lay } from '../db.js';
import { h, icon, hinhNhanVat, giuDeMo } from '../ui.js';
import { cuaEm } from '../dich.js';
import { tienDo, tongSao } from '../tien_do.js';
import { buoiMo, nenVaoLop, theoDoiBuoi } from '../mo_buoi.js';
import { oAvatar, daiNhacLuuBai, daiDiaChiMoi, nutNgonNgu } from './chao.js';
import { theNgonNui } from './b2/the_nui.js';

function hangHoatDong(so, hd) {
  const td = tienDo(so, hd);
  return h('li', {},
    h('a', { class: 'hang-hd', href: duongDan(so, hd) },
      h('span', { class: `sao ${td.sao ? 'co-sao' : ''}`, 'aria-label': td.sao ? 'Đã có sao' : 'Chưa có sao' }, icon('star', { co: 30, to_mau: td.sao })),
      h('span', { class: 'hang-hd-ten' }, h('span', { text: hd.ten }),
        h('small', { text: td.sao ? 'Làm xong rồi' : hd.tro_choi ? hd.phu : `Đã làm ${td.xong}/${td.tong}` })),
      icon('chevron_right', { co: 26, lop: 'mui-ten' })));
}

// Thẻ một buổi; value của li là số buổi, để danh sách đọc đúng số buổi cả khi buổi đang mở không liền nhau.
// vao_lop: thẻ của buổi sắp học trên máy chưa vào lớp, có nút Vào lớp của thầy.
function theBuoi(b, mo, vao_lop = false) {
  if (!mo) {
    return h('li', { class: 'the the-buoi khoa', value: b.so },
      h('div', { class: 'the-buoi-dau' }, h('span', { class: 'chip-buoi', text: `Buổi ${b.so}` }),
        h('span', { class: 'nhan-sap-mo' }, icon('lock', { co: 18 }), h('span', { text: 'Sắp mở' }))),
      h('h2', { class: 'the-buoi-ten', text: b.ten }),
      vao_lop ? h('div', { class: 'hang-nut' }, h('a', { class: 'nut nut-phu', href: '#/vao-lop' }, icon('users'), h('span', { text: 'Vào lớp của thầy' }))) : null);
  }
  return h('li', { class: 'the the-buoi', value: b.so },
    h('div', { class: 'the-buoi-dau' }, h('span', { class: 'chip-buoi mo', text: `Buổi ${b.so}` })),
    h('h2', { class: 'the-buoi-ten', text: b.ten }),
    b.ban_do ? theNgonNui() : null,
    h('ul', { class: 'ds-hd' }, b.hoat_dong.filter((hd) => !(b.ban_do && hd.tro_choi)).map((hd) => hangHoatDong(b.so, hd))));
}

export function manTrangChu() {
  const ho_so = lay('ho_so');
  const sao = tongSao();
  // Tên nút lấy đúng chữ đang hiện, để lệnh giọng nói và trình đọc màn hình gọi đúng chữ người lớn nhìn thấy.
  const nut_bo_me = h('button', { type: 'button', class: 'nut nut-phu nut-bo-me' },
    icon('users'), h('span', { text: 'Dành cho bố mẹ, thầy' }), h('small', { text: 'Giữ 2 giây để mở' }));
  giuDeMo(nut_bo_me, 2000, () => { location.hash = '#/bo-me'; });
  // Buổi đang mở và buổi chưa mở nằm ở hai lưới riêng: thẻ "Sắp mở" không bị kéo cao theo thẻ buổi đang mở cùng hàng.
  const mo = buoiMo();
  const dang_mo = BUOI.filter((b) => b.hoat_dong && mo.has(b.so)).reverse(); // buổi đang học đứng đầu
  const chua_mo = BUOI.filter((b) => !(b.hoat_dong && mo.has(b.so)));
  const sap_hoc = nenVaoLop() && chua_mo.find((b) => b.hoat_dong);

  const el = h('main', { class: 'man man-chu' },
    h('header', { class: 'chu-dau' },
      h('a', { class: 'chu-avatar', href: '#/chao', 'aria-label': 'Đổi hình đại diện và biệt danh' }, oAvatar(ho_so.avatar, 72),
        h('span', { class: 'doi' }, icon('pencil', { co: 18 }))),
      h('div', { class: 'chu-ten' },
        h('h1', { class: 'tieu-de', tabindex: '-1' }, 'Sổ tay của đạo diễn ', h('span', { class: 'biet-danh' }, cuaEm(ho_so.biet_danh))),
        h('p', { class: 'tong-sao' }, icon('star', { co: 24, to_mau: true }), h('span', { text: `Em có ${sao} ngôi sao` }))),
      hinhNhanVat('pai_vui_chao', 'chu-pai')),
    daiDiaChiMoi() || daiNhacLuuBai(true),
    dang_mo.length ? h('ol', { class: 'luoi-buoi luoi-mo' }, dang_mo.map((b) => theBuoi(b, true)))
      : h('p', { class: 'nhac chu-chua-mo', role: 'status' }, icon('lock', { co: 22 }), h('span', { text: 'Thầy chưa mở buổi nào. Em chờ thầy một chút nhé.' })),
    chua_mo.length ? h('ol', { class: 'luoi-buoi' }, chua_mo.map((b) => theBuoi(b, false, b === sap_hoc))) : null,
    h('footer', { class: 'chu-cuoi' }, nut_bo_me, nutNgonNgu()));
  return { el, don_dep: theoDoiBuoi(), theo_buoi: true };
}
