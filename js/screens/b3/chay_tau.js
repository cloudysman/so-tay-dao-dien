// Cho tàu chạy thử, phủ cả màn hình: tàu chạy qua làng, từng cửa sổ sáng lên cùng lời của toa. Chạm nút để tới toa sau hoặc dừng tàu.
import { DOAN_TAU } from '../../noi_dung_b3.js';
import { h, nut, moLopPhu } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { keuCanh } from '../../tieng_canh.js';
import { itChuyenDong } from '../../hieu_ung.js';
import { cauToa } from '../../buoi3.js';
import { bien, dauTau, taoSan, toaCuaEm } from './tau.js';

const giayToa = (chu) => Math.min(5200, Math.max(2400, 1100 + chu.length * 48)); // câu dài thì cửa sổ sáng lâu hơn

// kho: khoAnh của màn đang mở; khi_xong(het): het là true khi đã chạy qua hết các toa.
export function chayTau(kho, tau, khi_xong = () => {}) {
  const lp = moLopPhu('b3-chay', { nhan: DOAN_TAU.chay_thu, khi_roi_man: () => dong(false) });
  const san = taoSan('to');
  const xe = tau.toa.map((t) => toaCuaEm(kho, tau, t));
  const doan = xe.flatMap((x, i) => [i ? bien(tau.toa[i - 1], tau.toa[i]) : null, x]);
  const phu_de = h('p', { class: 'b3-phu-de', role: 'status' });
  const dau_tau = dauTau();
  san.dat(dau_tau, doan);
  san.chay(true);
  let hen = null;
  let i = -1;
  let da_dong = false;
  const dong = (het) => {
    if (da_dong) return;
    da_dong = true;
    clearTimeout(hen);
    window.removeEventListener('resize', canh);
    lp.dong();
    khi_xong(het);
  };
  const giua = (el) => { san.doan.parentElement.style.transform = `translateX(${Math.min(0, san.cuon.clientWidth / 2 - el.offsetLeft - el.offsetWidth / 2)}px)`; };
  const canh = () => giua(i < 0 ? dau_tau : xe[i]);
  const sau = () => {
    clearTimeout(hen);
    i += 1;
    if (i >= xe.length) {
      dong(true);
      return;
    }
    const t = tau.toa[i];
    const chu = cauToa(t, tau);
    xe.forEach((x, j) => x.classList.toggle('sang', j === i));
    canh();
    phu_de.replaceChildren(h('b', { text: DOAN_TAU.toa(i + 1) }), h('span', {}, cuaEm(chu || '…')));
    if (i % 2 === 0) keuCanh('xinh_xich');
    hen = setTimeout(sau, giayToa(chu));
  };
  const tiep = nut('', { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-tron nut-to', nhan: DOAN_TAU.toa_sau, on: sau });
  lp.el.append(san.el, h('div', { class: 'b3-chay-duoi' }, phu_de, h('div', { class: 'hang-nut' }, nut(DOAN_TAU.dung_tau, { bieu_tuong: 'x', on: () => dong(false) }), tiep)));
  window.addEventListener('resize', canh);
  keuCanh('tau');
  canh();
  hen = setTimeout(sau, itChuyenDong() ? 300 : 1300);
}
