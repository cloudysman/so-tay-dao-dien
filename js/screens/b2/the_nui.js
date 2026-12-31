// Thẻ lớn của buổi 2 trên trang chủ: tranh ngọn núi, đã xong mấy hoạt động, nút mở bản đồ.
import { HOAT_DONG_B2, CHUNG } from '../../noi_dung_b2.js';
import { h, icon } from '../../ui.js';
import { tramXong, tramKe } from '../../buoi2.js';
import { hinhB2 } from './khung_b2.js';

export function theNgonNui(moi_nhat) {
  const xong = HOAT_DONG_B2.filter((x) => tramXong(x.id)).length;
  const ke = tramKe();
  return h('a', { class: 'the-nui', href: '#/b/2' }, hinhB2('nen_nui', 'the-nui-nen'), hinhB2(ke ? 'pai_chi' : 'pai_nhay', 'the-nui-pai'),
    h('span', { class: 'the-nui-chu' }, h('b', { text: CHUNG.ten_nui }), h('span', { text: ke ? HOAT_DONG_B2[ke - 1].ten : CHUNG.nui_xong }),
      h('span', { class: 'the-nui-sao', 'aria-label': `Đã xong ${xong} trên ${HOAT_DONG_B2.length} hoạt động` }, HOAT_DONG_B2.map((x) => icon('star', { co: 20, to_mau: tramXong(x.id), lop: tramXong(x.id) ? 'co' : '' })))),
    h('span', { class: `nut ${moi_nhat ? 'nut-chinh' : 'nut-phu'} nut-to the-nui-nut` }, icon('mountain'), h('span', { text: !ke ? CHUNG.xem_nui : xong ? CHUNG.leo_tiep : CHUNG.vao_nui })));
}
