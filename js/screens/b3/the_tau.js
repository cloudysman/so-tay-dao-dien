// Thẻ lớn của buổi 3 trên trang chủ: tranh đoàn tàu Tết, đã xong mấy hoạt động, nút mở bản đồ.
import { HOAT_DONG_B3, CHUNG_B3 } from '../../noi_dung_b3.js';
import { h, icon } from '../../ui.js';
import { tramXong, tramKe } from '../../buoi3.js';
import { hinhB3 } from './khung_b3.js';

export function theDoanTau(moi_nhat) {
  const xong = HOAT_DONG_B3.filter((x) => tramXong(x.id)).length;
  const ke = tramKe();
  return h('a', { class: 'the-nui the-tau', href: '#/b/3' }, hinhB3('bia', 'the-nui-nen'),
    h('span', { class: 'the-nui-chu' }, h('b', { text: CHUNG_B3.ten_tau }), h('span', { text: ke ? HOAT_DONG_B3[ke - 1].ten : CHUNG_B3.het }),
      h('span', { class: 'the-nui-sao', 'aria-label': `Đã xong ${xong} trên ${HOAT_DONG_B3.length} hoạt động` }, HOAT_DONG_B3.map((x) => icon('star', { co: 20, to_mau: tramXong(x.id), lop: tramXong(x.id) ? 'co' : '' })))),
    h('span', { class: `nut ${moi_nhat ? 'nut-chinh' : 'nut-phu'} nut-to the-nui-nut` }, icon('train'), h('span', { text: !ke ? CHUNG_B3.xem : xong ? CHUNG_B3.tiep : CHUNG_B3.vao })));
}
