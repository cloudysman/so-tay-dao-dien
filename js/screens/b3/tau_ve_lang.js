// Đoàn tàu của chính em chạy vào sân làng đêm giao thừa: tàu dừng trước màn chiếu, tranh từng toa hiện lên màn, đồng hồ điểm mười hai giờ thì
// pháo hoa nở. Có nút Bỏ qua để tới thẳng cảnh cuối; máy bật "giảm chuyển động" thì hiện luôn cảnh cuối.
import { BOI_CANH, VE_B3 } from '../../noi_dung_b3.js';
import { h, nut, moLopPhu } from '../../ui.js';
import { cuaEm } from '../../dich.js';
import { keu } from '../../am_thanh.js';
import { keuCanh } from '../../tieng_canh.js';
import { itChuyenDong } from '../../hieu_ung.js';
import { phaoHoa, phaoTet } from '../../hieu_ung_b3.js';
import { KHOA_PHAC, tranhToa } from '../../buoi3.js';
import { hinhB3 } from './khung_b3.js';
import { cuaSo, dauTau, toaCuaEm } from './tau.js';

const VAO = 4200; // ms tàu chạy vào sân
const MOI_TOA = 2300; // ms một toa trên màn chiếu
// Các chùm pháo hoa trên bầu trời: màn ngang, màn đứng (trời cao và hẹp nên chùm to hơn).
const PHAO = [[16, 16, 22, 0], [86, 15, 24, 0.5], [50, 8, 20, 1.05], [8, 30, 18, 1.6], [93, 32, 18, 2.15], [30, 9, 18, 2.7], [72, 9, 20, 3.25]];
const PHAO_DUNG = [[24, 12, 56, 0], [76, 10, 60, 0.5], [50, 24, 52, 1.05], [16, 31, 46, 1.6], [84, 30, 48, 2.15], [38, 9, 50, 2.7], [68, 20, 54, 3.25]];
const haiLoat = (ds) => [...ds, ...ds.map(([x, y, rong, giay]) => [100 - x, y + 3, rong, giay + 3.8])]; // loạt sau soi gương loạt trước

export function tauVeLang(kho, tau, khi_xong = () => {}) {
  const lp = moLopPhu('b3-ve-lang', { nhan: VE_B3.ve_lang, khi_roi_man: () => dong() });
  const man = h('div', { class: 'b3-vl-man' });
  const doan = h('div', { class: 'b3-doan b3-vl-doan' }, dauTau(), tau.toa.map((t) => toaCuaEm(kho, tau, t)));
  const cac_toa = [...doan.children].slice(1);
  const kim = [hinhB3('kim_gio', 'b3-kim gio'), hinhB3('kim_phut', 'b3-kim phut')];
  const khan_gia = hinhB3('khan_gia_lung', 'b3-vl-khach');
  const canh = h('div', { class: 'b3-vl-canh', style: { '--n': String(tau.toa.length) } }, hinhB3('san_tau', 'b3-vl-nen'), man, h('div', { class: 'b3-vl-dong-ho' }, hinhB3('dong_ho'), kim), doan, khan_gia);
  const troi = h('div', { class: 'b3-vl-khung' }, canh);
  const duoi = h('div', { class: 'b3-vl-duoi' });
  const hen = [];
  let don = () => {};
  let da_dong = false;
  const sau = (ms, viec) => hen.push(setTimeout(viec, ms));
  const dong = () => {
    if (da_dong) return;
    da_dong = true;
    hen.forEach(clearTimeout);
    don();
    lp.dong();
    khi_xong();
  };

  const chieuToa = (i) => {
    const t = tau.toa[i];
    cac_toa.forEach((x, j) => x.classList.toggle('sang', i === j));
    man.replaceChildren(cuaSo(kho, tau, t), tranhToa(tau, t)?.khoa === KHOA_PHAC ? h('b', { class: 'b3-vl-phac', text: BOI_CANH.phac_em }) : '', t.lam ? h('p', { class: 'b3-vl-loi' }, cuaEm(t.lam)) : '');
    man.classList.remove('moi');
    void man.offsetWidth;
    man.classList.add('moi');
  };
  // Cảnh cuối: đồng hồ chỉ mười hai giờ, khán giả reo, hai bạn nhảy lên; ở lại đây tới khi em bấm.
  const giaoThua = (muot) => {
    hen.forEach(clearTimeout);
    doan.getAnimations?.().forEach((a) => a.finish());
    kim.forEach((x) => x.getAnimations?.().forEach((a) => a.finish()));
    cac_toa.forEach((x) => x.classList.add('sang'));
    khan_gia.src = 'img/b3n/khan_gia_vui.webp';
    khan_gia.classList.add('vui');
    man.replaceChildren(h('div', { class: 'b3-vl-chu' }, hinhB3('hai_ban_mung'), h('p', {}, h('b', { text: VE_B3.giao_thua }), h('span', { text: VE_B3.xong }))));
    duoi.replaceChildren(nut(VE_B3.tiep, { bieu_tuong: 'chevron_right', kieu: 'chinh', lop: 'nut-to moi-bam', on: dong }));
    if (!muot) return;
    don = phaoHoa(troi, haiLoat(window.innerHeight > window.innerWidth ? PHAO_DUNG : PHAO));
    keuCanh('leng_keng');
    sau(500, () => { phaoTet(64); keu('xong'); });
  };

  duoi.append(nut(VE_B3.bo_qua, { bieu_tuong: 'chevron_right', lop: 'b3-bo-qua', on: () => giaoThua(true) }));
  lp.el.append(troi, duoi);
  if (itChuyenDong() || !document.body.animate) {
    giaoThua(false);
    return;
  }
  const tong = VAO + tau.toa.length * MOI_TOA;
  doan.classList.add('chay');
  doan.animate([{ transform: 'translateX(118%)' }, { transform: 'none' }], { duration: VAO, easing: 'cubic-bezier(.2,.55,.35,1)', fill: 'backwards' });
  kim.forEach((x, i) => x.animate([{ rotate: i ? '-36deg' : '-3deg' }, { rotate: '0deg' }], { duration: tong, fill: 'backwards' }));
  keuCanh('tau');
  sau(900, () => keuCanh('xinh_xich'));
  man.replaceChildren(h('p', { class: 'b3-vl-cho', text: VE_B3.het }));
  sau(VAO, () => { doan.classList.remove('chay'); keuCanh('cach'); });
  tau.toa.forEach((t, i) => sau(VAO + 300 + i * MOI_TOA, () => chieuToa(i)));
  sau(tong + 300, () => giaoThua(true));
}
