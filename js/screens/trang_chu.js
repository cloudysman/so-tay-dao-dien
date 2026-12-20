// Trang chủ: "Sổ tay của đạo diễn [biệt danh]", thẻ 10 buổi; buổi đã mở có danh sách hoạt động và ngôi sao.
import { BUOI, duongDan } from '../content.js';
import { lay } from '../db.js';
import { h, icon, hinhNhanVat, giuDeMo } from '../ui.js';
import { tienDo, tongSao } from '../tien_do.js';
import { oAvatar } from './chao.js';

let da_an_nhac = false; // em bấm "Để sau" thì ẩn dải nhắc đến lần mở app sau

// Safari trên iPad, iPhone mà chưa mở từ màn hình chính.
function canNhacThemVaoManHinh() {
  const ua = navigator.userAgent;
  const la_ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const da_them = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  return la_ios && !da_them && !da_an_nhac;
}

function daiNhac() {
  const el = h('aside', { class: 'dai-nhac', 'aria-label': 'Nhắc thêm vào màn hình chính' },
    icon('square_plus', { co: 30 }),
    h('p', {}, h('strong', { text: 'Thêm vào màn hình chính' }), ' để bài làm không bị mất. ',
      h('span', { text: 'Nhờ thầy hoặc bố mẹ giúp nhé.' })),
    h('button', { type: 'button', class: 'nut nut-phu', on: { click: () => { da_an_nhac = true; el.remove(); } } }, 'Để sau'));
  return el;
}

function hangHoatDong(so, hd) {
  const td = tienDo(so, hd);
  return h('li', {},
    h('a', { class: 'hang-hd', href: duongDan(so, hd) },
      h('span', { class: `sao ${td.sao ? 'co-sao' : ''}`, 'aria-label': td.sao ? 'Đã có sao' : 'Chưa có sao' }, icon('star', { co: 30, to_mau: td.sao })),
      h('span', { class: 'hang-hd-ten' }, h('span', { text: hd.ten }),
        h('small', { text: td.sao ? 'Làm xong rồi' : hd.tro_choi ? hd.phu : `Đã làm ${td.xong}/${td.tong}` })),
      icon('chevron_right', { co: 26, lop: 'mui-ten' })));
}

function theBuoi(b) {
  if (!b.hoat_dong) {
    return h('li', { class: 'the the-buoi khoa' },
      h('div', { class: 'the-buoi-dau' }, h('span', { class: 'chip-buoi', text: `Buổi ${b.so}` }),
        h('span', { class: 'nhan-sap-mo' }, icon('lock', { co: 18 }), h('span', { text: 'Sắp mở' }))),
      h('h2', { class: 'the-buoi-ten', text: b.ten }));
  }
  return h('li', { class: 'the the-buoi' },
    h('div', { class: 'the-buoi-dau' }, h('span', { class: 'chip-buoi mo', text: `Buổi ${b.so}` })),
    h('h2', { class: 'the-buoi-ten', text: b.ten }),
    h('ul', { class: 'ds-hd' }, b.hoat_dong.map((hd) => hangHoatDong(b.so, hd))));
}

export function manTrangChu() {
  const ho_so = lay('ho_so');
  const sao = tongSao();
  const nut_bo_me = h('button', { type: 'button', class: 'nut nut-phu nut-bo-me', 'aria-label': 'Dành cho bố mẹ, thầy: giữ 2 giây để mở' },
    icon('users'), h('span', { text: 'Dành cho bố mẹ, thầy' }), h('small', { text: 'Giữ 2 giây' }));
  giuDeMo(nut_bo_me, 2000, () => { location.hash = '#/bo-me'; });
  // Buổi đã mở và buổi sắp mở nằm ở hai lưới riêng: thẻ "Sắp mở" không bị kéo cao theo thẻ buổi đã mở cùng hàng.
  const da_mo = BUOI.filter((b) => b.hoat_dong);
  const sap_mo = BUOI.filter((b) => !b.hoat_dong);

  const el = h('main', { class: 'man man-chu' },
    h('header', { class: 'chu-dau' },
      h('a', { class: 'chu-avatar', href: '#/chao', 'aria-label': 'Đổi hình đại diện và biệt danh' }, oAvatar(ho_so.avatar, 72),
        h('span', { class: 'doi' }, icon('pencil', { co: 18 }))),
      h('div', { class: 'chu-ten' },
        h('h1', { class: 'tieu-de', tabindex: '-1' }, 'Sổ tay của đạo diễn ', h('span', { class: 'biet-danh', text: ho_so.biet_danh })),
        h('p', { class: 'tong-sao' }, icon('star', { co: 24, to_mau: true }), h('span', { text: `Em có ${sao} ngôi sao` }))),
      hinhNhanVat('pai_vui_chao', 'chu-pai')),
    canNhacThemVaoManHinh() ? daiNhac() : null,
    h('ol', { class: 'luoi-buoi' }, da_mo.map(theBuoi)),
    sap_mo.length ? h('ol', { class: 'luoi-buoi', start: String(sap_mo[0].so) }, sap_mo.map(theBuoi)) : null,
    h('footer', { class: 'chu-cuoi' }, nut_bo_me));
  return { el };
}
