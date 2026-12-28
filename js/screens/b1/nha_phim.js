// Ngôi nhà phim 5 tầng, vẽ từ móng lên mái: Kịch bản (móng), Nhân vật, Cảnh, Âm thanh, Dựng phim (mái).
// Mỗi tầng có màu, biểu tượng, tên và câu hỏi của tầng. nut: tầng là nút (chỗ đặt thẻ); tên nút lấy đúng chữ
// đang hiện (tên tầng rồi câu hỏi), để trình đọc màn hình và lệnh giọng nói gọi đúng chữ em nhìn thấy.
import { TANG, tenTang } from '../../content.js';
import { HOI_TANG } from '../../noi_dung_b1.js';
import { h, icon } from '../../ui.js';

const TREN_XUONG = ['dung_phim', 'am_thanh', 'canh', 'nhan_vat', 'kich_ban'];

export function nhaPhim({ nut = false } = {}) {
  const tang = {};
  const hang = TREN_XUONG.map((id) => {
    const t = TANG[id];
    const o = h(nut ? 'button' : 'div', {
      type: nut ? 'button' : undefined,
      class: `nha-tang nha-${id}`,
      dataset: { tang: id },
      style: { '--nen': t.nen, '--chu': t.chu },
    },
    h('span', { class: 'nha-icon' }, icon(t.icon, { co: 24 })),
    h('span', { class: 'nha-chu' }, h('strong', { text: tenTang(id) }), h('small', { text: HOI_TANG[id] })),
    h('span', { class: 'nha-dem', 'aria-hidden': 'true' }));
    tang[id] = o;
    return h('div', { class: `nha-hang nha-hang-${id}` }, o);
  });
  const el = h('div', { class: 'nha-phim' }, hang, h('div', { class: 'nha-dat', 'aria-hidden': 'true' }));
  return { el, tang };
}
