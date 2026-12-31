// Toa em đã làm rõ: toa em ghim ở Rạp chiếu thử và toa bạn hỏi thêm ở ga Hành khách, câu lúc đầu đứng trên câu bây giờ. Cuối buổi em mở cho
// bố mẹ xem.
import { VE_B3 } from '../../noi_dung_b3.js';
import { h, nut, moLopPhu } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { cauToa, docTau, docTT, ghimCua } from '../../buoi3.js';
import { toaCuaEm } from './tau.js';

// [{ t, truoc }]: toa nào câu đã khác lúc đầu, mỗi toa một lần.
export function toaLamRo(tau = docTau()) {
  const { truoc: khach } = docTT('hanh-khach');
  const ds = [{ t: ghimCua(tau)?.toa, truoc: docTT('rap').truoc }, { t: tau.toa.find((x) => x.id === khach?.toa), truoc: khach?.cau }].filter((x) => x.t && typeof x.truoc === 'string' && x.truoc !== cauToa(x.t, tau));
  return ds.filter((x, i) => ds.findIndex((y) => y.t.id === x.t.id) === i);
}

export function moLamRo(kho) {
  const tau = docTau();
  const lp = moLopPhu('b3-lam-ro', { nhan: VE_B3.lam_ro_ten });
  lp.el.append(h('div', { class: 'b3-lam-ro-hop' }, h('h2', { class: 'n2-cau-to', text: VE_B3.lam_ro_ten }),
    toaLamRo(tau).map(({ t, truoc }) => h('section', {}, toaCuaEm(kho, tau, t), h('dl', {}, h('dt', { text: VE_B3.luc_dau }), h('dd', {}, cuaEm(truoc || '…')), h('dt', { text: VE_B3.bay_gio }), h('dd', { class: 'moi' }, cuaEm(cauToa(t, tau)))))),
    h('div', { class: 'hang-nut' }, nut('Đóng', { bieu_tuong: 'x', kieu: 'chinh', lop: 'nut-to', on: lp.dong }))));
}
