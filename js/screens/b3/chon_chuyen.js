// Máy chưa có bài buổi 2 (em vắng, hoặc dùng máy khác): mượn chuyện của Pai hay nghĩ chuyện mới, chạm một lần là có bốn toa nháp.
// Máy đang có đoàn tàu đã điền thì hỏi lại trước khi thay.
import { RAP } from '../../noi_dung_b3.js';
import { h, xacNhan } from '../../ui.js';
import { docTau, luuTT, soDen, taoTau } from '../../buoi3.js';
import { hinhB3 } from './khung_b3.js';

const CACH = [['pai', 'b2n/ve_1', RAP.muon, RAP.muon_phu], ['moi', 'toa_1', RAP.moi_toanh, RAP.moi_phu]];

export function chonChuyen(khi_xong) {
  const chon = async (nguon) => {
    const tau = docTau();
    if (tau && soDen(tau) && !(await xacNhan({ tieu_de: RAP.thay_tau, loi: RAP.thay_tau_loi, dong_y: RAP.thay_tau_nut }))) return;
    taoTau(nguon);
    luuTT('rap', { khung: '', thieu: '', ro: false, da_xem: false, chot: false }, { gui: true });
    khi_xong(nguon);
  };
  return [
    h('h2', { class: 'n2-cau-to', text: RAP.chua_co }),
    h('div', { class: 'b3-hai-cach' }, CACH.map(([nguon, anh, ten, phu]) => h('button', { type: 'button', class: 'n2-chon b3-cach', on: { click: () => chon(nguon) } }, hinhB3(anh), h('span', { text: ten }), h('small', { text: phu })))),
  ];
}
