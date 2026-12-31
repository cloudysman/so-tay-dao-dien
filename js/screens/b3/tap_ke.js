// "Em tập kể một toa": việc làm trong lúc chờ thầy hoặc chờ ảnh AI. Một toa hiện to, bốn biển câu hỏi nhắc em kể; em bí thì bấm xem câu gợi ý và
// nghe máy đọc. Kể xong thì sang toa khác. Không ghi âm, không gửi gì.
import { KIEM_DINH, BON_HOI, DOAN_TAU } from '../../noi_dung_b3.js';
import { h, nut } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { keu, dungDoc } from '../../am_thanh.js';
import { lapLanh } from '../../hieu_ung.js';
import { nay } from '../../hieu_ung_b3.js';
import { cauToa, docTau } from '../../buoi3.js';
import { hinhB3 } from './khung_b3.js';
import { toaCuaEm } from './tau.js';
import { nutNghe } from './nghe.js';

// khi_ke(id): em bấm "Em kể xong rồi" ở toa id. chinh(): kể là việc chính của màn lúc này, nút "Em kể xong rồi" màu cam.
export function tapKe(kho, { khi_ke = () => {}, chinh = () => false } = {}) {
  const tau = docTau();
  const el = h('section', { class: 'the b3-tap-ke' });
  if (!tau?.toa.length) return el;
  let i = 0;
  const ve = () => {
    dungDoc();
    const t = tau.toa[i];
    const toa = toaCuaEm(kho, tau, t);
    const xong = nut(KIEM_DINH.nghe_ke, { bieu_tuong: 'check', kieu: chinh() ? 'chinh' : 'phu', on: () => {
      khi_ke(t.id);
      lapLanh(toa, 12);
      nay(toa);
      keu('dung');
      i = (i + 1) % tau.toa.length;
      setTimeout(() => { if (el.isConnected) ve(); }, 900);
    } });
    const goi_y = h('div', { class: 'b3-ke-goi-y' }, nut(KIEM_DINH.xem_goi_y, { bieu_tuong: 'bulb', on: () => goi_y.replaceChildren(h('p', {}, cuaEm(cauToa(t, tau) || '…')), nutNghe(() => cauToa(t, tau))) }));
    el.replaceChildren(h('h2', { text: KIEM_DINH.cho_ke }), h('div', { class: 'b3-ke-hang' }, toa, h('div', { class: 'b3-ke-loi' },
      h('div', { class: 'b3-bon-bien' }, BON_HOI.map((x) => h('span', {}, hinhB3(x.hinh), h('b', { text: x.ten })))), goi_y,
      h('div', { class: 'hang-nut' }, tau.toa.length > 1 ? nut(KIEM_DINH.toa_khac, { bieu_tuong: 'chevron_right', on: () => { i = (i + 1) % tau.toa.length; ve(); } }) : null, xong))));
    toa.setAttribute('aria-label', DOAN_TAU.toa(i + 1));
  };
  ve();
  return el;
}
