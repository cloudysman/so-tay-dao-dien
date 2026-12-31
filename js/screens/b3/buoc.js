// Thanh các bước của một hoạt động dài: bước đã qua có dấu tích và chạm vào thì quay lại được, bước đang làm sáng màu cam.
import { h, icon } from '../../ui.js';

// ten: tên các bước; dang: bước đang làm (từ 1); toi: bước xa nhất em đã tới; khiChon(so).
export function thanhBuoc(ten, dang, toi, khiChon) {
  return h('ol', { class: 'b3-buoc' }, ten.map((x, i) => {
    const so = i + 1;
    const mo = so <= Math.max(toi, dang) && so !== dang;
    const con = [h('b', {}, so < dang ? icon('check', { co: 18 }) : String(so)), h('span', { text: x })];
    return h('li', { class: so === dang ? 'dang' : so < dang ? 'qua' : '' }, mo ? h('button', { type: 'button', on: { click: () => khiChon(so) } }, con) : h('span', { 'aria-current': so === dang ? 'step' : undefined }, con));
  }));
}
