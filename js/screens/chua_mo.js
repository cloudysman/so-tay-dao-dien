// Màn "Buổi N chưa mở": em mở thẳng địa chỉ một hoạt động (mã QR, đường dẫn) của buổi chưa mở (mo_buoi.js).
// Thầy mở buổi đó thì app vẽ lại màn theo địa chỉ đang mở, tức là vào luôn hoạt động (app.js).
import { BUOI } from '../content.js';
import { h, icon, hinhNhanVat } from '../ui.js';
import { theoDoiBuoi } from '../mo_buoi.js';

export function manChuaMo(so) {
  const buoi = BUOI.find((b) => b.so === so);
  const el = h('main', { class: 'man man-chua-mo' },
    h('header', { class: 'dau' },
      h('a', { class: 'nut nut-phu nut-tron', href: '#/', 'aria-label': 'Về trang chủ' }, icon('arrow_left')),
      h('div', { class: 'dau-chu' }, h('h1', { class: 'tieu-de', tabindex: '-1', text: `Buổi ${so} chưa mở` }))),
    h('section', { class: 'the chua-mo' },
      hinhNhanVat('pai_dang_nghi', 'chua-mo-hinh'),
      h('div', { class: 'chua-mo-chu' },
        buoi ? h('p', { class: 'chua-mo-ten' }, icon('lock', { co: 22 }), h('span', { text: buoi.ten })) : null,
        h('p', { text: `Tới buổi ${so}, thầy sẽ mở cho cả lớp. Bây giờ em làm tiếp bài của buổi đang học nhé.` }),
        h('div', { class: 'hang-nut' },
          h('a', { class: 'nut nut-chinh', href: '#/' }, icon('arrow_left'), h('span', { text: 'Về trang chủ' }))))));
  return { el, don_dep: theoDoiBuoi(), theo_buoi: true };
}
