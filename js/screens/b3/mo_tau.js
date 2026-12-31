// Đưa em tới đúng một toa ở Đoàn tàu của em, và lời mời lắp tàu khi máy này chưa có đoàn tàu nào.
import { HANH_KHACH } from '../../noi_dung_b3.js';
import { h, nut } from '../../ui.js';
import { luuTT } from '../../buoi3.js';
import { duongHd, loiNhac } from './khung_b3.js';

export function moTau(chon = null) {
  luuTT('doan-tau', { ...(chon && { chon }), xong: false });
  location.hash = duongHd('doan-tau');
}

export const moiLapTau = (loi = HANH_KHACH.chua_tau) => h('div', { class: 'n2-duoi' }, loiNhac('mai_gai_dau', loi).el,
  nut(HANH_KHACH.ve_tau, { bieu_tuong: 'train', kieu: 'chinh', lop: 'nut-to moi-bam', on: () => moTau() }));
